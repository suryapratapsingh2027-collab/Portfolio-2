import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Admin from '../models/Admin.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return null;
}

async function resolveAdmin(token) {
  const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  const admin = await Admin.findById(payload.sub);
  if (!admin) throw new AppError('Admin account no longer exists', 401);
  if (admin.changedPasswordAfter(payload.iat)) throw new AppError('Password changed. Please log in again.', 401);
  return admin;
}

/** Requires a valid admin JWT. */
export const protect = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw new AppError('Authentication required', 401);
  try {
    req.admin = await resolveAdmin(token);
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid token', 401);
  }
  next();
});

/** Attaches req.admin when a valid token is present; never rejects. Used by public GETs that admins can widen with ?all=true. */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = readToken(req);
  if (token) {
    try {
      req.admin = await resolveAdmin(token);
    } catch {
      /* treat as anonymous */
    }
  }
  next();
});

export function signToken(adminId) {
  return jwt.sign({ sub: String(adminId), role: 'admin' }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    algorithm: 'HS256',
  });
}
