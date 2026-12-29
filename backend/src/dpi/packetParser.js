import { ETHER_TYPE, IPV6_EXT_HEADERS, IP_PROTOCOL, LINK_TYPE, PROTOCOL_NAMES, TCP_FLAG } from './constants.js';

const ETH_HEADER_LEN = 14;
const VLAN_TAG_LEN = 4;
const MAX_VLAN_TAGS = 4;
const MIN_IPV4_HEADER_LEN = 20;
const IPV6_HEADER_LEN = 40;
const MIN_TCP_HEADER_LEN = 20;
const UDP_HEADER_LEN = 8;
const MIN_ICMP_HEADER_LEN = 4;

export function formatMac(buffer, offset) {
  const parts = [];
  for (let i = 0; i < 6; i += 1) {
    parts.push(buffer[offset + i].toString(16).padStart(2, '0'));
  }
  return parts.join(':');
}

export function formatIpv4(buffer, offset) {
  return `${buffer[offset]}.${buffer[offset + 1]}.${buffer[offset + 2]}.${buffer[offset + 3]}`;
}

export function formatIpv6(buffer, offset) {
  const groups = [];
  for (let i = 0; i < 16; i += 2) {
    groups.push(buffer.readUInt16BE(offset + i).toString(16));
  }
  // Compress the longest run of consecutive zero groups per RFC 5952.
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;

  for (let i = 0; i < groups.length; i += 1) {
    if (groups[i] === '0') {
      if (curStart === -1) curStart = i;
      curLen += 1;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }

  if (bestLen < 2) return groups.join(':');

  const prefix = groups.slice(0, bestStart).join(':');
  const suffix = groups.slice(bestStart + bestLen).join(':');
  return `${prefix}::${suffix}`;
}

export function tcpFlagsToArray(flags) {
  const names = [];
  if (flags & TCP_FLAG.CWR) names.push('CWR');
  if (flags & TCP_FLAG.ECE) names.push('ECE');
  if (flags & TCP_FLAG.URG) names.push('URG');
  if (flags & TCP_FLAG.ACK) names.push('ACK');
  if (flags & TCP_FLAG.PSH) names.push('PSH');
  if (flags & TCP_FLAG.RST) names.push('RST');
  if (flags & TCP_FLAG.SYN) names.push('SYN');
  if (flags & TCP_FLAG.FIN) names.push('FIN');
  return names;
}

export function formatHexPreview(buffer, maxBytes = 64) {
  if (!buffer || buffer.length === 0) {
    return { hex: '', ascii: '', totalBytes: 0, truncated: false };
  }
  const slice = buffer.subarray(0, maxBytes);
  const hexParts = [];
  let ascii = '';

  for (let i = 0; i < slice.length; i += 1) {
    const byte = slice[i];
    hexParts.push(byte.toString(16).padStart(2, '0'));
    ascii += byte >= 0x20 && byte <= 0x7e ? String.fromCharCode(byte) : '.';
  }

  return {
    hex: hexParts.join(' '),
    ascii,
    totalBytes: buffer.length,
    truncated: buffer.length > maxBytes,
  };
}

function parseEthernet(data) {
  if (data.length < ETH_HEADER_LEN) return null;

  const dstMac = formatMac(data, 0);
  const srcMac = formatMac(data, 6);
  let etherType = data.readUInt16BE(12);
  let offset = ETH_HEADER_LEN;
  const vlanIds = [];

  let tagCount = 0;
  while (
    (etherType === ETHER_TYPE.VLAN_8021Q || etherType === ETHER_TYPE.VLAN_QINQ) &&
    tagCount < MAX_VLAN_TAGS
  ) {
    if (offset + VLAN_TAG_LEN > data.length) return null;
    const tci = data.readUInt16BE(offset);
    vlanIds.push(tci & 0x0fff);
    etherType = data.readUInt16BE(offset + 2);
    offset += VLAN_TAG_LEN;
    tagCount += 1;
  }

  return {
    layer: {
      dstMac,
      srcMac,
      etherType,
      etherTypeHex: `0x${etherType.toString(16).padStart(4, '0')}`,
      vlanIds,
    },
    etherType,
    offset,
  };
}

function parseIpv4(data, offset) {
  if (offset + MIN_IPV4_HEADER_LEN > data.length) return null;

  const versionIhl = data[offset];
  const version = (versionIhl >> 4) & 0x0f;
  const ihl = versionIhl & 0x0f;
  const headerLen = ihl * 4;

  if (version !== 4 || headerLen < MIN_IPV4_HEADER_LEN || offset + headerLen > data.length) {
    return null;
  }

  const totalLength = data.readUInt16BE(offset + 2);
  const flagsAndFrag = data.readUInt16BE(offset + 6);
  const moreFragments = Boolean(flagsAndFrag & 0x2000);
  const fragmentOffset = (flagsAndFrag & 0x1fff) * 8;
  const ttl = data[offset + 8];
  const protocol = data[offset + 9];
  const srcIp = formatIpv4(data, offset + 12);
  const dstIp = formatIpv4(data, offset + 16);

  // Respect IP total length when it indicates Ethernet padding is present.
  const endOffset = totalLength >= headerLen && offset + totalLength <= data.length
    ? offset + totalLength
    : data.length;

  return {
    layer: {
      version: 4,
      headerLength: headerLen,
      totalLength,
      ttl,
      protocol,
      protocolName: PROTOCOL_NAMES[protocol] || `IP(${protocol})`,
      srcIp,
      dstIp,
      isFragment: moreFragments || fragmentOffset > 0,
      fragmentOffset,
    },
    protocol,
    srcIp,
    dstIp,
    nextOffset: offset + headerLen,
    endOffset,
    isNonInitialFragment: fragmentOffset > 0,
  };
}

function parseIpv6(data, offset) {
  if (offset + IPV6_HEADER_LEN > data.length) return null;

  const firstWord = data.readUInt32BE(offset);
  const version = (firstWord >>> 28) & 0x0f;
  if (version !== 6) return null;

  const payloadLength = data.readUInt16BE(offset + 4);
  let nextHeader = data[offset + 6];
  const hopLimit = data[offset + 7];
  const srcIp = formatIpv6(data, offset + 8);
  const dstIp = formatIpv6(data, offset + 24);
  let nextOffset = offset + IPV6_HEADER_LEN;
  let isNonInitialFragment = false;

  // Walk common IPv6 extension headers (bounded to prevent malformed loops).
  for (let i = 0; i < 6 && IPV6_EXT_HEADERS.has(nextHeader); i += 1) {
    if (nextHeader === 44) {
      if (nextOffset + 8 > data.length) return null;
      const fragField = data.readUInt16BE(nextOffset + 2);
      if ((fragField & 0xfff8) !== 0) isNonInitialFragment = true;
      nextHeader = data[nextOffset];
      nextOffset += 8;
    } else if (nextHeader === 51) {
      if (nextOffset + 2 > data.length) return null;
      const extLen = (data[nextOffset + 1] + 2) * 4;
      if (nextOffset + extLen > data.length) return null;
      nextHeader = data[nextOffset];
      nextOffset += extLen;
    } else {
      if (nextOffset + 2 > data.length) return null;
      const extLen = (data[nextOffset + 1] + 1) * 8;
      if (nextOffset + extLen > data.length) return null;
      nextHeader = data[nextOffset];
      nextOffset += extLen;
    }
  }

  const ipEnd = offset + IPV6_HEADER_LEN + payloadLength;
  const endOffset = payloadLength > 0 && ipEnd <= data.length ? ipEnd : data.length;

  return {
    layer: {
      version: 6,
      headerLength: IPV6_HEADER_LEN,
      totalLength: IPV6_HEADER_LEN + payloadLength,
      ttl: hopLimit,
      protocol: nextHeader,
      protocolName: PROTOCOL_NAMES[nextHeader] || `IPv6(${nextHeader})`,
      srcIp,
      dstIp,
      isFragment: isNonInitialFragment,
    },
    protocol: nextHeader,
    srcIp,
    dstIp,
    nextOffset,
    endOffset,
    isNonInitialFragment,
  };
}

function parseTcp(data, offset, endOffset) {
  if (offset + MIN_TCP_HEADER_LEN > endOffset) return null;

  const srcPort = data.readUInt16BE(offset);
  const dstPort = data.readUInt16BE(offset + 2);
  const seqNumber = data.readUInt32BE(offset + 4);
  const ackNumber = data.readUInt32BE(offset + 8);
  const dataOffset = (data[offset + 12] >> 4) & 0x0f;
  const headerLength = dataOffset * 4;
  const flags = data[offset + 13];
  const windowSize = data.readUInt16BE(offset + 14);

  if (headerLength < MIN_TCP_HEADER_LEN || offset + headerLength > endOffset) {
    return null;
  }

  return {
    layer: {
      type: 'TCP',
      srcPort,
      dstPort,
      seqNumber,
      ackNumber,
      headerLength,
      flags,
      flagsList: tcpFlagsToArray(flags),
      windowSize,
    },
    srcPort,
    dstPort,
    flags,
    nextOffset: offset + headerLength,
  };
}

function parseUdp(data, offset, endOffset) {
  if (offset + UDP_HEADER_LEN > endOffset) return null;

  const srcPort = data.readUInt16BE(offset);
  const dstPort = data.readUInt16BE(offset + 2);
  const length = data.readUInt16BE(offset + 4);
  const udpEnd = length >= UDP_HEADER_LEN && offset + length <= endOffset ? offset + length : endOffset;

  return {
    layer: {
      type: 'UDP',
      srcPort,
      dstPort,
      length,
      headerLength: UDP_HEADER_LEN,
    },
    srcPort,
    dstPort,
    nextOffset: offset + UDP_HEADER_LEN,
    endOffset: udpEnd,
  };
}

function parseIcmp(data, offset, endOffset, protocol) {
  if (offset + MIN_ICMP_HEADER_LEN > endOffset) return null;
  return {
    layer: {
      type: protocol === IP_PROTOCOL.ICMPV6 ? 'ICMPv6' : 'ICMP',
      icmpType: data[offset],
      code: data[offset + 1],
    },
    nextOffset: offset + MIN_ICMP_HEADER_LEN,
  };
}

export function parsePacket(rawPacket, linkType = LINK_TYPE.ETHERNET) {
  const data = rawPacket.rawData;
  const result = {
    index: rawPacket.index,
    timestampMs: rawPacket.timestampMs,
    tsSec: rawPacket.tsSec,
    tsUsec: rawPacket.tsUsec,
    length: rawPacket.origLen,
    capturedLength: rawPacket.inclLen,
    ethernet: null,
    ip: null,
    transport: null,
    protocol: null,
    protocolName: 'OTHER',
    srcIp: null,
    dstIp: null,
    srcPort: null,
    dstPort: null,
    tcpFlags: 0,
    tcpFlagsList: [],
    payload: Buffer.alloc(0),
    payloadLength: 0,
  };

  let offset = 0;
  let etherType = null;

  if (linkType === LINK_TYPE.ETHERNET) {
    const eth = parseEthernet(data);
    if (!eth) return result;
    result.ethernet = eth.layer;
    etherType = eth.etherType;
    offset = eth.offset;
  } else if (linkType === LINK_TYPE.RAW_IP) {
    if (data.length < 1) return result;
    const version = (data[0] >> 4) & 0x0f;
    etherType = version === 4 ? ETHER_TYPE.IPV4 : version === 6 ? ETHER_TYPE.IPV6 : null;
  } else {
    return result;
  }

  let ipParsed = null;
  if (etherType === ETHER_TYPE.IPV4) {
    ipParsed = parseIpv4(data, offset);
  } else if (etherType === ETHER_TYPE.IPV6) {
    ipParsed = parseIpv6(data, offset);
  } else if (etherType === ETHER_TYPE.ARP) {
    result.protocolName = 'ARP';
    return result;
  }

  if (!ipParsed) {
    return result;
  }

  result.ip = ipParsed.layer;
  result.protocol = ipParsed.protocol;
  result.protocolName = ipParsed.layer.protocolName;
  result.srcIp = ipParsed.srcIp;
  result.dstIp = ipParsed.dstIp;
  offset = ipParsed.nextOffset;
  let endOffset = ipParsed.endOffset;

  if (!ipParsed.isNonInitialFragment) {
    if (ipParsed.protocol === IP_PROTOCOL.TCP) {
      const tcp = parseTcp(data, offset, endOffset);
      if (tcp) {
        result.transport = tcp.layer;
        result.srcPort = tcp.srcPort;
        result.dstPort = tcp.dstPort;
        result.tcpFlags = tcp.flags;
        result.tcpFlagsList = tcp.layer.flagsList;
        offset = tcp.nextOffset;
      }
    } else if (ipParsed.protocol === IP_PROTOCOL.UDP) {
      const udp = parseUdp(data, offset, endOffset);
      if (udp) {
        result.transport = udp.layer;
        result.srcPort = udp.srcPort;
        result.dstPort = udp.dstPort;
        offset = udp.nextOffset;
        endOffset = udp.endOffset;
      }
    } else if (ipParsed.protocol === IP_PROTOCOL.ICMP || ipParsed.protocol === IP_PROTOCOL.ICMPV6) {
      const icmp = parseIcmp(data, offset, endOffset, ipParsed.protocol);
      if (icmp) {
        result.transport = icmp.layer;
        offset = icmp.nextOffset;
      }
    }
  }

  if (offset < endOffset) {
    result.payload = data.subarray(offset, endOffset);
    result.payloadLength = result.payload.length;
  }

  return result;
}
