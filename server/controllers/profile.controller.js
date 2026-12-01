import asyncHandler from '../utils/asyncHandler.js';
import pick from '../utils/pick.js';
import { getProfileDoc, getSettingsDoc } from '../services/singleton.service.js';

const PROFILE_FIELDS = [
  'fullName', 'shortName', 'title', 'greeting', 'animatedTitles', 'heroIntro', 'aboutTagline', 'about', 'background',
  'careerObjective', 'logo', 'heroImage', 'aboutImage', 'contactImage', 'resumeUrl', 'email', 'phone', 'location', 'availability', 'socials',
];
const SETTINGS_FIELDS = [
  'siteTitle', 'metaDescription', 'metaKeywords', 'siteUrl', 'ogImage', 'favicon', 'themeDefault', 'footerText',
  'contactHeading', 'contactIntro', 'ctaTitle', 'ctaHighlight', 'ctaText', 'ctaButtonLabel', 'sections',
];

export const getProfile = asyncHandler(async (req, res) => {
  const doc = (await getProfileDoc()).toObject();
  if (!req.admin) doc.socials = doc.socials.filter((s) => s.visible !== false);
  res.json({ success: true, data: doc });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const doc = await getProfileDoc();
  doc.set(pick(req.body, PROFILE_FIELDS));
  await doc.save();
  res.json({ success: true, data: doc });
});

export const getSettings = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await getSettingsDoc() });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const doc = await getSettingsDoc();
  doc.set(pick(req.body, SETTINGS_FIELDS));
  await doc.save();
  res.json({ success: true, data: doc });
});