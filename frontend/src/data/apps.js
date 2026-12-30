export const SUPPORTED_APPS = [
  { key: 'google', name: 'Google', category: 'Search & Cloud', ports: '443 / QUIC', defaultAction: 'FORWARD', sampleSni: 'www.google.com', color: '#4285F4' },
  { key: 'youtube', name: 'YouTube', category: 'Streaming Video', ports: '443 / QUIC', defaultAction: 'FORWARD', sampleSni: 'rr1---sn-4g5ednss.googlevideo.com', color: '#E11D1D' },
  { key: 'facebook', name: 'Facebook', category: 'Social Network', ports: '443', defaultAction: 'LOG_ONLY', sampleSni: 'edge-chat.facebook.com', color: '#1877F2' },
  { key: 'instagram', name: 'Instagram', category: 'Media & Social', ports: '443', defaultAction: 'LOG_ONLY', sampleSni: 'graph.instagram.com', color: '#E1306C' },
  { key: 'whatsapp', name: 'WhatsApp', category: 'Instant Messaging', ports: '443 / 5222', defaultAction: 'FORWARD', sampleSni: 'g.whatsapp.net', color: '#25D366' },
  { key: 'twitter', name: 'Twitter/X', category: 'Social & News', ports: '443', defaultAction: 'FORWARD', sampleSni: 'api.twitter.com', color: '#101828' },
  { key: 'netflix', name: 'Netflix', category: 'VOD & Entertainment', ports: '443', defaultAction: 'DROP', sampleSni: 'occ-0-1234-567.1.nflxso.net', color: '#E50914' },
  { key: 'amazon', name: 'Amazon', category: 'E-Commerce & AWS', ports: '443', defaultAction: 'FORWARD', sampleSni: 's3.us-east-1.amazonaws.com', color: '#FF9900' },
  { key: 'microsoft', name: 'Microsoft', category: 'Enterprise & Cloud', ports: '443', defaultAction: 'FORWARD', sampleSni: 'login.microsoftonline.com', color: '#0078D4' },
  { key: 'apple', name: 'Apple', category: 'Ecosystem & iCloud', ports: '443 / 5223', defaultAction: 'FORWARD', sampleSni: 'gateway.icloud.com', color: '#1D1D1F' },
  { key: 'telegram', name: 'Telegram', category: 'Secure Messaging', ports: '443', defaultAction: 'FORWARD', sampleSni: 'api.telegram.org', color: '#26A5E4' },
  { key: 'tiktok', name: 'TikTok', category: 'Short Video', ports: '443', defaultAction: 'DROP', sampleSni: 'api16-normal-c-useast1a.tiktokv.com', color: '#101828' },
  { key: 'spotify', name: 'Spotify', category: 'Audio Streaming', ports: '443 / 4070', defaultAction: 'LOG_ONLY', sampleSni: 'ap-gew4.spotify.com', color: '#1DB954' },
  { key: 'zoom', name: 'Zoom', category: 'VoIP & Conference', ports: '443 / 8801', defaultAction: 'FORWARD', sampleSni: 'zoom.us', color: '#2D8CFF' },
  { key: 'discord', name: 'Discord', category: 'Voice & Community', ports: '443 / UDP', defaultAction: 'FORWARD', sampleSni: 'gateway.discord.gg', color: '#5865F2' },
  { key: 'github', name: 'GitHub', category: 'Developer Tools', ports: '443 / 22', defaultAction: 'FORWARD', sampleSni: 'github.com', color: '#181717' },
  { key: 'cloudflare', name: 'Cloudflare', category: 'CDN & Security', ports: '443 / 53', defaultAction: 'FORWARD', sampleSni: '1.1.1.1', color: '#F38020' },
];

export const APP_MAP = Object.fromEntries(
  SUPPORTED_APPS.map((app) => [app.name.toLowerCase(), app])
);

export const PROTOCOL_STYLES = {
  TCP: { bg: '#EFF8FF', text: '#175CD3', border: '#B2DDFF' },
  UDP: { bg: '#F4F3FF', text: '#5925DC', border: '#D9D6FE' },
  HTTP: { bg: '#EFF8FF', text: '#026AA2', border: '#B9E6FE' },
  HTTPS: { bg: '#ECFDF3', text: '#027A48', border: '#A6F4C5' },
  TLS: { bg: '#F8F9FC', text: '#363F72', border: '#D5D9EB' },
  DNS: { bg: '#FDF2FA', text: '#C11574', border: '#FCCEEE' },
  QUIC: { bg: '#FFF4ED', text: '#B93815', border: '#FED8BA' },
  ICMP: { bg: '#FFFAEB', text: '#B54708', border: '#FEDF89' },
  ICMPv6: { bg: '#FDF4FF', text: '#A21CAF', border: '#F5D0FE' },
  IPv6: { bg: '#FDF4FF', text: '#A21CAF', border: '#F5D0FE' },
  Unknown: { bg: '#F2F4F7', text: '#344054', border: '#D0D5DD' },
};

export const CHART_COLORS = [
  '#175CD3',
  '#027A48',
  '#F79009',
  '#D92D20',
  '#6172F3',
  '#EE46BC',
  '#0BA5EC',
  '#E04F16',
];

export const NAV_ITEMS = [
  { id: 'home', label: 'Welcome & Overview', icon: 'Home', path: '/' },
  { id: 'overview', label: 'Traffic Overview', icon: 'LayoutDashboard', path: '/overview' },
  { id: 'flows', label: '5-Tuple Flows', icon: 'GitFork', path: '/flows' },
  { id: 'packets', label: 'Packet Inspector', icon: 'Layers', path: '/packets' },
  { id: 'scans', label: 'PCAP Scans', icon: 'UploadCloud', path: '/scans' },
  { id: 'rules', label: 'Firewall Rules', icon: 'ShieldAlert', path: '/rules' },
];
