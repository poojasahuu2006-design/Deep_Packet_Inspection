export const INITIAL_DEMO_RULES = [
  {
    _id: 'rule-netflix',
    type: 'APP',
    value: 'Netflix',
    direction: 'ANY',
    action: 'DROP',
    enabled: true,
    description: 'Block unauthorized VOD streaming on corporate edge',
  },
  {
    _id: 'rule-tiktok',
    type: 'DOMAIN',
    value: '*.tiktokv.com',
    direction: 'ANY',
    action: 'DROP',
    enabled: true,
    description: 'Drop TikTok short-video API and CDN subdomains',
  },
  {
    _id: 'rule-flagged-ip',
    type: 'IP',
    value: '192.168.1.50',
    direction: 'SRC',
    action: 'DROP',
    enabled: true,
    description: 'Isolate flagged host 192.168.1.50 generating anomalous bursts',
  },
  {
    _id: 'rule-facebook',
    type: 'APP',
    value: 'Facebook',
    direction: 'ANY',
    action: 'LOG_ONLY',
    enabled: true,
    description: 'Audit outbound Facebook traffic sessions',
  },
  {
    _id: 'rule-instagram',
    type: 'APP',
    value: 'Instagram',
    direction: 'ANY',
    action: 'LOG_ONLY',
    enabled: true,
    description: 'Log Instagram Graph API TLS handshakes',
  },
  {
    _id: 'rule-spotify',
    type: 'APP',
    value: 'Spotify',
    direction: 'ANY',
    action: 'LOG_ONLY',
    enabled: true,
    description: 'Monitor audio streaming bandwidth',
  },
];

const TRAFFIC_BLUEPRINT = [
  { app: 'Google', sni: 'www.google.com', srcIp: '2001:db8:85a3::14', dstIp: '2607:f8b0:4005:805::200e', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 6, tls: 'TLS 1.3', pkts: 1240, bytes: 1480200, sampleMac: 'a4:c3:f0:11:22:01' },
  { app: 'YouTube', sni: 'rr1---sn-4g5ednss.googlevideo.com', srcIp: '192.168.1.22', dstIp: '142.250.185.110', dstPort: 443, proto: 'UDP', l7: 'QUIC', ipVer: 4, tls: 'QUIC/TLS 1.3', pkts: 2380, bytes: 3290400, sampleMac: 'a4:c3:f0:11:22:02' },
  { app: 'Facebook', sni: 'edge-chat.facebook.com', srcIp: '192.168.1.18', dstIp: '157.240.1.35', dstPort: 443, proto: 'TCP', l7: 'TLS', ipVer: 4, tls: 'TLS 1.3', pkts: 612, bytes: 482300, sampleMac: 'a4:c3:f0:11:22:03' },
  { app: 'Instagram', sni: 'graph.instagram.com', srcIp: '192.168.1.25', dstIp: '157.240.1.174', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.3', pkts: 840, bytes: 912500, sampleMac: 'a4:c3:f0:11:22:04' },
  { app: 'WhatsApp', sni: 'g.whatsapp.net', srcIp: '192.168.1.31', dstIp: '157.240.19.53', dstPort: 5222, proto: 'TCP', l7: 'TLS', ipVer: 4, tls: 'TLS 1.3', pkts: 490, bytes: 214600, sampleMac: 'a4:c3:f0:11:22:05' },
  { app: 'Twitter/X', sni: 'api.twitter.com', srcIp: '192.168.1.19', dstIp: '104.244.42.65', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.2', pkts: 520, bytes: 368400, sampleMac: 'a4:c3:f0:11:22:06' },
  { app: 'Netflix', sni: 'occ-0-1234-567.1.nflxso.net', srcIp: '192.168.1.50', dstIp: '23.52.167.61', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.3', pkts: 690, bytes: 1184000, sampleMac: 'de:ad:be:ef:00:50' },
  { app: 'Amazon', sni: 's3.us-east-1.amazonaws.com', srcIp: '192.168.1.11', dstIp: '52.94.236.248', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.3', pkts: 780, bytes: 894100, sampleMac: 'a4:c3:f0:11:22:08' },
  { app: 'Microsoft', sni: 'login.microsoftonline.com', srcIp: '192.168.1.12', dstIp: '13.107.42.14', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.3', pkts: 1090, bytes: 742000, sampleMac: 'a4:c3:f0:11:22:09' },
  { app: 'Apple', sni: 'gateway.icloud.com', srcIp: '192.168.1.27', dstIp: '17.253.144.10', dstPort: 443, proto: 'TCP', l7: 'TLS', ipVer: 4, tls: 'TLS 1.3', pkts: 615, bytes: 518900, sampleMac: 'a4:c3:f0:11:22:10' },
  { app: 'Telegram', sni: 'api.telegram.org', srcIp: '192.168.1.33', dstIp: '149.154.167.220', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.3', pkts: 340, bytes: 196200, sampleMac: 'a4:c3:f0:11:22:11' },
  { app: 'TikTok', sni: 'api16-normal-c-useast1a.tiktokv.com', srcIp: '192.168.1.50', dstIp: '99.86.0.100', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.3', pkts: 518, bytes: 792400, sampleMac: 'de:ad:be:ef:00:50' },
  { app: 'Spotify', sni: 'ap-gew4.spotify.com', srcIp: '192.168.1.28', dstIp: '35.186.224.47', dstPort: 4070, proto: 'TCP', l7: 'TLS', ipVer: 4, tls: 'TLS 1.2', pkts: 430, bytes: 421500, sampleMac: 'a4:c3:f0:11:22:13' },
  { app: 'Zoom', sni: 'zoom.us', srcIp: '192.168.1.15', dstIp: '35.186.224.25', dstPort: 8801, proto: 'UDP', l7: 'QUIC', ipVer: 4, tls: 'TLS 1.3', pkts: 1520, bytes: 1094200, sampleMac: 'a4:c3:f0:11:22:14' },
  { app: 'Discord', sni: 'gateway.discord.gg', srcIp: '192.168.1.36', dstIp: '104.16.85.20', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.3', pkts: 690, bytes: 384000, sampleMac: 'a4:c3:f0:11:22:15' },
  { app: 'GitHub', sni: 'github.com', srcIp: '192.168.1.10', dstIp: '140.82.114.4', dstPort: 443, proto: 'TCP', l7: 'HTTPS', ipVer: 4, tls: 'TLS 1.3', pkts: 940, bytes: 612800, sampleMac: 'a4:c3:f0:11:22:16' },
  { app: 'Cloudflare', sni: 'one.one.one.one', srcIp: '192.168.1.10', dstIp: '1.1.1.1', dstPort: 53, proto: 'UDP', l7: 'DNS', ipVer: 4, tls: null, pkts: 310, bytes: 42100, sampleMac: 'a4:c3:f0:11:22:16', dnsType: 'AAAA' },
  { app: 'HTTP', sni: 'intranet.example.com', srcIp: '192.168.1.21', dstIp: '93.184.216.34', dstPort: 80, proto: 'TCP', l7: 'HTTP', ipVer: 4, tls: null, pkts: 215, bytes: 98400, sampleMac: 'a4:c3:f0:11:22:21', httpMethod: 'GET', httpPath: '/api/v1/health' },
  { app: 'DNS', sni: 'api.github.com', srcIp: '192.168.1.10', dstIp: '8.8.8.8', dstPort: 53, proto: 'UDP', l7: 'DNS', ipVer: 4, tls: null, pkts: 482, bytes: 54200, sampleMac: 'a4:c3:f0:11:22:16', dnsType: 'A' },
  { app: 'ICMP', sni: null, srcIp: '192.168.1.10', dstIp: '8.8.8.8', dstPort: 0, proto: 'ICMP', l7: 'ICMP', ipVer: 4, tls: null, pkts: 190, bytes: 18620, sampleMac: 'a4:c3:f0:11:22:16' },
];

export function evaluateDemoRules(rules, ctx) {
  const active = (rules || []).filter((r) => r.enabled);
  const matched = [];

  for (const rule of active) {
    const val = String(rule.value || '').trim().toLowerCase();
    const dir = rule.direction || 'ANY';

    if (rule.type === 'IP') {
      const ok =
        dir === 'SRC' ? ctx.srcIp === rule.value :
        dir === 'DST' ? ctx.dstIp === rule.value :
        ctx.srcIp === rule.value || ctx.dstIp === rule.value;
      if (ok) matched.push(rule);
    } else if (rule.type === 'PORT') {
      const p = Number.parseInt(val, 10);
      const ok =
        dir === 'SRC' ? ctx.srcPort === p :
        dir === 'DST' ? ctx.dstPort === p :
        ctx.srcPort === p || ctx.dstPort === p;
      if (ok) matched.push(rule);
    } else if (rule.type === 'PROTOCOL') {
      if (String(ctx.protocolName || '').toUpperCase() === val.toUpperCase()) matched.push(rule);
    } else if (rule.type === 'APP') {
      if (String(ctx.app || '').toLowerCase() === val) matched.push(rule);
    } else if (rule.type === 'DOMAIN' && ctx.domain) {
      const domain = ctx.domain.toLowerCase();
      if (val.startsWith('*.')) {
        const bare = val.slice(2);
        if (domain === bare || domain.endsWith(`.${bare}`)) matched.push(rule);
      } else if (domain === val) {
        matched.push(rule);
      }
    }
  }

  if (matched.length === 0) return { action: 'FORWARD', reason: null, ruleId: null };
  const winner = matched.find((r) => r.action === 'DROP') || matched[0];
  return {
    action: winner.action,
    reason: `${winner.type}:${winner.value}${winner.direction && winner.direction !== 'ANY' ? ` (${winner.direction})` : ''}`,
    ruleId: winner._id,
  };
}

function buildHexPayload(label) {
  const text = `GET / HTTP/1.1 ${label || 'TLS-CLIENT-HELLO'} ALPN:h2`;
  const bytes = [];
  // Realistic TLS ClientHello prefix
  const prefix = [0x16, 0x03, 0x01, 0x00, 0xc4, 0x01, 0x00, 0x00, 0xc0, 0x03, 0x03, 0x9f, 0x4b, 0xc2, 0x18, 0x7a];
  bytes.push(...prefix);
  for (let i = 0; i < text.length && bytes.length < 64; i += 1) {
    bytes.push(text.charCodeAt(i));
  }
  while (bytes.length < 48) bytes.push(0x00);

  const hex = bytes.map((b) => b.toString(16).padStart(2, '0')).join(' ');
  const ascii = bytes.map((b) => (b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : '.')).join('');
  return { hex, ascii, totalBytes: bytes.length + 128, truncated: true };
}

export function buildDemoDataset(rules = INITIAL_DEMO_RULES, previousScan = null, name = 'Enterprise Multi-App Capture') {
  const baseTs = Date.now() - 150000;
  const flows = [];
  const packets = [];
  const ruleHits = {};

  let totalPackets = 0;
  let totalBytes = 0;
  let forwardedPackets = 0;
  let droppedPackets = 0;
  let loggedPackets = 0;
  let tcpPackets = 0;
  let udpPackets = 0;
  let icmpPackets = 0;
  let tlsHandshakes = 0;
  let httpRequests = 0;
  let dnsQueries = 0;

  const protoMap = new Map();
  const appMap = new Map();
  const domainMap = new Map();
  const srcIpMap = new Map();
  const dstIpMap = new Map();

  const timeline = Array.from({ length: 12 }, (_, idx) => {
    const mins = Math.floor((idx * 15) / 60);
    const secs = (idx * 15) % 60;
    return {
      timestampMs: baseTs + idx * 12500,
      label: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      packets: 0,
      forwarded: 0,
      dropped: 0,
      bytes: 0,
    };
  });

  const addCount = (map, key, pkts, bytes, blocked) => {
    const prev = map.get(key) || { count: 0, bytes: 0, blocked: 0 };
    prev.count += pkts;
    prev.bytes += bytes;
    if (blocked) prev.blocked += pkts;
    map.set(key, prev);
  };

  let pktIndex = 1;
  TRAFFIC_BLUEPRINT.forEach((entry, idx) => {
    const srcPort = entry.proto === 'ICMP' ? 0 : 49200 + idx * 41;
    const flowKey = `${entry.proto}|${entry.srcIp}:${srcPort}<->${entry.dstIp}:${entry.dstPort}`;
    const decision = evaluateDemoRules(rules, {
      srcIp: entry.srcIp,
      dstIp: entry.dstIp,
      srcPort,
      dstPort: entry.dstPort,
      protocolName: entry.proto,
      app: entry.app,
      domain: entry.sni,
    });

    const isDropped = decision.action === 'DROP';
    const isLogged = decision.action === 'LOG_ONLY';
    if (decision.ruleId) {
      ruleHits[decision.ruleId] = (ruleHits[decision.ruleId] || 0) + entry.pkts;
    }

    const packetsIn = Math.round(entry.pkts * 0.58);
    const packetsOut = entry.pkts - packetsIn;
    const bytesIn = Math.round(entry.bytes * 0.34);
    const bytesOut = entry.bytes - bytesIn;
    const firstSeenMs = baseTs + idx * 6200;
    const lastSeenMs = firstSeenMs + 28000;

    flows.push({
      _id: `flow-${idx + 1}`,
      flowKey,
      srcIp: entry.srcIp,
      dstIp: entry.dstIp,
      srcPort,
      dstPort: entry.dstPort,
      protocolName: entry.proto,
      l7Protocol: entry.l7,
      ipVersion: entry.ipVer,
      state: isDropped ? 'BLOCKED' : entry.proto === 'TCP' ? 'ESTABLISHED' : entry.proto === 'ICMP' ? 'ACTIVE' : 'CLASSIFIED',
      app: entry.app,
      sni: entry.tls ? entry.sni : null,
      httpHost: entry.l7 === 'HTTP' ? entry.sni : null,
      dnsQuery: entry.l7 === 'DNS' ? entry.sni : null,
      tlsVersion: entry.tls,
      alpn: entry.tls ? ['h2', 'http/1.1'] : [],
      packetsIn,
      packetsOut,
      bytesIn,
      bytesOut,
      totalPackets: entry.pkts,
      totalBytes: entry.bytes,
      action: decision.action,
      blockReason: decision.reason,
      firstSeenMs,
      lastSeenMs,
    });

    totalPackets += entry.pkts;
    totalBytes += entry.bytes;
    if (isDropped) droppedPackets += entry.pkts;
    else {
      forwardedPackets += entry.pkts;
      if (isLogged) loggedPackets += entry.pkts;
    }

    if (entry.proto === 'TCP') tcpPackets += entry.pkts;
    else if (entry.proto === 'UDP') udpPackets += entry.pkts;
    else icmpPackets += entry.pkts;

    if (entry.tls) tlsHandshakes += Math.max(1, Math.round(entry.pkts / 45));
    if (entry.l7 === 'HTTP') httpRequests += 24;
    if (entry.l7 === 'DNS') dnsQueries += entry.pkts;

    addCount(protoMap, entry.l7, entry.pkts, entry.bytes, isDropped);
    addCount(appMap, entry.app, entry.pkts, entry.bytes, isDropped);
    addCount(srcIpMap, entry.srcIp, entry.pkts, entry.bytes, isDropped);
    addCount(dstIpMap, entry.dstIp, entry.pkts, entry.bytes, isDropped);

    if (entry.sni) {
      const prev = domainMap.get(entry.sni) || {
        domain: entry.sni,
        app: entry.app,
        port: entry.dstPort,
        count: 0,
        bytes: 0,
        blocked: 0,
        action: decision.action,
      };
      prev.count += entry.pkts;
      prev.bytes += entry.bytes;
      if (isDropped) prev.blocked += entry.pkts;
      domainMap.set(entry.sni, prev);
    }

    // Spread traffic organically across timeline buckets
    const bucketCenter = idx % timeline.length;
    const shareA = Math.round(entry.pkts * 0.52);
    const shareB = entry.pkts - shareA;
    [
      { b: bucketCenter, p: shareA },
      { b: (bucketCenter + 3) % timeline.length, p: shareB },
    ].forEach(({ b, p }) => {
      timeline[b].packets += p;
      timeline[b].bytes += Math.round((entry.bytes * p) / entry.pkts);
      if (isDropped) timeline[b].dropped += p;
      else timeline[b].forwarded += p;
    });

    // Generate 3 detailed inspectable packet frames per flow
    const frameVariants = entry.proto === 'TCP'
      ? [
          { flags: ['SYN'], len: 74, label: 'SYN' },
          { flags: ['SYN', 'ACK'], len: 74, label: 'SYN-ACK', reverse: true },
          { flags: ['PSH', 'ACK'], len: entry.l7 === 'HTTP' ? 412 : 517, label: entry.l7 },
        ]
      : entry.proto === 'ICMP'
      ? [
          { flags: [], len: 98, label: 'Echo Request' },
          { flags: [], len: 98, label: 'Echo Reply', reverse: true },
        ]
      : [
          { flags: [], len: entry.l7 === 'DNS' ? 92 : 1248, label: entry.l7 },
          { flags: [], len: entry.l7 === 'DNS' ? 148 : 880, label: `${entry.l7} Reply`, reverse: true },
        ];

    frameVariants.forEach((fv, fi) => {
      const rev = Boolean(fv.reverse);
      // Stagger frames across rounds so consecutive rows show diverse interleaved apps.
      const tsOffsetMs = fi * 24000 + idx * 950;
      packets.push({
        _id: `pkt-${pktIndex}`,
        index: pktIndex++,
        timestampMs: baseTs + tsOffsetMs,
        offsetMs: tsOffsetMs,
        length: fv.len,
        capturedLength: fv.len,
        flowKey,
        protocolName: entry.proto,
        l7Protocol: entry.l7,
        srcIp: rev ? entry.dstIp : entry.srcIp,
        dstIp: rev ? entry.srcIp : entry.dstIp,
        srcPort: rev ? entry.dstPort : srcPort,
        dstPort: rev ? srcPort : entry.dstPort,
        tcpFlags: fv.flags,
        app: entry.app,
        domain: entry.sni,
        sni: entry.tls && fi === frameVariants.length - 1 ? entry.sni : null,
        httpHost: entry.l7 === 'HTTP' ? entry.sni : null,
        httpMethod: entry.l7 === 'HTTP' ? (fi === 0 ? 'GET' : 'POST') : null,
        httpPath: entry.l7 === 'HTTP' ? entry.httpPath : null,
        dnsQuery: entry.l7 === 'DNS' ? entry.sni : null,
        dnsQtype: entry.l7 === 'DNS' ? entry.dnsType || 'A' : null,
        tlsVersion: entry.tls,
        action: decision.action,
        blockReason: decision.reason,
        layers: {
          ethernet: {
            srcMac: rev ? '00:1c:73:aa:bb:cc' : entry.sampleMac,
            dstMac: rev ? entry.sampleMac : '00:1c:73:aa:bb:cc',
            etherTypeHex: entry.ipVer === 6 ? '0x86dd (IPv6)' : '0x0800 (IPv4)',
          },
          ip: {
            version: entry.ipVer,
            headerLength: entry.ipVer === 6 ? '40 bytes' : '20 bytes',
            totalLength: `${fv.len - 14} bytes`,
            ttl: rev ? 56 : 64,
            identification: `0x${(4120 + pktIndex).toString(16)}`,
            dscp: 'CS0 (0x00)',
            checksum: `0x${(0x4a20 + pktIndex).toString(16)}`,
            srcIp: rev ? entry.dstIp : entry.srcIp,
            dstIp: rev ? entry.srcIp : entry.dstIp,
          },
          transport:
            entry.proto === 'TCP'
              ? {
                  protocol: 'TCP',
                  srcPort: rev ? entry.dstPort : srcPort,
                  dstPort: rev ? srcPort : entry.dstPort,
                  seqNumber: 1004200 + pktIndex * 512,
                  ackNumber: rev ? 1004201 + pktIndex * 512 : 88400 + pktIndex * 128,
                  windowSize: 65535,
                  flags: fv.flags.join(', '),
                }
              : entry.proto === 'UDP'
              ? {
                  protocol: 'UDP',
                  srcPort: rev ? entry.dstPort : srcPort,
                  dstPort: rev ? srcPort : entry.dstPort,
                  length: fv.len - 34,
                  checksum: '0x7c1f (valid)',
                }
              : {
                  protocol: 'ICMP',
                  type: rev ? '0 (Echo Reply)' : '8 (Echo Request)',
                  code: 0,
                  identifier: '0x1a04',
                  sequence: fi + 1,
                },
          application: entry.tls
            ? {
                protocol: entry.l7,
                tlsVersion: entry.tls,
                sni: entry.sni,
                cipherSuite: 'TLS_AES_256_GCM_SHA384 (0x1302)',
                alpn: 'h2, http/1.1',
              }
            : entry.l7 === 'HTTP'
            ? {
                protocol: 'HTTP/1.1',
                method: fi === 0 ? 'GET' : 'POST',
                path: entry.httpPath,
                host: entry.sni,
                userAgent: 'Mozilla/5.0 PacketFolio-Probe/2.4',
              }
            : entry.l7 === 'DNS'
            ? {
                protocol: 'DNS',
                queryName: entry.sni,
                queryType: entry.dnsType || 'A',
                resolver: entry.dstIp,
                answer: entry.dnsType === 'AAAA' ? '2606:4700:4700::1111' : '140.82.114.4',
              }
            : null,
        },
        payloadPreview: buildHexPayload(entry.sni || entry.app),
      });
    });
  });

  // Sort frames chronologically and re-index sequentially like a real packet capture.
  packets.sort((a, b) => a.offsetMs - b.offsetMs);
  packets.forEach((pkt, i) => {
    pkt.index = i + 1;
    pkt._id = `pkt-${i + 1}`;
  });

  const toList = (map) =>
    Array.from(map.entries())
      .map(([k, v]) => ({ name: k, ...v }))
      .sort((a, b) => b.count - a.count);

  const comparison = previousScan
    ? {
        previousDroppedPackets: previousScan.stats.droppedPackets,
        droppedDelta: droppedPackets - previousScan.stats.droppedPackets,
        previousForwardedPackets: previousScan.stats.forwardedPackets,
        forwardedDelta: forwardedPackets - previousScan.stats.forwardedPackets,
      }
    : {
        previousDroppedPackets: null,
        droppedDelta: null,
        previousForwardedPackets: null,
        forwardedDelta: null,
      };

  const scan = {
    _id: `scan-demo-${Date.now()}`,
    name,
    source: previousScan ? 'rerun' : 'sample',
    originalFilename: 'enterprise_edge_capture.pcap',
    fileSizeBytes: totalBytes,
    status: 'completed',
    progress: 100,
    createdAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    comparison,
    stats: {
      totalPackets,
      totalBytes,
      forwardedPackets,
      droppedPackets,
      loggedPackets,
      tcpPackets,
      udpPackets,
      icmpPackets,
      otherPackets: 0,
      uniqueFlows: flows.length,
      blockedFlows: flows.filter((f) => f.action === 'DROP').length,
      tlsHandshakes,
      httpRequests,
      dnsQueries,
      captureDurationMs: 150000,
      processingTimeMs: 98,
      packetsPerSecond: 148200,
    },
    protocolBreakdown: toList(protoMap),
    appBreakdown: toList(appMap),
    topDomains: Array.from(domainMap.values()).sort((a, b) => b.count - a.count),
    topSrcIps: toList(srcIpMap).map((x) => ({ ip: x.name, count: x.count, bytes: x.bytes, blocked: x.blocked })),
    topDstIps: toList(dstIpMap).slice(0, 8).map((x) => ({ ip: x.name, count: x.count, bytes: x.bytes, blocked: x.blocked })),
    timeline,
    rulesApplied: rules.filter((r) => r.enabled).map((r) => ({
      ruleId: r._id,
      type: r.type,
      value: r.value,
      direction: r.direction,
      action: r.action,
    })),
    warnings: [],
  };

  return {
    scan,
    flows: flows.sort((a, b) => b.totalBytes - a.totalBytes),
    packets,
    ruleHits,
  };
}
