import ContactMessage from '../models/ContactMessage.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { notifyNewMessage } from '../services/mail.service.js';
import { getProfileDoc } from '../services/singleton.service.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const MIN_FILL_MS = 2500; // humans don't submit a form 2.5s after it rendered

export const submitMessage = asyncHandler(async (req, res) => {
  const { name, email, subject = '', message, website, startedAt } = req.body;

  // Spam traps: hidden honeypot field + implausibly fast submission. Pretend success so bots learn nothing.
  const tooFast = Number(startedAt) && Date.now() - Number(startedAt) < MIN_FILL_MS;
  if ((website && String(website).trim()) || tooFast) {
    return res.status(201).json({ success: true, message: 'Thanks! Your message has been sent.' });
  }
  // Crude link-spam filter
  if ((String(message).match(/https?:\/\//gi) || []).length > 3) throw new AppError('Message contains too many links', 400);

  const doc = await ContactMessage.create({
    name,
    email,
    subject,
    message,
    ip: req.ip,
    userAgent: String(req.get('user-agent') || '').slice(0, 300),
  });

  const profile = await getProfileDoc();
  notifyNewMessage(doc, profile.email); // fire-and-forget

  res.status(201).json({ success: true, message: 'Thanks! Your message has been sent.' });
});

export const listMessages = asyncHandler(async (req, res) => {
  const { q = '', status = 'all' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

  const filter = {};
  if (status === 'read') filter.read = true;
  if (status === 'unread') filter.read = false;
  const term = String(q).trim().slice(0, 100);
  if (term) {
    const rx = new RegExp(escapeRegex(term), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { subject: rx }, { message: rx }];
  }

  const [items, total, unread] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    ContactMessage.countDocuments(filter),
    ContactMessage.countDocuments({ read: false }),
  ]);
  res.json({ success: true, data: items, total, unread, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

export const getMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findById(req.params.id).lean();
  if (!msg) throw new AppError('Message not found', 404);
  res.json({ success: true, data: msg });
});

export const updateMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndUpdate(req.params.id, { $set: { read: req.body.read } }, { new: true });
  if (!msg) throw new AppError('Message not found', 404);
  res.json({ success: true, data: msg });
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) throw new AppError('Message not found', 404);
  res.json({ success: true, message: 'Message deleted' });
});
