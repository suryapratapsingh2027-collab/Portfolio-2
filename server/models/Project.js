import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Project title is required'], trim: true, maxlength: 120 },
    slug: { type: String, trim: true, lowercase: true, maxlength: 140 },
    shortDescription: { type: String, trim: true, default: '', maxlength: 300 },
    description: { type: String, trim: true, default: '', maxlength: 8000 },
    category: { type: String, trim: true, default: 'Other', maxlength: 60 },
    technologies: { type: [String], default: [] },
    image: { type: String, default: '' },
    liveUrl: { type: String, trim: true, default: '', maxlength: 500 },
    githubUrl: { type: String, trim: true, default: '', maxlength: 500 },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

projectSchema.pre('save', function makeSlug(next) {
  if (this.isModified('title') || !this.slug) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

projectSchema.index({ published: 1, order: 1 });
projectSchema.index({ slug: 1 });

export default mongoose.model('Project', projectSchema);
