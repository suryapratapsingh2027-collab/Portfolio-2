import asyncHandler from '../utils/asyncHandler.js';
import { storeFile } from '../services/storage.service.js';

export const uploadImage = asyncHandler(async (req, res) => {
  const url = await storeFile(req.file, { kind: 'image' });
  res.status(201).json({ success: true, url });
});

export const uploadResume = asyncHandler(async (req, res) => {
  const url = await storeFile(req.file, { kind: 'pdf' });
  res.status(201).json({ success: true, url });
});
