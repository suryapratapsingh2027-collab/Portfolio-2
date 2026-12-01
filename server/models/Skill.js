import mongoose from 'mongoose';

export const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'Tools & Technologies', 'Other Skills'];
export const SKILL_LEVELS = ['', 'Learning', 'Familiar', 'Comfortable', 'Proficient'];

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Skill name is required'], trim: true, maxlength: 60 },
    category: { type: String, enum: SKILL_CATEGORIES, default: 'Other Skills' },
    icon: { type: String, default: '' }, // uploaded image URL, or "si:SiReact"-style react-icons key
    level: { type: String, enum: SKILL_LEVELS, default: '' }, // descriptive, not a fake percentage
    invertInDark: { type: Boolean, default: false }, // for black monochrome logos
    showInHero: { type: Boolean, default: false },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

skillSchema.index({ enabled: 1, category: 1, order: 1 });

export default mongoose.model('Skill', skillSchema);
