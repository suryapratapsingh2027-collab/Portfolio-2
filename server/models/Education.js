import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: [true, 'Institution is required'], trim: true, maxlength: 160 },
    degree: { type: String, required: [true, 'Degree / course is required'], trim: true, maxlength: 160 },
    fieldOfStudy: { type: String, trim: true, default: '', maxlength: 160 },
    board: { type: String, trim: true, default: '', maxlength: 120 }, // university / board affiliation
    location: { type: String, trim: true, default: '', maxlength: 120 },
    startYear: { type: Number, min: 1950, max: 2100 },
    endYear: { type: Number, min: 1950, max: 2100 },
    current: { type: Boolean, default: false },
    grade: { type: String, trim: true, default: '', maxlength: 60 },
    description: { type: String, trim: true, default: '', maxlength: 2000 },
    image: { type: String, default: '' },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

educationSchema.pre('validate', function checkYears(next) {
  if (this.current) this.endYear = undefined;
  if (this.startYear && this.endYear && this.endYear < this.startYear) {
    this.invalidate('endYear', 'End year cannot be before start year');
  }
  next();
});

educationSchema.index({ visible: 1, order: 1 });

export default mongoose.model('Education', educationSchema);
