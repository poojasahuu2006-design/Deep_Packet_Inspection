import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..', '..');

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseOrigins = (value) => {
  if (!value) return ['http://localhost:5173'];
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const storageDir = process.env.STORAGE_DIR
  ? path.resolve(backendRoot, process.env.STORAGE_DIR)
  : path.join(backendRoot, 'storage');

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: parsePositiveInt(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/deep_packet_inspection',
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGIN),
  maxUploadBytes: parsePositiveInt(process.env.MAX_UPLOAD_MB, 50) * 1024 * 1024,
  maxUploadMb: parsePositiveInt(process.env.MAX_UPLOAD_MB, 50),
  maxStoredPackets: parsePositiveInt(process.env.MAX_STORED_PACKETS, 2000),
  storageDir,
  uploadsDir: path.join(storageDir, 'uploads'),
  outputsDir: path.join(storageDir, 'outputs'),
});
