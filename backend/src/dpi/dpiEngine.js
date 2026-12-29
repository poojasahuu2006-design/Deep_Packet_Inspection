import { performance } from 'node:perf_hooks';
import { classifyFromContext } from './appClassifier.js';
import { ConnectionTracker } from './connectionTracker.js';
import { APP_TYPE, IP_PROTOCOL, PACKET_ACTION } from './constants.js';
import { inspectPayload } from './extractors.js';
import { formatHexPreview, parsePacket } from './packetParser.js';
import { PcapWriter, readPcapPackets } from './pcapCodec.js';
import { RuleEngine } from './ruleEngine.js';

function incrementMap(map, key, bytes = 0, blocked = false) {
  const existing = map.get(key) || { count: 0, bytes: 0, blocked: 0 };
  existing.count += 1;
  existing.bytes += bytes;
  if (blocked) existing.blocked += 1;
  map.set(key, existing);
}

function buildTimeline(packetsForTimeline, maxBuckets = 30) {
  if (packetsForTimeline.length === 0) return [];

  let minTs = Infinity;
  let maxTs = -Infinity;
  for (const item of packetsForTimeline) {
    if (item.ts < minTs) minTs = item.ts;
    if (item.ts > maxTs) maxTs = item.ts;
  }

  const span = Math.max(maxTs - minTs, 1);
  const bucketCount = Math.min(maxBuckets, Math.max(1, packetsForTimeline.length));
  const bucketSize = span / bucketCount;

  const buckets = Array.from({ length: bucketCount }, (_, i) => {
    const startMs = Math.round(minTs + i * bucketSize);
    return {
      timestampMs: startMs,
      label: new Date(startMs).toISOString().slice(11, 19),
      packets: 0,
      bytes: 0,
      dropped: 0,
    };
  });

  for (const item of packetsForTimeline) {
    const rawIdx = Math.floor((item.ts - minTs) / bucketSize);
    const idx = Math.min(bucketCount - 1, Math.max(0, rawIdx));
    buckets[idx].packets += 1;
    buckets[idx].bytes += item.bytes;
    if (item.dropped) buckets[idx].dropped += 1;
  }

  return buckets;
}

export function analyzePcapBuffer(buffer, options = {}) {
  const startTime = performance.now();
  const {
    rules = [],
    maxStoredPackets = 2000,
    hexPreviewBytes = 64,
    onProgress = null,
  } = options;

  const { globalHeader, packets: rawPackets, warnings } = readPcapPackets(buffer);
  const ruleEngine = new RuleEngine(rules);
  const tracker = new ConnectionTracker();
  const pcapWriter = new PcapWriter(globalHeader.linkType, globalHeader.snaplen);

  const protocolCounts = new Map();
  const appCounts = new Map();
  const domainCounts = new Map();
  const srcIpCounts = new Map();
  const dstIpCounts = new Map();
  const timelineSamples = [];
  const storedPackets = [];

  let totalBytes = 0;
  let forwardedPackets = 0;
  let droppedPackets = 0;
  let loggedPackets = 0;
  let tcpPackets = 0;
  let udpPackets = 0;
  let icmpPackets = 0;
  let otherPackets = 0;
  let tlsHandshakes = 0;
  let httpRequests = 0;
  let dnsQueries = 0;

  const total = rawPackets.length;
  const progressInterval = Math.max(1, Math.min(250, Math.ceil(total / 20)));

  for (let i = 0; i < total; i += 1) {
    const raw = rawPackets[i];
    const parsed = parsePacket(raw, globalHeader.linkType);
    const inspection = inspectPayload(parsed);
    const { flow } = tracker.getOrCreate(parsed);

    if (inspection.tls) tlsHandshakes += 1;
    if (inspection.http) httpRequests += 1;
    if (inspection.dns) dnsQueries += 1;

    const app = classifyFromContext({
      sni: inspection.sni || flow?.sni,
      httpHost: inspection.http?.host || flow?.httpHost,
      dnsQuery: inspection.dns?.domain || flow?.dnsQuery,
      protocol: parsed.protocol,
      srcPort: parsed.srcPort,
      dstPort: parsed.dstPort,
    });

    tracker.applyInspection(flow, inspection, app);

    const effectiveDomain = inspection.domain || flow?.sni || flow?.httpHost || flow?.dnsQuery || null;
    const effectiveApp = flow?.app && flow.app !== APP_TYPE.UNKNOWN ? flow.app : app;

    // Evaluate policy rules; propagate DROP decision across an already-blocked flow.
    let decision = ruleEngine.evaluate({
      srcIp: parsed.srcIp,
      dstIp: parsed.dstIp,
      srcPort: parsed.srcPort,
      dstPort: parsed.dstPort,
      protocol: parsed.protocol,
      protocolName: parsed.protocolName,
      app: effectiveApp,
      domain: effectiveDomain,
    });

    if (decision.action === PACKET_ACTION.FORWARD && flow?.action === PACKET_ACTION.DROP) {
      decision = {
        action: PACKET_ACTION.DROP,
        ruleId: null,
        type: 'FLOW',
        value: flow.flowKey,
        direction: 'ANY',
        reason: flow.blockReason || 'Blocked flow',
      };
    }

    tracker.applyDecision(flow, decision);

    totalBytes += parsed.length;
    if (parsed.protocol === IP_PROTOCOL.TCP) tcpPackets += 1;
    else if (parsed.protocol === IP_PROTOCOL.UDP) udpPackets += 1;
    else if (parsed.protocol === IP_PROTOCOL.ICMP || parsed.protocol === IP_PROTOCOL.ICMPV6) icmpPackets += 1;
    else otherPackets += 1;

    const isDropped = decision.action === PACKET_ACTION.DROP;
    if (isDropped) {
      droppedPackets += 1;
    } else if (decision.action === PACKET_ACTION.LOG_ONLY) {
      loggedPackets += 1;
      forwardedPackets += 1;
      pcapWriter.addPacket(raw.tsSec, raw.tsUsec, raw.rawData, raw.origLen);
    } else {
      forwardedPackets += 1;
      pcapWriter.addPacket(raw.tsSec, raw.tsUsec, raw.rawData, raw.origLen);
    }

    incrementMap(protocolCounts, parsed.protocolName || 'OTHER', parsed.length, isDropped);
    incrementMap(appCounts, effectiveApp || APP_TYPE.UNKNOWN, parsed.length, isDropped);

    if (effectiveDomain) {
      const entry = domainCounts.get(effectiveDomain) || {
        domain: effectiveDomain,
        app: effectiveApp,
        count: 0,
        bytes: 0,
        blocked: 0,
      };
      entry.count += 1;
      entry.bytes += parsed.length;
      if (isDropped) entry.blocked += 1;
      domainCounts.set(effectiveDomain, entry);
    }

    if (parsed.srcIp) incrementMap(srcIpCounts, parsed.srcIp, parsed.length, isDropped);
    if (parsed.dstIp) incrementMap(dstIpCounts, parsed.dstIp, parsed.length, isDropped);

    timelineSamples.push({ ts: parsed.timestampMs, bytes: parsed.length, dropped: isDropped });

    if (storedPackets.length < maxStoredPackets) {
      storedPackets.push({
        index: parsed.index,
        timestampMs: parsed.timestampMs,
        length: parsed.length,
        capturedLength: parsed.capturedLength,
        flowKey: flow?.flowKey || null,
        protocolName: parsed.protocolName,
        srcIp: parsed.srcIp,
        dstIp: parsed.dstIp,
        srcPort: parsed.srcPort,
        dstPort: parsed.dstPort,
        tcpFlags: parsed.tcpFlagsList,
        app: effectiveApp,
        domain: effectiveDomain,
        sni: inspection.sni,
        httpHost: inspection.http?.host || null,
        httpMethod: inspection.http?.method || null,
        httpPath: inspection.http?.path || null,
        dnsQuery: inspection.dns?.domain || null,
        dnsQtype: inspection.dns?.qtype || null,
        tlsVersion: inspection.tls?.tlsVersion || null,
        action: decision.action,
        blockReason: decision.reason,
        layers: {
          ethernet: parsed.ethernet,
          ip: parsed.ip,
          transport: parsed.transport,
          tls: inspection.tls,
          http: inspection.http,
          dns: inspection.dns,
        },
        payloadPreview: formatHexPreview(parsed.payload, hexPreviewBytes),
      });
    }

    if (typeof onProgress === 'function' && ((i + 1) % progressInterval === 0 || i + 1 === total)) {
      onProgress({
        processed: i + 1,
        total,
        percent: total > 0 ? Math.round(((i + 1) / total) * 100) : 100,
        droppedPackets,
      });
    }
  }

  const processingTimeMs = Math.max(1, Math.round(performance.now() - startTime));
  const flows = tracker.getAllFlows().sort((a, b) => b.totalBytes - a.totalBytes);
  const blockedFlows = flows.filter((flow) => flow.action === PACKET_ACTION.DROP).length;

  const firstTs = timelineSamples.length ? timelineSamples[0].ts : 0;
  const lastTs = timelineSamples.length ? timelineSamples[timelineSamples.length - 1].ts : 0;

  const toSortedBreakdown = (map, limit = 20) =>
    Array.from(map.entries())
      .map(([name, info]) => ({ name, count: info.count, bytes: info.bytes, blocked: info.blocked }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);

  return {
    pcapHeader: globalHeader,
    stats: {
      totalPackets: total,
      totalBytes,
      forwardedPackets,
      droppedPackets,
      loggedPackets,
      tcpPackets,
      udpPackets,
      icmpPackets,
      otherPackets,
      uniqueFlows: flows.length,
      blockedFlows,
      tlsHandshakes,
      httpRequests,
      dnsQueries,
      captureDurationMs: Math.max(0, lastTs - firstTs),
      processingTimeMs,
      packetsPerSecond: Math.round((total / processingTimeMs) * 1000),
    },
    protocolBreakdown: toSortedBreakdown(protocolCounts, 12),
    appBreakdown: toSortedBreakdown(appCounts, 25),
    topDomains: Array.from(domainCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 25),
    topSrcIps: toSortedBreakdown(srcIpCounts, 10).map((item) => ({ ip: item.name, count: item.count, bytes: item.bytes, blocked: item.blocked })),
    topDstIps: toSortedBreakdown(dstIpCounts, 10).map((item) => ({ ip: item.name, count: item.count, bytes: item.bytes, blocked: item.blocked })),
    timeline: buildTimeline(timelineSamples, 30),
    flows,
    packets: storedPackets,
    packetsTruncated: total > storedPackets.length,
    outputPcapBuffer: pcapWriter.toBuffer(),
    warnings,
  };
}
