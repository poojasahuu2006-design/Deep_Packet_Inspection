import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';
import { validatePcapFile } from '../dpi/pcapCodec.js';
import { generateSamplePcapBuffer } from '../dpi/samplePcapGenerator.js';
import { ApiError } from '../middleware/errorHandler.js';
import { ensureStorageDirs } from '../middleware/upload.js';
import { Flow } from '../models/Flow.js';
import { Packet } from '../models/Packet.js';
import { ScanSession } from '../models/ScanSession.js';
import {
  executeScan,
  flowsToCsv,
  getOutputPcapPath,
  removeScanFilesIfUnused,
} from '../services/scanService.js';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePagination(query, defaultLimit = 50, maxLimit = 200) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}

function sanitizeDownloadName(name) {
  return String(name || 'capture')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64) || 'capture';
}

export async function createUploadScan(req, res) {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a .pcap or .cap file under field name "file".');
  }

  const validation = await validatePcapFile(req.file.path);
  if (!validation.valid) {
    await fs.unlink(req.file.path).catch(() => {});
    throw new ApiError(400, validation.reason);
  }

  const originalName = path.basename(req.file.originalname || 'capture.pcap');
  const displayName = (req.body?.name || '').trim() || originalName;

  const scan = await ScanSession.create({
    name: displayName.slice(0, 160),
    source: 'upload',
    originalFilename: originalName,
    inputFile: req.file.filename,
    fileSizeBytes: req.file.size,
    status: 'queued',
    progress: 0,
  });

  const io = req.app.get('io');
  const runSync = req.query.sync === 'true';

  if (runSync) {
    const completed = await executeScan(scan._id, io);
    return res.status(201).json({ scan: completed });
  }

  // Trigger analysis asynchronously so client immediately receives scanId & streams progress.
  setImmediate(() => {
    executeScan(scan._id, io).catch(() => {});
  });

  return res.status(202).json({
    message: 'PCAP accepted and queued for inspection.',
    scan: {
      _id: scan._id,
      name: scan.name,
      source: scan.source,
      originalFilename: scan.originalFilename,
      fileSizeBytes: scan.fileSizeBytes,
      status: scan.status,
      progress: scan.progress,
      createdAt: scan.createdAt,
    },
  });
}

export async function createSampleScan(req, res) {
  ensureStorageDirs();
  const sampleBuffer = generateSamplePcapBuffer();
  const filename = `${crypto.randomUUID()}.pcap`;
  const filePath = path.join(env.uploadsDir, filename);
  await fs.writeFile(filePath, sampleBuffer);

  const scan = await ScanSession.create({
    name: (req.body?.name || '').trim() || 'Sample Multi-Protocol Capture',
    source: 'sample',
    originalFilename: 'sample_traffic.pcap',
    inputFile: filename,
    fileSizeBytes: sampleBuffer.length,
    status: 'queued',
    progress: 0,
  });

  const io = req.app.get('io');
  const completed = await executeScan(scan._id, io);
  res.status(201).json({ scan: completed });
}

export async function rerunScan(req, res) {
  const previous = await ScanSession.findById(req.params.id).select('+inputFile');
  if (!previous) throw new ApiError(404, 'Scan session not found.');

  const scan = await ScanSession.create({
    name: (req.body?.name || '').trim() || `${previous.name} (Re-run)`,
    source: 'rerun',
    originalFilename: previous.originalFilename,
    inputFile: previous.inputFile,
    fileSizeBytes: previous.fileSizeBytes,
    previousScanId: previous._id,
    status: 'queued',
    progress: 0,
  });

  const io = req.app.get('io');
  const completed = await executeScan(scan._id, io, previous);
  res.status(201).json({ scan: completed });
}

export async function listScans(req, res) {
  const { page, limit, skip } = parsePagination(req.query, 20, 100);
  const filter = {};
  if (req.query.status) filter.status = String(req.query.status).toLowerCase();

  const [scans, total] = await Promise.all([
    ScanSession.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-timeline -topSrcIps -topDstIps -topDomains')
      .lean(),
    ScanSession.countDocuments(filter),
  ]);

  res.json({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    scans,
  });
}

export async function getScanById(req, res) {
  const scan = await ScanSession.findById(req.params.id).lean();
  if (!scan) throw new ApiError(404, 'Scan session not found.');
  res.json({ scan });
}

export async function deleteScan(req, res) {
  const scan = await ScanSession.findById(req.params.id).select('+inputFile +outputFile');
  if (!scan) throw new ApiError(404, 'Scan session not found.');

  await Promise.all([
    Flow.deleteMany({ scanId: scan._id }),
    Packet.deleteMany({ scanId: scan._id }),
    ScanSession.deleteOne({ _id: scan._id }),
  ]);

  await removeScanFilesIfUnused({
    inputFile: scan.inputFile,
    outputFile: scan.outputFile,
    excludeScanId: scan._id,
  });

  res.json({ message: 'Scan session and associated data deleted.', id: scan._id });
}

export async function getScanFlows(req, res) {
  const exists = await ScanSession.exists({ _id: req.params.id });
  if (!exists) throw new ApiError(404, 'Scan session not found.');

  const { page, limit, skip } = parsePagination(req.query, 50, 200);
  const filter = { scanId: req.params.id };

  if (req.query.protocol) filter.protocolName = String(req.query.protocol).toUpperCase();
  if (req.query.action) filter.action = String(req.query.action).toUpperCase();
  if (req.query.app) filter.app = new RegExp(`^${escapeRegex(req.query.app)}$`, 'i');
  if (req.query.state) filter.state = String(req.query.state).toUpperCase();

  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [
      { srcIp: regex },
      { dstIp: regex },
      { sni: regex },
      { httpHost: regex },
      { dnsQuery: regex },
      { app: regex },
    ];
  }

  const sortMap = {
    bytes: { totalBytes: -1 },
    packets: { totalPackets: -1 },
    recent: { lastSeenMs: -1 },
  };
  const sort = sortMap[req.query.sort] || sortMap.bytes;

  const [flows, total] = await Promise.all([
    Flow.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Flow.countDocuments(filter),
  ]);

  res.json({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    flows,
  });
}

export async function getScanPackets(req, res) {
  const exists = await ScanSession.exists({ _id: req.params.id });
  if (!exists) throw new ApiError(404, 'Scan session not found.');

  const { page, limit, skip } = parsePagination(req.query, 50, 200);
  const filter = { scanId: req.params.id };

  if (req.query.protocol) filter.protocolName = String(req.query.protocol).toUpperCase();
  if (req.query.action) filter.action = String(req.query.action).toUpperCase();
  if (req.query.app) filter.app = new RegExp(`^${escapeRegex(req.query.app)}$`, 'i');
  if (req.query.flowKey) filter.flowKey = String(req.query.flowKey);

  if (req.query.port) {
    const port = Number.parseInt(req.query.port, 10);
    if (Number.isInteger(port)) {
      filter.$or = [{ srcPort: port }, { dstPort: port }];
    }
  }

  if (req.query.search) {
    const regex = new RegExp(escapeRegex(req.query.search), 'i');
    const searchClauses = [
      { srcIp: regex },
      { dstIp: regex },
      { sni: regex },
      { httpHost: regex },
      { dnsQuery: regex },
      { domain: regex },
      { app: regex },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchClauses }];
      delete filter.$or;
    } else {
      filter.$or = searchClauses;
    }
  }

  const [packets, total] = await Promise.all([
    Packet.find(filter)
      .sort({ index: 1 })
      .skip(skip)
      .limit(limit)
      .select('-layers -payloadPreview')
      .lean(),
    Packet.countDocuments(filter),
  ]);

  res.json({
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    packets,
  });
}

export async function getPacketDetail(req, res) {
  const index = Number.parseInt(req.params.packetIndex, 10);
  if (!Number.isInteger(index) || index < 1) {
    throw new ApiError(400, 'Packet index must be a positive integer.');
  }

  const packet = await Packet.findOne({ scanId: req.params.id, index }).lean();
  if (!packet) throw new ApiError(404, 'Packet not found in this scan session.');

  res.json({ packet });
}

export async function exportScan(req, res) {
  const format = String(req.query.format || 'json').toLowerCase();
  const scan = await ScanSession.findById(req.params.id).lean();
  if (!scan) throw new ApiError(404, 'Scan session not found.');

  const flows = await Flow.find({ scanId: scan._id }).sort({ totalBytes: -1 }).lean();
  const safeBase = sanitizeDownloadName(scan.name);

  if (format === 'csv') {
    const csv = flowsToCsv(flows);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeBase}-flows.csv"`);
    return res.send(csv);
  }

  if (format === 'json') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeBase}-report.json"`);
    return res.json({ scan, flows });
  }

  throw new ApiError(400, 'Unsupported export format. Use "json" or "csv".');
}

export async function downloadFilteredPcap(req, res) {
  const scan = await ScanSession.findById(req.params.id).select('+outputFile name status').lean();
  if (!scan) throw new ApiError(404, 'Scan session not found.');
  if (scan.status !== 'completed' || !scan.outputFile) {
    throw new ApiError(409, 'Filtered PCAP is only available for completed scans.');
  }

  const filePath = getOutputPcapPath(scan.outputFile);
  if (!filePath) {
    throw new ApiError(404, 'Filtered PCAP file is missing.');
  }

  try {
    await fs.access(filePath);
  } catch {
    throw new ApiError(404, 'Filtered PCAP file is no longer available on disk.');
  }

  const safeBase = sanitizeDownloadName(scan.name);
  return res.download(filePath, `${safeBase}-filtered.pcap`);
}
