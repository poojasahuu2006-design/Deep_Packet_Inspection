export const PCAP_MAGIC = Object.freeze({
  MICRO_BE: 0xa1b2c3d4,
  MICRO_LE: 0xd4c3b2a1,
  NANO_BE: 0xa1b23c4d,
  NANO_LE: 0x4d3cb2a1,
});

export const LINK_TYPE = Object.freeze({
  ETHERNET: 1,
  RAW_IP: 101,
});

export const ETHER_TYPE = Object.freeze({
  IPV4: 0x0800,
  ARP: 0x0806,
  VLAN_8021Q: 0x8100,
  IPV6: 0x86dd,
  VLAN_QINQ: 0x88a8,
});

export const IP_PROTOCOL = Object.freeze({
  ICMP: 1,
  TCP: 6,
  UDP: 17,
  ICMPV6: 58,
});

export const IPV6_EXT_HEADERS = new Set([0, 43, 44, 51, 60]);

export const PROTOCOL_NAMES = Object.freeze({
  [IP_PROTOCOL.ICMP]: 'ICMP',
  [IP_PROTOCOL.TCP]: 'TCP',
  [IP_PROTOCOL.UDP]: 'UDP',
  [IP_PROTOCOL.ICMPV6]: 'ICMPv6',
});

export const TCP_FLAG = Object.freeze({
  FIN: 0x01,
  SYN: 0x02,
  RST: 0x04,
  PSH: 0x08,
  ACK: 0x10,
  URG: 0x20,
  ECE: 0x40,
  CWR: 0x80,
});

export const APP_TYPE = Object.freeze({
  UNKNOWN: 'Unknown',
  HTTP: 'HTTP',
  HTTPS: 'HTTPS',
  DNS: 'DNS',
  TLS: 'TLS',
  QUIC: 'QUIC',
  ICMP: 'ICMP',
  GOOGLE: 'Google',
  FACEBOOK: 'Facebook',
  YOUTUBE: 'YouTube',
  TWITTER: 'Twitter/X',
  INSTAGRAM: 'Instagram',
  NETFLIX: 'Netflix',
  AMAZON: 'Amazon',
  MICROSOFT: 'Microsoft',
  APPLE: 'Apple',
  WHATSAPP: 'WhatsApp',
  TELEGRAM: 'Telegram',
  TIKTOK: 'TikTok',
  SPOTIFY: 'Spotify',
  ZOOM: 'Zoom',
  DISCORD: 'Discord',
  GITHUB: 'GitHub',
  CLOUDFLARE: 'Cloudflare',
});

export const APP_TYPE_LIST = Object.freeze(Object.values(APP_TYPE));

export const CONNECTION_STATE = Object.freeze({
  NEW: 'NEW',
  ESTABLISHED: 'ESTABLISHED',
  CLASSIFIED: 'CLASSIFIED',
  BLOCKED: 'BLOCKED',
  CLOSED: 'CLOSED',
});

export const PACKET_ACTION = Object.freeze({
  FORWARD: 'FORWARD',
  DROP: 'DROP',
  LOG_ONLY: 'LOG_ONLY',
});

export const RULE_TYPE = Object.freeze({
  IP: 'IP',
  PORT: 'PORT',
  DOMAIN: 'DOMAIN',
  APP: 'APP',
  PROTOCOL: 'PROTOCOL',
});

export const RULE_DIRECTION = Object.freeze({
  SRC: 'SRC',
  DST: 'DST',
  ANY: 'ANY',
});
