import mongoose from 'mongoose';

const breakdownItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    count: { type: Number, required: true, default: 0 },
    bytes: { type: Number, required: true, default: 0 },
    blocked: { type: Number, required: true, default: 0 },
  },
  { _id: false }
);

const topDomainSchema = new mongoose.Schema(
  {
    domain: { type: String, required: true },
    app: { type: String, default: 'Unknown' },
    count: { type: Number, default: 0 },
    bytes: { type: Number, default: 0 },
    blocked: { type: Number, default: 0 },
  },
  { _id: false }
);

const topIpSchema = new mongoose.Schema(
  {
    ip: { type: String, required: true },
    count: { type: Number, default: 0 },
    bytes: { type: Number, default: 0 },
    blocked: { type: Number, default: 0 },
  },
  { _id: false }
);

const timelineBucketSchema = new mongoose.Schema(
  {
    timestampMs: { type: Number, required: true },
    label: { type: String, required: true },
    packets: { type: Number, default: 0 },
    bytes: { type: Number, default: 0 },
    dropped: { type: Number, default: 0 },
  },
  { _id: false }
);

const ruleSnapshotSchema = new mongoose.Schema(
  {
    ruleId: { type: String, default: null },
    type: { type: String, required: true },
    value: { type: String, required: true },
    direction: { type: String, default: 'ANY' },
    action: { type: String, default: 'DROP' },
  },
  { _id: false }
);

const scanSessionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    source: {
      type: String,
      enum: ['upload', 'sample', 'rerun'],
      default: 'upload',
    },
    originalFilename: {
      type: String,
      required: true,
    },
    inputFile: {
      type: String,
      required: true,
      select: false,
    },
    outputFile: {
      type: String,
      default: null,
      select: false,
    },
    fileSizeBytes: {
      type: Number,
      default: 0,
    },
    previousScanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScanSession',
      default: null,
    },
    comparison: {
      previousDroppedPackets: { type: Number, default: null },
      droppedDelta: { type: Number, default: null },
      previousForwardedPackets: { type: Number, default: null },
      forwardedDelta: { type: Number, default: null },
    },
    status: {
      type: String,
      enum: ['queued', 'processing', 'completed', 'failed'],
      default: 'queued',
      index: true,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    pcapHeader: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    stats: {
      totalPackets: { type: Number, default: 0 },
      totalBytes: { type: Number, default: 0 },
      forwardedPackets: { type: Number, default: 0 },
      droppedPackets: { type: Number, default: 0 },
      loggedPackets: { type: Number, default: 0 },
      tcpPackets: { type: Number, default: 0 },
      udpPackets: { type: Number, default: 0 },
      icmpPackets: { type: Number, default: 0 },
      otherPackets: { type: Number, default: 0 },
      uniqueFlows: { type: Number, default: 0 },
      blockedFlows: { type: Number, default: 0 },
      tlsHandshakes: { type: Number, default: 0 },
      httpRequests: { type: Number, default: 0 },
      dnsQueries: { type: Number, default: 0 },
      captureDurationMs: { type: Number, default: 0 },
      processingTimeMs: { type: Number, default: 0 },
      packetsPerSecond: { type: Number, default: 0 },
    },
    protocolBreakdown: { type: [breakdownItemSchema], default: [] },
    appBreakdown: { type: [breakdownItemSchema], default: [] },
    topDomains: { type: [topDomainSchema], default: [] },
    topSrcIps: { type: [topIpSchema], default: [] },
    topDstIps: { type: [topIpSchema], default: [] },
    timeline: { type: [timelineBucketSchema], default: [] },
    rulesApplied: { type: [ruleSnapshotSchema], default: [] },
    packetsTruncated: { type: Boolean, default: false },
    warnings: { type: [String], default: [] },
    completedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

scanSessionSchema.index({ createdAt: -1 });

export const ScanSession = mongoose.model('ScanSession', scanSessionSchema);
