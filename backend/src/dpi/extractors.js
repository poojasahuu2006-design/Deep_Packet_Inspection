const TLS_CONTENT_TYPE_HANDSHAKE = 0x16;
const TLS_HANDSHAKE_CLIENT_HELLO = 0x01;
const TLS_EXT_SNI = 0x0000;
const TLS_EXT_ALPN = 0x0010;
const TLS_EXT_SUPPORTED_VERSIONS = 0x002b;
const SNI_TYPE_HOSTNAME = 0x00;

const TLS_VERSION_LABELS = {
  0x0300: 'SSL 3.0',
  0x0301: 'TLS 1.0',
  0x0302: 'TLS 1.1',
  0x0303: 'TLS 1.2',
  0x0304: 'TLS 1.3',
};

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'PATCH', 'OPTIONS'];

const DNS_QTYPES = {
  1: 'A',
  2: 'NS',
  5: 'CNAME',
  12: 'PTR',
  15: 'MX',
  16: 'TXT',
  28: 'AAAA',
  33: 'SRV',
  64: 'SVCB',
  65: 'HTTPS',
};

function readUInt24BE(buf, offset) {
  return (buf[offset] << 16) | (buf[offset + 1] << 8) | buf[offset + 2];
}

function isPrintableAsciiHost(value) {
  return value.length > 0 && value.length <= 255 && /^[\x21-\x7e]+$/.test(value);
}

export function extractTlsClientHello(payload) {
  if (!payload || payload.length < 9) return null;

  if (payload[0] !== TLS_CONTENT_TYPE_HANDSHAKE) return null;
  const recordVersion = payload.readUInt16BE(1);
  if (recordVersion < 0x0300 || recordVersion > 0x0304) return null;

  const recordLength = payload.readUInt16BE(3);
  if (recordLength < 4 || recordLength > payload.length - 5) return null;

  const recordEnd = 5 + recordLength;
  if (payload[5] !== TLS_HANDSHAKE_CLIENT_HELLO) return null;

  const handshakeLength = readUInt24BE(payload, 6);
  let offset = 9;
  const handshakeEnd = Math.min(recordEnd, offset + handshakeLength);

  // Skip legacy client version (2) + random (32)
  if (offset + 34 > handshakeEnd) return null;
  const legacyVersion = payload.readUInt16BE(offset);
  offset += 34;

  // Session ID
  if (offset + 1 > handshakeEnd) return null;
  const sessionIdLen = payload[offset];
  offset += 1 + sessionIdLen;

  // Cipher Suites
  if (offset + 2 > handshakeEnd) return null;
  const cipherSuitesLen = payload.readUInt16BE(offset);
  offset += 2 + cipherSuitesLen;

  // Compression Methods
  if (offset + 1 > handshakeEnd) return null;
  const compressionLen = payload[offset];
  offset += 1 + compressionLen;

  let sni = null;
  let alpn = [];
  let negotiatedVersion = TLS_VERSION_LABELS[legacyVersion] || null;

  // Extensions block
  if (offset + 2 <= handshakeEnd) {
    const extTotalLen = payload.readUInt16BE(offset);
    offset += 2;
    const extEnd = Math.min(handshakeEnd, offset + extTotalLen);

    while (offset + 4 <= extEnd) {
      const extType = payload.readUInt16BE(offset);
      const extLen = payload.readUInt16BE(offset + 2);
      offset += 4;
      if (offset + extLen > extEnd) break;

      if (extType === TLS_EXT_SNI && extLen >= 5) {
        const listLen = payload.readUInt16BE(offset);
        if (listLen >= 3 && listLen <= extLen - 2) {
          const nameType = payload[offset + 2];
          const nameLen = payload.readUInt16BE(offset + 3);
          if (nameType === SNI_TYPE_HOSTNAME && nameLen > 0 && nameLen <= extLen - 5) {
            const candidate = payload.subarray(offset + 5, offset + 5 + nameLen).toString('ascii');
            if (isPrintableAsciiHost(candidate)) {
              sni = candidate.toLowerCase();
            }
          }
        }
      } else if (extType === TLS_EXT_SUPPORTED_VERSIONS && extLen >= 3) {
        const listLen = payload[offset];
        const verEnd = Math.min(offset + extLen, offset + 1 + listLen);
        let maxVer = 0;
        for (let p = offset + 1; p + 2 <= verEnd; p += 2) {
          const v = payload.readUInt16BE(p);
          if (TLS_VERSION_LABELS[v] && v > maxVer) maxVer = v;
        }
        if (maxVer) negotiatedVersion = TLS_VERSION_LABELS[maxVer];
      } else if (extType === TLS_EXT_ALPN && extLen >= 3) {
        const listLen = payload.readUInt16BE(offset);
        const alpnEnd = Math.min(offset + extLen, offset + 2 + listLen);
        let p = offset + 2;
        while (p + 1 <= alpnEnd) {
          const protoLen = payload[p];
          p += 1;
          if (protoLen === 0 || p + protoLen > alpnEnd) break;
          alpn.push(payload.subarray(p, p + protoLen).toString('ascii'));
          p += protoLen;
        }
      }

      offset += extLen;
    }
  }

  return { sni, tlsVersion: negotiatedVersion, alpn };
}

export function extractTlsSni(payload) {
  return extractTlsClientHello(payload)?.sni || null;
}

export function extractHttpRequest(payload) {
  if (!payload || payload.length < 12) return null;

  const head = payload.subarray(0, Math.min(payload.length, 2048)).toString('latin1');
  const firstLineEnd = head.indexOf('\r\n');
  if (firstLineEnd === -1) return null;

  const requestLine = head.slice(0, firstLineEnd);
  const parts = requestLine.split(' ');
  if (parts.length !== 3) return null;

  const [method, path, version] = parts;
  if (!HTTP_METHODS.includes(method) || !version.startsWith('HTTP/')) return null;

  const lines = head.slice(firstLineEnd + 2).split('\r\n');
  let host = null;
  let userAgent = null;

  for (const line of lines) {
    if (line === '') break;
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const name = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (name === 'host' && value) {
      // Strip optional port suffix (e.g. example.com:8080 -> example.com).
      host = value.replace(/:\d+$/, '').toLowerCase();
    } else if (name === 'user-agent' && value) {
      userAgent = value.slice(0, 128);
    }
  }

  return { method, path: path.slice(0, 256), version, host, userAgent };
}

export function extractDnsQuery(payload) {
  if (!payload || payload.length < 12) return null;

  const flags = payload.readUInt16BE(2);
  const isResponse = Boolean(flags & 0x8000);
  if (isResponse) return null;

  const qdCount = payload.readUInt16BE(4);
  if (qdCount === 0) return null;

  const transactionId = payload.readUInt16BE(0);
  let offset = 12;
  const labels = [];
  let totalLen = 0;

  while (offset < payload.length) {
    const labelLen = payload[offset];
    if (labelLen === 0) {
      offset += 1;
      break;
    }
    // Reject DNS compression pointers / invalid label lengths in question section.
    if (labelLen > 63 || offset + 1 + labelLen > payload.length) {
      return null;
    }
    totalLen += labelLen + 1;
    if (totalLen > 255) return null;

    const label = payload.subarray(offset + 1, offset + 1 + labelLen).toString('ascii');
    if (!isPrintableAsciiHost(label)) return null;
    labels.push(label.toLowerCase());
    offset += 1 + labelLen;
  }

  if (labels.length === 0) return null;

  let qtype = null;
  if (offset + 4 <= payload.length) {
    const rawQtype = payload.readUInt16BE(offset);
    qtype = DNS_QTYPES[rawQtype] || `TYPE${rawQtype}`;
  }

  return {
    transactionId,
    domain: labels.join('.'),
    qtype,
  };
}

export function extractQuicSni(payload) {
  if (!payload || payload.length < 20) return null;
  // QUIC long header has the fixed form bit (0x80) set.
  if ((payload[0] & 0x80) === 0) return null;

  // Simplified best-effort scan starting safely at offset 5 to avoid underflow.
  for (let i = 5; i + 45 < payload.length; i += 1) {
    if (payload[i] === TLS_HANDSHAKE_CLIENT_HELLO && payload[i - 5] === TLS_CONTENT_TYPE_HANDSHAKE) {
      const sni = extractTlsSni(payload.subarray(i - 5));
      if (sni) return sni;
    }
  }
  return null;
}

export function inspectPayload(parsedPacket) {
  const { payload, srcPort, dstPort, protocol } = parsedPacket;
  if (!payload || payload.length === 0) {
    return { sni: null, tls: null, http: null, dns: null, domain: null };
  }

  if (protocol === 6) {
    const tls = extractTlsClientHello(payload);
    if (tls) {
      return { sni: tls.sni, tls, http: null, dns: null, domain: tls.sni };
    }
    const http = extractHttpRequest(payload);
    if (http) {
      return { sni: null, tls: null, http, dns: null, domain: http.host };
    }
  }

  if (protocol === 17) {
    if (dstPort === 53 || srcPort === 53) {
      const dns = extractDnsQuery(payload);
      if (dns) {
        return { sni: null, tls: null, http: null, dns, domain: dns.domain };
      }
    }
    if (dstPort === 443 || srcPort === 443) {
      const quicSni = extractQuicSni(payload);
      if (quicSni) {
        return { sni: quicSni, tls: { sni: quicSni, tlsVersion: 'QUIC/TLS 1.3', alpn: ['h3'] }, http: null, dns: null, domain: quicSni };
      }
    }
  }

  return { sni: null, tls: null, http: null, dns: null, domain: null };
}
