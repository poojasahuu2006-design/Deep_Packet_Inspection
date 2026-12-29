import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from './errorHandler.js';

const ALLOWED_EXTENSIONS = new Set(['.pcap', '.cap']);

export function ensureStorageDirs() {
  fs.mkdirSync(env.uploadsDir, { recursive: true });
  fs.mkdirSync(env.outputsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureStorageDirs();
    cb(null, env.uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.pcap';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return cb(new ApiError(400, 'Only .pcap and .cap capture files are supported.'));
  }
  return cb(null, true);
};

export const uploadPcap = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxUploadBytes,
    files: 1,
  },
});
