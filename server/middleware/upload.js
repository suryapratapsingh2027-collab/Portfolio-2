import multer from 'multer';
import AppError from '../utils/AppError.js';

// Files are kept in memory, then sniffed by magic bytes before being stored.
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon'];
const DOC_TYPES = ['application/pdf'];

function makeUploader(allowed, maxMb) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMb * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (!allowed.includes(file.mimetype)) return cb(new AppError(`Unsupported file type: ${file.mimetype}`, 400));
      cb(null, true);
    },
  });
}

export const imageUpload = makeUploader(IMAGE_TYPES, 5);
export const resumeUpload = makeUploader(DOC_TYPES, 10);

/** Detect the real type from file contents; returns an extension or null. */
export function sniffType(buf) {
  if (!buf || buf.length < 12) return null;
  const hex = buf.subarray(0, 12).toString('hex');
  if (hex.startsWith('ffd8ff')) return 'jpg';
  if (hex.startsWith('89504e470d0a1a0a')) return 'png';
  if (hex.startsWith('47494638')) return 'gif';
  if (hex.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP') return 'webp';
  if (hex.startsWith('00000100')) return 'ico';
  if (buf.subarray(0, 5).toString() === '%PDF-') return 'pdf';
  return null;
}
