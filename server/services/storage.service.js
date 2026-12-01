import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import env from '../config/env.js';
import AppError from '../utils/AppError.js';
import { sniffType } from '../middleware/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, '..', 'uploads');

if (env.useCloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

/**
 * Stores an uploaded file (multer memory file) and returns its public URL.
 * Uses Cloudinary when configured, otherwise the local /uploads folder.
 */
export async function storeFile(file, { kind = 'image' } = {}) {
  if (!file) throw new AppError('No file uploaded', 400);
  const ext = sniffType(file.buffer);
  const okImage = ['jpg', 'png', 'gif', 'webp', 'ico'];
  if (kind === 'image' && !okImage.includes(ext)) throw new AppError('File content is not a valid image', 400);
  if (kind === 'pdf' && ext !== 'pdf') throw new AppError('File content is not a valid PDF', 400);

  if (env.useCloudinary) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: env.cloudinary.folder,
          resource_type: kind === 'pdf' ? 'raw' : 'image',
          ...(kind === 'pdf' ? { public_id: `resume-${Date.now()}.pdf` } : {}),
        },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });
    return result.secure_url;
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const base = kind === 'pdf' ? 'resume' : 'img';
  const name = `${base}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return `/uploads/${name}`;
}
