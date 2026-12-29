import crypto from 'node:crypto';
import { ETHER_TYPE, IP_PROTOCOL, LINK_TYPE, TCP_FLAG } from './constants.js';
import { PcapWriter } from './pcapCodec.js';

function macToBuffer(mac) {
  return Buffer.from(mac.replaceAll(':', ''), 'hex');
}

function ipv4ToBuffer(ip) {
  return Buffer.from(ip.split('.').map((octet) => Number.parseInt(octet, 10)));
}

function ipv6ToBuffer(ip) {
  const [left = '', right = ''] = ip.split('::');
  const leftParts = left ? left.split(':') : [];
  const rightParts = right ? right.split(':') : [];
  const missing = 8 - (leftParts.length + rightParts.length);
  const full = [...leftParts, ...Array(Math.max(0, missing)).fill('0'), ...rightParts];
  const buf = Buffer.alloc(16);
  full.forEach((part, idx) => buf.writeUInt16BE(Number.parseInt(part || '0', 16), idx * 2));
  return buf;
}

export function buildEthernetHeader(srcMac, dstMac, etherType = ETHER_TYPE.IPV4) {
  const buf = Buffer.alloc(14);
  macToBuffer(dstMac).copy(buf, 0);
  macToBuffer(srcMac).copy(buf, 6);
  buf.writeUInt16BE(etherType, 12);
  return buf;
}

export function buildIpv4Header(srcIp, dstIp, protocol, payloadLen, ttl = 64) {
  const buf = Buffer.alloc(20);
  buf[0] = 0x45; // IPv4, IHL=5 (20 bytes)
  buf[1] = 0x00;
  buf.writeUInt16BE(20 + payloadLen, 2);
  buf.writeUInt16BE(crypto.randomInt(1, 65535), 4);
  buf.writeUInt16BE(0x4000, 6); // Don't Fragment
  buf[8] = ttl;
  buf[9] = protocol;
  buf.writeUInt16BE(0, 10);
  ipv4ToBuffer(srcIp).copy(buf, 12);
  ipv4ToBuffer(dstIp).copy(buf, 16);
  return buf;
}

export function buildIpv6Header(srcIp, dstIp, nextHeader, payloadLen, hopLimit = 64) {
  const buf = Buffer.alloc(40);
  buf.writeUInt32BE(0x60000000, 0);
  buf.writeUInt16BE(payloadLen, 4);
  buf[6] = nextHeader;
  buf[7] = hopLimit;
  ipv6ToBuffer(srcIp).copy(buf, 8);
  ipv6ToBuffer(dstIp).copy(buf, 24);
  return buf;
}

export function buildTcpHeader(srcPort, dstPort, seq, ack, flags) {
  const buf = Buffer.alloc(20);
  buf.writeUInt16BE(srcPort, 0);
  buf.writeUInt16BE(dstPort, 2);
  buf.writeUInt32BE(seq >>> 0, 4);
  buf.writeUInt32BE(ack >>> 0, 8);
  buf[12] = 0x50; // Data offset 5 (20 bytes)
  buf[13] = flags;
  buf.writeUInt16BE(65535, 14);
  return buf;
}

export function buildUdpHeader(srcPort, dstPort, payloadLen) {
  const buf = Buffer.alloc(8);
  buf.writeUInt16BE(srcPort, 0);
  buf.writeUInt16BE(dstPort, 2);
  buf.writeUInt16BE(8 + payloadLen, 4);
  return buf;
}

export function buildIcmpEcho(type = 8, code = 0, id = 1, seq = 1) {
  const buf = Buffer.alloc(8);
  buf[0] = type;
  buf[1] = code;
  buf.writeUInt16BE(0, 2);
  buf.writeUInt16BE(id, 4);
  buf.writeUInt16BE(seq, 6);
  return buf;
}

export function buildTlsClientHello(sni, alpnProtocols = ['h2', 'http/1.1']) {
  const sniBytes = Buffer.from(sni, 'ascii');
  const sniExt = Buffer.alloc(9 + sniBytes.length);
  sniExt.writeUInt16BE(0x0000, 0); // Extension type: server_name
  sniExt.writeUInt16BE(5 + sniBytes.length, 2);
  sniExt.writeUInt16BE(3 + sniBytes.length, 4);
  sniExt[6] = 0x00; // Host name
  sniExt.writeUInt16BE(sniBytes.length, 7);
  sniBytes.copy(sniExt, 9);

  // supported_versions extension (TLS 1.3 + TLS 1.2)
  const supportedVersionsExt = Buffer.from([0x00, 0x2b, 0x00, 0x05, 0x04, 0x03, 0x04, 0x03, 0x03]);

  // ALPN extension
  const alpnItems = alpnProtocols.map((p) => {
    const b = Buffer.from(p, 'ascii');
    return Buffer.concat([Buffer.from([b.length]), b]);
  });
  const alpnList = Buffer.concat(alpnItems);
  const alpnExtHeader = Buffer.alloc(6);
  alpnExtHeader.writeUInt16BE(0x0010, 0);
  alpnExtHeader.writeUInt16BE(2 + alpnList.length, 2);
  alpnExtHeader.writeUInt16BE(alpnList.length, 4);
  const alpnExt = Buffer.concat([alpnExtHeader, alpnList]);

  const extensions = Buffer.concat([sniExt, supportedVersionsExt, alpnExt]);
  const extLenBuf = Buffer.alloc(2);
  extLenBuf.writeUInt16BE(extensions.length, 0);

  const clientVersion = Buffer.from([0x03, 0x03]);
  const randomBytes = crypto.randomBytes(32);
  const sessionId = Buffer.from([0x00]);
  const cipherSuites = Buffer.from([0x00, 0x04, 0x13, 0x01, 0x13, 0x02]);
  const compression = Buffer.from([0x01, 0x00]);

  const body = Buffer.concat([clientVersion, randomBytes, sessionId, cipherSuites, compression, extLenBuf, extensions]);

  const handshakeHeader = Buffer.alloc(4);
  handshakeHeader[0] = 0x01; // ClientHello
  handshakeHeader[1] = (body.length >> 16) & 0xff;
  handshakeHeader[2] = (body.length >> 8) & 0xff;
  handshakeHeader[3] = body.length & 0xff;

  const handshake = Buffer.concat([handshakeHeader, body]);

  const recordHeader = Buffer.alloc(5);
  recordHeader[0] = 0x16; // Handshake
  recordHeader.writeUInt16BE(0x0301, 1);
  recordHeader.writeUInt16BE(handshake.length, 3);

  return Buffer.concat([recordHeader, handshake]);
}

export function buildHttpRequest(host, path = '/', method = 'GET') {
  return Buffer.from(
    `${method} ${path} HTTP/1.1\r\nHost: ${host}\r\nUser-Agent: DeepPacketInspector-Sample/1.0\r\nAccept: */*\r\n\r\n`,
    'ascii'
  );
}

export function buildDnsQuery(domain, qtype = 1) {
  const header = Buffer.alloc(12);
  header.writeUInt16BE(crypto.randomInt(1, 65535), 0);
  header.writeUInt16BE(0x0100, 2); // Standard recursive query
  header.writeUInt16BE(1, 4); // QDCOUNT = 1

  const labelBuffers = [];
  for (const label of domain.split('.')) {
    const lb = Buffer.from(label, 'ascii');
    labelBuffers.push(Buffer.from([lb.length]), lb);
  }
  const tail = Buffer.alloc(5);
  tail[0] = 0x00;
  tail.writeUInt16BE(qtype, 1);
  tail.writeUInt16BE(1, 3); // Class IN

  return Buffer.concat([header, ...labelBuffers, tail]);
}

export function generateSamplePcapBuffer() {
  const writer = new PcapWriter(LINK_TYPE.ETHERNET);
  const userMac = '00:11:22:33:44:55';
  const gatewayMac = 'aa:bb:cc:dd:ee:ff';
  const userIp = '192.168.1.100';

  let tsSec = Math.floor(Date.now() / 1000) - 30;
  const emit = (buf) => {
    const tsUsec = crypto.randomInt(0, 999999);
    writer.addPacket(tsSec, tsUsec, buf);
    tsSec += 1;
  };

  const tlsFlows = [
    ['142.250.185.206', 'www.google.com', 443],
    ['142.250.185.110', 'www.youtube.com', 443],
    ['157.240.1.35', 'www.facebook.com', 443],
    ['157.240.1.174', 'www.instagram.com', 443],
    ['104.244.42.65', 'twitter.com', 443],
    ['52.94.236.248', 'www.amazon.com', 443],
    ['23.52.167.61', 'www.netflix.com', 443],
    ['140.82.114.4', 'github.com', 443],
    ['104.16.85.20', 'discord.com', 443],
    ['35.186.224.25', 'zoom.us', 443],
    ['35.186.227.140', 'web.telegram.org', 443],
    ['99.86.0.100', 'www.tiktok.com', 443],
    ['35.186.224.47', 'open.spotify.com', 443],
    ['192.0.78.24', 'www.cloudflare.com', 443],
    ['13.107.42.14', 'www.microsoft.com', 443],
    ['17.253.144.10', 'www.apple.com', 443],
  ];

  let seqBase = 1000;
  let srcPort = 49152;

  for (const [dstIp, sni, dstPort] of tlsFlows) {
    const cPort = srcPort++;
    const ethOut = buildEthernetHeader(userMac, gatewayMac);
    const ethIn = buildEthernetHeader(gatewayMac, userMac);

    const syn = buildTcpHeader(cPort, dstPort, seqBase, 0, TCP_FLAG.SYN);
    emit(Buffer.concat([ethOut, buildIpv4Header(userIp, dstIp, IP_PROTOCOL.TCP, syn.length), syn]));

    const synAck = buildTcpHeader(dstPort, cPort, seqBase + 500, seqBase + 1, TCP_FLAG.SYN | TCP_FLAG.ACK);
    emit(Buffer.concat([ethIn, buildIpv4Header(dstIp, userIp, IP_PROTOCOL.TCP, synAck.length), synAck]));

    const ack = buildTcpHeader(cPort, dstPort, seqBase + 1, seqBase + 501, TCP_FLAG.ACK);
    emit(Buffer.concat([ethOut, buildIpv4Header(userIp, dstIp, IP_PROTOCOL.TCP, ack.length), ack]));

    const tlsPayload = buildTlsClientHello(sni);
    const pshAck = buildTcpHeader(cPort, dstPort, seqBase + 1, seqBase + 501, TCP_FLAG.PSH | TCP_FLAG.ACK);
    emit(Buffer.concat([ethOut, buildIpv4Header(userIp, dstIp, IP_PROTOCOL.TCP, pshAck.length + tlsPayload.length), pshAck, tlsPayload]));

    seqBase += 10000;
  }

  // Plain HTTP traffic
  for (const [dstIp, host, path] of [
    ['93.184.216.34', 'example.com', '/index.html'],
    ['185.199.108.153', 'httpbin.org', '/get'],
  ]) {
    const cPort = srcPort++;
    const ethOut = buildEthernetHeader(userMac, gatewayMac);
    const syn = buildTcpHeader(cPort, 80, seqBase, 0, TCP_FLAG.SYN);
    emit(Buffer.concat([ethOut, buildIpv4Header(userIp, dstIp, IP_PROTOCOL.TCP, syn.length), syn]));

    const httpPayload = buildHttpRequest(host, path);
    const pshAck = buildTcpHeader(cPort, 80, seqBase + 1, 1, TCP_FLAG.PSH | TCP_FLAG.ACK);
    emit(Buffer.concat([ethOut, buildIpv4Header(userIp, dstIp, IP_PROTOCOL.TCP, pshAck.length + httpPayload.length), pshAck, httpPayload]));
    seqBase += 5000;
  }

  // DNS UDP queries
  for (const domain of ['www.google.com', 'www.youtube.com', 'www.facebook.com', 'api.twitter.com']) {
    const cPort = srcPort++;
    const dnsPayload = buildDnsQuery(domain);
    const ethOut = buildEthernetHeader(userMac, gatewayMac);
    const udp = buildUdpHeader(cPort, 53, dnsPayload.length);
    emit(Buffer.concat([ethOut, buildIpv4Header(userIp, '8.8.8.8', IP_PROTOCOL.UDP, udp.length + dnsPayload.length), udp, dnsPayload]));
  }

  // ICMP echo requests
  for (let i = 1; i <= 2; i += 1) {
    const ethOut = buildEthernetHeader(userMac, gatewayMac);
    const icmp = buildIcmpEcho(8, 0, 100, i);
    emit(Buffer.concat([ethOut, buildIpv4Header(userIp, '8.8.8.8', IP_PROTOCOL.ICMP, icmp.length), icmp]));
  }

  // IPv6 TLS ClientHello
  {
    const ethOut = buildEthernetHeader(userMac, gatewayMac, ETHER_TYPE.IPV6);
    const tlsPayload = buildTlsClientHello('dns.google');
    const tcp = buildTcpHeader(srcPort++, 443, seqBase, 0, TCP_FLAG.PSH | TCP_FLAG.ACK);
    const ipv6 = buildIpv6Header('2001:db8::10', '2001:4860:4860::8888', IP_PROTOCOL.TCP, tcp.length + tlsPayload.length);
    emit(Buffer.concat([ethOut, ipv6, tcp, tlsPayload]));
  }

  // Traffic from a suspicious / blocked IP for policy rule demos
  const flaggedIp = '192.168.1.50';
  for (let i = 0; i < 5; i += 1) {
    const ethOut = buildEthernetHeader('00:11:22:33:44:56', gatewayMac);
    const syn = buildTcpHeader(srcPort++, 443, seqBase + i * 100, 0, TCP_FLAG.SYN);
    emit(Buffer.concat([ethOut, buildIpv4Header(flaggedIp, '172.217.0.100', IP_PROTOCOL.TCP, syn.length), syn]));
  }

  return writer.toBuffer();
}
