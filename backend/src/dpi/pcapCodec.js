import fs from 'node:fs/promises';
import { LINK_TYPE, PCAP_MAGIC } from './constants.js';

export const GLOBAL_HEADER_SIZE = 24;
export const PACKET_HEADER_SIZE = 16;
export const MAX_PACKET_SIZE = 65535;

const MAGIC_METADATA = new Map([
  [PCAP_MAGIC.MICRO_BE, { littleEndian: false, nanosecond: false }],
  [PCAP_MAGIC.MICRO_LE, { littleEndian: true, nanosecond: false }],
  [PCAP_MAGIC.NANO_BE, { littleEndian: false, nanosecond: true }],
  [PCAP_MAGIC.NANO_LE, { littleEndian: true, nanosecond: true }],
]);

export function validatePcapHeader(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < GLOBAL_HEADER_SIZE) {
    return { valid: false, reason: 'File is smaller than the 24-byte PCAP global header.' };
  }

  // Read magic as big-endian unsigned 32-bit integer to match magic constants unambiguously.
  const magic = buffer.readUInt32BE(0);
  const meta = MAGIC_METADATA.get(magic);
  if (!meta) {
    return {
      valid: false,
      reason: `Unsupported or invalid PCAP magic number: 0x${magic.toString(16).padStart(8, '0')}.`,
    };
  }

  const readU16 = (offset) => (meta.littleEndian ? buffer.readUInt16LE(offset) : buffer.readUInt16BE(offset));
  const readU32 = (offset) => (meta.littleEndian ? buffer.readUInt32LE(offset) : buffer.readUInt32BE(offset));
  const readI32 = (offset) => (meta.littleEndian ? buffer.readInt32LE(offset) : buffer.readInt32BE(offset));

  const versionMajor = readU16(4);
  const versionMinor = readU16(6);
  const thisZone = readI32(8);
  const sigFigs = readU32(12);
  const snaplen = readU32(16);
  const network = readU32(20);

  if (snaplen === 0) {
    return { valid: false, reason: 'Invalid PCAP global header: snaplen cannot be 0.' };
  }

  return {
    valid: true,
    header: {
      magicNumber: `0x${magic.toString(16).padStart(8, '0')}`,
      littleEndian: meta.littleEndian,
      nanosecond: meta.nanosecond,
      version: `${versionMajor}.${versionMinor}`,
      versionMajor,
      versionMinor,
      thisZone,
      sigFigs,
      snaplen,
      linkType: network,
    },
  };
}

export async function validatePcapFile(filePath) {
  const handle = await fs.open(filePath, 'r');
  try {
    const headerBuf = Buffer.alloc(GLOBAL_HEADER_SIZE);
    const { bytesRead } = await handle.read(headerBuf, 0, GLOBAL_HEADER_SIZE, 0);
    if (bytesRead < GLOBAL_HEADER_SIZE) {
      return { valid: false, reason: 'File is smaller than the 24-byte PCAP global header.' };
    }
    return validatePcapHeader(headerBuf);
  } finally {
    await handle.close();
  }
}

export function readPcapPackets(buffer) {
  const validation = validatePcapHeader(buffer);
  if (!validation.valid) {
    throw new Error(validation.reason);
  }

  const { header } = validation;
  const readU32 = (offset) =>
    header.littleEndian ? buffer.readUInt32LE(offset) : buffer.readUInt32BE(offset);

  const packets = [];
  const warnings = [];
  let offset = GLOBAL_HEADER_SIZE;
  let index = 0;

  while (offset + PACKET_HEADER_SIZE <= buffer.length) {
    const tsSec = readU32(offset);
    const tsSub = readU32(offset + 4);
    const inclLen = readU32(offset + 8);
    const origLen = readU32(offset + 12);
    offset += PACKET_HEADER_SIZE;

    if (inclLen > MAX_PACKET_SIZE) {
      warnings.push(`Stopped at packet #${index + 1}: incl_len (${inclLen}) exceeds max packet size ${MAX_PACKET_SIZE}.`);
      break;
    }

    if (offset + inclLen > buffer.length) {
      warnings.push(`Stopped at packet #${index + 1}: truncated packet payload (expected ${inclLen} bytes).`);
      break;
    }

    const tsUsec = header.nanosecond ? Math.floor(tsSub / 1000) : tsSub;
    const rawData = buffer.subarray(offset, offset + inclLen);
    offset += inclLen;

    packets.push({
      index: ++index,
      tsSec,
      tsUsec,
      tsSub,
      timestampMs: tsSec * 1000 + Math.floor(tsUsec / 1000),
      inclLen,
      origLen,
      rawData,
    });
  }

  if (offset < buffer.length && warnings.length === 0) {
    warnings.push(`Ignored ${buffer.length - offset} trailing bytes at end of PCAP file.`);
  }

  return { globalHeader: header, packets, warnings };
}

export class PcapWriter {
  constructor(linkType = LINK_TYPE.ETHERNET, snaplen = MAX_PACKET_SIZE) {
    this.linkType = linkType;
    this.snaplen = snaplen;
    this.chunks = [this.#buildGlobalHeader()];
  }

  #buildGlobalHeader() {
    const buf = Buffer.alloc(GLOBAL_HEADER_SIZE);
    buf.writeUInt32LE(0xa1b2c3d4, 0);
    buf.writeUInt16LE(2, 4);
    buf.writeUInt16LE(4, 6);
    buf.writeInt32LE(0, 8);
    buf.writeUInt32LE(0, 12);
    buf.writeUInt32LE(this.snaplen, 16);
    buf.writeUInt32LE(this.linkType, 20);
    return buf;
  }

  addPacket(tsSec, tsUsec, rawData, origLen = rawData.length) {
    const header = Buffer.alloc(PACKET_HEADER_SIZE);
    header.writeUInt32LE(tsSec >>> 0, 0);
    header.writeUInt32LE(tsUsec >>> 0, 4);
    header.writeUInt32LE(rawData.length >>> 0, 8);
    header.writeUInt32LE(origLen >>> 0, 12);
    this.chunks.push(header, rawData);
  }

  toBuffer() {
    return Buffer.concat(this.chunks);
  }
}
