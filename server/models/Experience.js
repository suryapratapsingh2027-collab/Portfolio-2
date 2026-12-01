import mongoose from 'mongoose';

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Internship', 'Freelance', 'Contract', 'Apprenticeship', 'Self-employed'];

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, required: [true, 'Company is required'], trim: true, maxlength: 120 },
    designation: { type: String, required: [true, 'Designation is required'], trim: true, maxlength: 120 },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, default: 'Full-time' },
    location: { type: String, trim: true, default: '', maxlength: 120 },
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: { type: Date, default: null },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, default: '', maxlength: 3000 },
    responsibilities: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

experienceSchema.pre('validate', function checkDates(next) {
  if (this.current) this.endDate = null;
  if (this.endDate && this.startDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date cannot be before start date');
  }
  next();
});

experienceSchema.index({ visible: 1, order: 1 });

export default mongoose.model('Experience', experienceSchema);
