import mongoose from 'mongoose';

export const SECTION_KEYS = ['about', 'skills', 'projects', 'experience', 'education', 'contact', 'cta'];

const sectionSchema = new mongoose.Schema(
  {
    key: { type: String, enum: SECTION_KEYS, required: true },
    label: { type: String, trim: true, maxlength: 40 },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

export const DEFAULT_SECTIONS = [
  { key: 'about', label: 'About Me', visible: true, order: 1 },
  { key: 'skills', label: 'Tech Stack', visible: true, order: 2 },
  { key: 'projects', label: 'Projects', visible: true, order: 3 },
  { key: 'experience', label: 'Experience', visible: true, order: 4 },
  { key: 'education', label: 'Education', visible: true, order: 5 },
  { key: 'contact', label: 'Contact Me', visible: true, order: 6 },
  { key: 'cta', label: 'Call to Action', visible: true, order: 7 },
];

// Singleton document with site-wide settings.
const websiteSettingsSchema = new mongoose.Schema(
  {
    siteTitle: { type: String, trim: true, default: 'Portfolio', maxlength: 120 },
    metaDescription: { type: String, trim: true, default: '', maxlength: 320 },
    metaKeywords: { type: [String], default: [] },
    siteUrl: { type: String, trim: true, default: '', maxlength: 300 },
    ogImage: { type: String, default: '' },
    favicon: { type: String, default: '' },
    themeDefault: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
    footerText: { type: String, trim: true, default: '', maxlength: 200 },
    contactHeading: { type: String, trim: true, default: 'Get in touch', maxlength: 120 },
    contactIntro: { type: String, trim: true, default: '', maxlength: 600 },
    ctaTitle: { type: String, trim: true, default: "Have a project in mind?", maxlength: 120 },
    ctaHighlight: { type: String, trim: true, default: '', maxlength: 60 }, // words of the title rendered in yellow
    ctaText: { type: String, trim: true, default: '', maxlength: 400 },
    ctaButtonLabel: { type: String, trim: true, default: "Let's talk", maxlength: 40 },
    sections: { type: [sectionSchema], default: () => DEFAULT_SECTIONS },
  },
  { timestamps: true }
);

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
