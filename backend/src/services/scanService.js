import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { analyzePcapBuffer } from '../dpi/dpiEngine.js';
import { ensureStorageDirs } from '../middleware/upload.js';
import { Flow } from '../models/Flow.js';
import { Packet } from '../models/Packet.js';
import { Rule } from '../models/Rule.js';
import { ScanSession } from '../models/ScanSession.js';

function emitScanEvent(io, scanId, event, payload) {
  if (!io) return;
  const data = { scanId: String(scanId), ...payload };
  io.to(`scan:${scanId}`).emit(event, data);
  io.emit(event, data);
}

function resolveSafeFile(baseDir, filename) {
  if (!filename) return null;
  const resolved = path.resolve(baseDir, path.basename(filename));
  const resolvedBase = path.resolve(baseDir);
  if (!resolved.startsWith(`${resolvedBase}${path.sep}`)) {
    return null;
  }
  return resolved;
}

export async function removeScanFilesIfUnused({ inputFile, outputFile, excludeScanId }) {
  if (outputFile) {
    const outPath = resolveSafeFile(env.outputsDir, outputFile);
    if (outPath) await fs.unlink(outPath).catch(() => {});
  }

  if (inputFile) {
    const otherRefs = await ScanSession.countDocuments({
      inputFile,
      ...(excludeScanId ? { _id: { $ne: excludeScanId } } : {}),
    });
    if (otherRefs === 0) {
      const inPath = resolveSafeFile(env.uploadsDir, inputFile);
      if (inPath) await fs.unlink(inPath).catch(() => {});
    }
  }
}

export async function getActiveRuleSnapshot() {
  const rules = await Rule.find({ enabled: true }).sort({ createdAt: 1 }).lean();
  const snapshot = rules.map((rule) => ({
    ruleId: String(rule._id),
    type: rule.type,
    value: rule.value,
    direction: rule.direction,
    action: rule.action,
  }));
  return { rules, snapshot };
}

export async function executeScan(scanId, io, previousScan = null) {
  const scan = await ScanSession.findById(scanId).select('+inputFile +outputFile');
  if (!scan) return null;

  try {
    ensureStorageDirs();
    scan.status = 'processing';
    scan.progress = 1;
    await scan.save();

    emitScanEvent(io, scan._id, 'scan:started', {
      name: scan.name,
      status: scan.status,
      progress: 1,
    });

    const inputPath = resolveSafeFile(env.uploadsDir, scan.inputFile);
    if (!inputPath) {
      throw new Error('Scan capture file path is invalid.');
    }

    const buffer = await fs.readFile(inputPath);
    const { rules, snapshot } = await getActiveRuleSnapshot();

    const result = analyzePcapBuffer(buffer, {
      rules,
      maxStoredPackets: env.maxStoredPackets,
      onProgress: ({ processed, total, percent, droppedPackets }) => {
        emitScanEvent(io, scan._id, 'scan:progress', {
          processed,
          total,
          percent,
          droppedPackets,
        });
      },
    });

    const outputFileName = `${crypto.randomUUID()}.pcap`;
    const outputPath = resolveSafeFile(env.outputsDir, outputFileName);
    await fs.writeFile(outputPath, result.outputPcapBuffer);

    await Flow.deleteMany({ scanId: scan._id });
    await Packet.deleteMany({ scanId: scan._id });

    if (result.flows.length > 0) {
      const flowDocs = result.flows.map((flow) => ({ ...flow, scanId: scan._id }));
      await Flow.insertMany(flowDocs, { ordered: false });
    }

    if (result.packets.length > 0) {
      const packetDocs = result.packets.map((pkt) => ({ ...pkt, scanId: scan._id }));
      // Insert in chunks to stay comfortably under MongoDB document batch limits.
      for (let i = 0; i < packetDocs.length; i += 500) {
        await Packet.insertMany(packetDocs.slice(i, i + 500), { ordered: false });
      }
    }

    const comparison = previousScan
      ? {
          previousDroppedPackets: previousScan.stats?.droppedPackets ?? 0,
          droppedDelta: result.stats.droppedPackets - (previousScan.stats?.droppedPackets ?? 0),
          previousForwardedPackets: previousScan.stats?.forwardedPackets ?? 0,
          forwardedDelta: result.stats.forwardedPackets - (previousScan.stats?.forwardedPackets ?? 0),
        }
      : {
          previousDroppedPackets: null,
          droppedDelta: null,
          previousForwardedPackets: null,
          forwardedDelta: null,
        };

    scan.status = 'completed';
    scan.progress = 100;
    scan.outputFile = outputFileName;
    scan.pcapHeader = result.pcapHeader;
    scan.stats = result.stats;
    scan.protocolBreakdown = result.protocolBreakdown;
    scan.appBreakdown = result.appBreakdown;
    scan.topDomains = result.topDomains;
    scan.topSrcIps = result.topSrcIps;
    scan.topDstIps = result.topDstIps;
    scan.timeline = result.timeline;
    scan.rulesApplied = snapshot;
    scan.packetsTruncated = result.packetsTruncated;
    scan.warnings = result.warnings;
    scan.comparison = comparison;
    scan.completedAt = new Date();
    await scan.save();

    const publicScan = scan.toObject();
    delete publicScan.inputFile;
    delete publicScan.outputFile;

    emitScanEvent(io, scan._id, 'scan:completed', {
      status: 'completed',
      progress: 100,
      stats: result.stats,
      comparison,
    });

    return publicScan;
  } catch (err) {
    scan.status = 'failed';
    scan.errorMessage = err.message || 'Packet analysis failed';
    await scan.save();

    emitScanEvent(io, scan._id, 'scan:failed', {
      status: 'failed',
      error: scan.errorMessage,
    });

    console.error(`[ScanService] Scan ${scan._id} failed:`, err.message);
    return null;
  }
}

export function getOutputPcapPath(outputFile) {
  return resolveSafeFile(env.outputsDir, outputFile);
}

function csvCell(value) {
  const str = value == null ? '' : String(value);
  // Neutralize spreadsheet formula prefixes (=, +, -, @) for safe CSV downloads.
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replaceAll('"', '""')}"`;
  }
  return neutralized;
}

export function flowsToCsv(flows) {
  const headers = [
    'flowKey',
    'srcIp',
    'srcPort',
    'dstIp',
    'dstPort',
    'protocol',
    'app',
    'sni',
    'httpHost',
    'dnsQuery',
    'tlsVersion',
    'state',
    'action',
    'blockReason',
    'totalPackets',
    'totalBytes',
  ];

  const rows = [headers.join(',')];
  for (const flow of flows) {
    rows.push(
      [
        flow.flowKey,
        flow.srcIp,
        flow.srcPort,
        flow.dstIp,
        flow.dstPort,
        flow.protocolName,
        flow.app,
        flow.sni,
        flow.httpHost,
        flow.dnsQuery,
        flow.tlsVersion,
        flow.state,
        flow.action,
        flow.blockReason,
        flow.totalPackets,
        flow.totalBytes,
      ]
        .map(csvCell)
        .join(',')
    );
  }
  return rows.join('\n');
}
