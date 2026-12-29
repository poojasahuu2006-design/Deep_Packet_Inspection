import mongoose from 'mongoose';
import { CONNECTION_STATE, PACKET_ACTION } from '../dpi/constants.js';

const flowSchema = new mongoose.Schema(
  {
    scanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScanSession',
      required: true,
      index: true,
    },
    flowKey: { type: String, required: true },
    srcIp: { type: String, required: true },
    dstIp: { type: String, required: true },
    srcPort: { type: Number, default: 0 },
    dstPort: { type: Number, default: 0 },
    protocol: { type: Number, default: null },
    protocolName: { type: String, default: 'OTHER' },
    state: {
      type: String,
      enum: Object.values(CONNECTION_STATE),
      default: CONNECTION_STATE.NEW,
    },
    app: { type: String, default: 'Unknown', index: true },
    sni: { type: String, default: null },
    httpHost: { type: String, default: null },
    dnsQuery: { type: String, default: null },
    tlsVersion: { type: String, default: null },
    alpn: { type: [String], default: [] },
    packetsIn: { type: Number, default: 0 },
    packetsOut: { type: Number, default: 0 },
    bytesIn: { type: Number, default: 0 },
    bytesOut: { type: Number, default: 0 },
    totalPackets: { type: Number, default: 0 },
    totalBytes: { type: Number, default: 0 },
    action: {
      type: String,
      enum: Object.values(PACKET_ACTION),
      default: PACKET_ACTION.FORWARD,
      index: true,
    },
    blockReason: { type: String, default: null },
    synSeen: { type: Boolean, default: false },
    synAckSeen: { type: Boolean, default: false },
    finSeen: { type: Boolean, default: false },
    rstSeen: { type: Boolean, default: false },
    firstSeenMs: { type: Number, default: 0 },
    lastSeenMs: { type: Number, default: 0 },
  },
  {
    versionKey: false,
  }
);

flowSchema.index({ scanId: 1, totalBytes: -1 });
flowSchema.index({ scanId: 1, protocolName: 1, action: 1 });
flowSchema.index({ scanId: 1, sni: 1 });

export const Flow = mongoose.model('Flow', flowSchema);
