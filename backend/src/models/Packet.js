import mongoose from 'mongoose';
import { PACKET_ACTION } from '../dpi/constants.js';

const packetSchema = new mongoose.Schema(
  {
    scanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ScanSession',
      required: true,
      index: true,
    },
    index: { type: Number, required: true },
    timestampMs: { type: Number, required: true },
    length: { type: Number, default: 0 },
    capturedLength: { type: Number, default: 0 },
    flowKey: { type: String, default: null },
    protocolName: { type: String, default: 'OTHER' },
    srcIp: { type: String, default: null },
    dstIp: { type: String, default: null },
    srcPort: { type: Number, default: null },
    dstPort: { type: Number, default: null },
    tcpFlags: { type: [String], default: [] },
    app: { type: String, default: 'Unknown' },
    domain: { type: String, default: null },
    sni: { type: String, default: null },
    httpHost: { type: String, default: null },
    httpMethod: { type: String, default: null },
    httpPath: { type: String, default: null },
    dnsQuery: { type: String, default: null },
    dnsQtype: { type: String, default: null },
    tlsVersion: { type: String, default: null },
    action: {
      type: String,
      enum: Object.values(PACKET_ACTION),
      default: PACKET_ACTION.FORWARD,
    },
    blockReason: { type: String, default: null },
    layers: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    payloadPreview: {
      hex: { type: String, default: '' },
      ascii: { type: String, default: '' },
      totalBytes: { type: Number, default: 0 },
      truncated: { type: Boolean, default: false },
    },
  },
  {
    versionKey: false,
  }
);

packetSchema.index({ scanId: 1, index: 1 });
packetSchema.index({ scanId: 1, protocolName: 1, action: 1 });
packetSchema.index({ scanId: 1, app: 1 });

export const Packet = mongoose.model('Packet', packetSchema);
