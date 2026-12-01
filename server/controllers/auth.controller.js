import Admin from '../models/Admin.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../middleware/auth.js';
import env from '../config/env.js';

const publicAdmin = (a) => ({ id: a._id, name: a.name, email: a.email, lastLoginAt: a.lastLoginAt });

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+password');
  // Same message for unknown email and wrong password (no user enumeration).
  if (!admin || !(await admin.comparePassword(password))) throw new AppError('Invalid email or password', 401);
  admin.lastLoginAt = new Date();
  await admin.save({ validateModifiedOnly: true });
  res.json({ success: true, token: signToken(admin._id), expiresIn: env.jwtExpiresIn, admin: publicAdmin(admin) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, admin: publicAdmin(req.admin) });
});

// JWTs are stateless: the client discards its token. Endpoint exists for a uniform API and future revocation.
export const logout = asyncHandler(async (_req, res) => {
  res.json({ success: true, message: 'Logged out' });
});

export const changePassword = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(req.body.currentPassword))) throw new AppError('Current password is incorrect', 400);
  admin.password = req.body.newPassword;
  await admin.save();
  res.json({ success: true, token: signToken(admin._id), message: 'Password updated' });
});
