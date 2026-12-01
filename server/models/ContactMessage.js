import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, trim: true, default: '', maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    read: { type: Boolean, default: false },
    ip: { type: String, select: false },
    userAgent: { type: String, select: false, maxlength: 300 },
  },
  { timestamps: true }
);

contactMessageSchema.index({ read: 1, createdAt: -1 });
contactMessageSchema.index({ name: 'text', email: 'text', subject: 'text', message: 'text' });

export default mongoose.model('ContactMessage', contactMessageSchema);
