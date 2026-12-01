import Profile from '../models/Profile.js';
import WebsiteSettings, { DEFAULT_SECTIONS } from '../models/WebsiteSettings.js';

/** Profile and settings are single documents; create them on first access. */
export async function getProfileDoc() {
  return (await Profile.findOne()) || Profile.create({});
}

export async function getSettingsDoc() {
  const doc = (await WebsiteSettings.findOne()) || (await WebsiteSettings.create({}));
  // Ensure every known section exists (e.g. after adding a new section key in code).
  const keys = new Set(doc.sections.map((s) => s.key));
  const missing = DEFAULT_SECTIONS.filter((s) => !keys.has(s.key));
  if (missing.length) {
    doc.sections.push(...missing);
    await doc.save();
  }
  return doc;
}
