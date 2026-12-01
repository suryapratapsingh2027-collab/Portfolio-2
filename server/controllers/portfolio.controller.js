import asyncHandler from '../utils/asyncHandler.js';
import Skill from '../models/Skill.js';
import Project from '../models/Project.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import ContactMessage from '../models/ContactMessage.js';
import { getProfileDoc, getSettingsDoc } from '../services/singleton.service.js';

/** One round-trip for the public site: everything visitors are allowed to see. */
export const getPortfolio = asyncHandler(async (_req, res) => {
  const [profileDoc, settingsDoc, skills, projects, experience, education] = await Promise.all([
    getProfileDoc(),
    getSettingsDoc(),
    Skill.find({ enabled: true }).sort({ order: 1 }).lean(),
    Project.find({ published: true }).sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
    Experience.find({ visible: true }).sort({ order: 1, startDate: -1 }).lean(),
    Education.find({ visible: true }).sort({ order: 1, startYear: -1 }).lean(),
  ]);
  const profile = profileDoc.toObject();
  profile.socials = profile.socials.filter((s) => s.visible !== false);
  res.set('Cache-Control', 'no-store');
  res.json({ success: true, data: { profile, settings: settingsDoc.toObject(), skills, projects, experience, education } });
});

export const getStats = asyncHandler(async (_req, res) => {
  const [projects, publishedProjects, skills, experience, education, messages, unread, recentMessages] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ published: true }),
    Skill.countDocuments(),
    Experience.countDocuments(),
    Education.countDocuments(),
    ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ read: false }),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  res.json({
    success: true,
    data: { counts: { projects, publishedProjects, skills, experience, education, messages, unread }, recentMessages },
  });
});
