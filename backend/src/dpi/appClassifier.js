import { APP_TYPE, IP_PROTOCOL } from './constants.js';

// Ordered from most-specific brand/service patterns to broader parent platforms
// (e.g. YouTube before Google so yt3.ggpht.com maps to YouTube instead of Google).
const DOMAIN_APP_PATTERNS = [
  { app: APP_TYPE.YOUTUBE, patterns: ['youtube', 'ytimg', 'youtu.be', 'yt3.ggpht', 'googlevideo'] },
  { app: APP_TYPE.INSTAGRAM, patterns: ['instagram', 'cdninstagram', 'ig.me'] },
  { app: APP_TYPE.WHATSAPP, patterns: ['whatsapp', 'wa.me'] },
  { app: APP_TYPE.FACEBOOK, patterns: ['facebook', 'fbcdn', 'fb.com', 'fbsbx', 'meta.com'] },
  { app: APP_TYPE.GOOGLE, patterns: ['google', 'gstatic', 'googleapis', 'ggpht', 'gvt1'] },
  { app: APP_TYPE.TWITTER, patterns: ['twitter', 'twimg', 'x.com', 't.co'] },
  { app: APP_TYPE.NETFLIX, patterns: ['netflix', 'nflxvideo', 'nflximg', 'nflxso'] },
  { app: APP_TYPE.AMAZON, patterns: ['amazon', 'amazonaws', 'cloudfront', 'aws.'] },
  {
    app: APP_TYPE.MICROSOFT,
    patterns: ['microsoft', 'msn.com', 'office', 'azure', 'live.com', 'outlook', 'bing.com'],
  },
  { app: APP_TYPE.APPLE, patterns: ['apple.com', 'icloud', 'mzstatic', 'itunes'] },
  { app: APP_TYPE.TELEGRAM, patterns: ['telegram', 't.me'] },
  { app: APP_TYPE.TIKTOK, patterns: ['tiktok', 'tiktokcdn', 'musical.ly', 'bytedance'] },
  { app: APP_TYPE.SPOTIFY, patterns: ['spotify', 'scdn.co'] },
  { app: APP_TYPE.ZOOM, patterns: ['zoom.us', 'zoomgov'] },
  { app: APP_TYPE.DISCORD, patterns: ['discord.com', 'discord.gg', 'discordapp'] },
  { app: APP_TYPE.GITHUB, patterns: ['github.com', 'githubusercontent', 'github.io'] },
  { app: APP_TYPE.CLOUDFLARE, patterns: ['cloudflare', 'cf-'] },
];

export function normalizeDomain(domain) {
  if (!domain || typeof domain !== 'string') return '';
  return domain.trim().toLowerCase().replace(/\.+$/, '');
}

export function sniToAppType(sni) {
  const normalized = normalizeDomain(sni);
  if (!normalized) return APP_TYPE.UNKNOWN;

  for (const { app, patterns } of DOMAIN_APP_PATTERNS) {
    if (patterns.some((pattern) => normalized.includes(pattern))) {
      return app;
    }
  }

  return APP_TYPE.HTTPS;
}

export function classifyFromContext({ sni, httpHost, dnsQuery, protocol, srcPort, dstPort }) {
  if (sni) {
    return sniToAppType(sni);
  }
  if (httpHost) {
    const matched = sniToAppType(httpHost);
    return matched === APP_TYPE.HTTPS ? APP_TYPE.HTTP : matched;
  }
  if (dnsQuery || srcPort === 53 || dstPort === 53) {
    return APP_TYPE.DNS;
  }
  if (protocol === IP_PROTOCOL.UDP && (srcPort === 443 || dstPort === 443)) {
    return APP_TYPE.QUIC;
  }
  if (protocol === IP_PROTOCOL.TCP && (srcPort === 443 || dstPort === 443)) {
    return APP_TYPE.HTTPS;
  }
  if (protocol === IP_PROTOCOL.TCP && (srcPort === 80 || dstPort === 80 || srcPort === 8080 || dstPort === 8080)) {
    return APP_TYPE.HTTP;
  }
  if (protocol === IP_PROTOCOL.ICMP || protocol === IP_PROTOCOL.ICMPV6) {
    return APP_TYPE.ICMP;
  }
  return APP_TYPE.UNKNOWN;
}
