import { body, param } from 'express-validator';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../models/Skill.js';
import { EMPLOYMENT_TYPES } from '../models/Experience.js';

// Only http(s) links are allowed in user-facing anchors (blocks javascript: URLs).
const HTTP_URL = /^https?:\/\/[^\s<>"']+$/i;
// Stored asset paths: absolute http(s) URL or a local /uploads path.
const ASSET_URL = /^(https?:\/\/[^\s<>"']+|\/uploads\/[\w.\-/]+|)$/i;

export const isHttpUrl = (v) => v === '' || HTTP_URL.test(v);
export const isAssetUrl = (v) => ASSET_URL.test(v);

const optUrl = (field, label = field) =>
  body(field).optional({ values: 'null' }).isString().trim().custom(isHttpUrl).withMessage(`${label} must be a valid http(s) URL`);
const optAsset = (field) =>
  body(field).optional({ values: 'null' }).isString().trim().custom(isAssetUrl).withMessage(`${field} must be an uploaded file or http(s) URL`);

/** Accepts an array or a comma-separated string; returns a cleaned array. */
const toList = (v) =>
  (Array.isArray(v) ? v : String(v ?? '').split(','))
    .map((s) => String(s).trim())
    .filter(Boolean)
    .slice(0, 40);
const list = (field) => body(field).optional().customSanitizer(toList);
const bool = (field) => body(field).optional().isBoolean().withMessage(`${field} must be true/false`).toBoolean();
const order = () => body('order').optional().isInt({ min: 0, max: 100000 }).withMessage('order must be a positive number').toInt();
const str = (field, max, label = field) =>
  body(field).optional({ values: 'null' }).isString().withMessage(`${label} must be text`).trim().isLength({ max }).withMessage(`${label} is too long (max ${max})`);
const req = (field, max, label) =>
  body(field).exists({ values: 'falsy' }).withMessage(`${label} is required`).bail().isString().trim().notEmpty().withMessage(`${label} is required`).isLength({ max }).withMessage(`${label} is too long`);

/** For updates the required fields become optional but still non-empty when present. */
const reqOrOpt = (isUpdate, field, max, label) =>
  isUpdate
    ? body(field).optional().isString().trim().notEmpty().withMessage(`${label} cannot be empty`).isLength({ max })
    : req(field, max, label);

export const idParam = [param('id').isMongoId().withMessage('Invalid id')];

export const loginRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail({ gmail_remove_dots: false }),
  body('password').isString().isLength({ min: 1, max: 200 }).withMessage('Password is required'),
];

export const changePasswordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isString()
    .isLength({ min: 10, max: 200 })
    .withMessage('New password must be at least 10 characters')
    .matches(/[A-Za-z]/)
    .withMessage('New password needs a letter')
    .matches(/\d/)
    .withMessage('New password needs a number'),
];

export const reorderRules = [
  body('ids').isArray({ min: 1, max: 500 }).withMessage('ids must be a non-empty array'),
  body('ids.*').isMongoId().withMessage('Invalid id in list'),
];

export const skillRules = (isUpdate = false) => [
  reqOrOpt(isUpdate, 'name', 60, 'Skill name'),
  body('category').optional().isIn(SKILL_CATEGORIES).withMessage('Invalid category'),
  body('level').optional().isIn(SKILL_LEVELS).withMessage('Invalid level'),
  optAsset('icon'),
  bool('enabled'),
  bool('showInHero'),
  bool('invertInDark'),
  order(),
];

export const projectRules = (isUpdate = false) => [
  reqOrOpt(isUpdate, 'title', 120, 'Project title'),
  str('shortDescription', 300, 'Short description'),
  str('description', 8000, 'Description'),
  str('category', 60, 'Category'),
  list('technologies'),
  optAsset('image'),
  optUrl('liveUrl', 'Live demo URL'),
  optUrl('githubUrl', 'GitHub URL'),
  bool('featured'),
  bool('published'),
  order(),
];

export const experienceRules = (isUpdate = false) => [
  reqOrOpt(isUpdate, 'company', 120, 'Company'),
  reqOrOpt(isUpdate, 'designation', 120, 'Designation'),
  body('employmentType').optional().isIn(EMPLOYMENT_TYPES).withMessage('Invalid employment type'),
  str('location', 120, 'Location'),
  (isUpdate ? body('startDate').optional() : body('startDate').exists({ values: 'falsy' }).withMessage('Start date is required'))
    .isISO8601()
    .withMessage('Start date must be a valid date')
    .toDate(),
  body('endDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('End date must be a valid date')
    .toDate(),
  bool('current'),
  str('description', 3000, 'Description'),
  body('responsibilities').optional().customSanitizer((v) =>
    (Array.isArray(v) ? v : String(v ?? '').split('\n')).map((s) => String(s).trim()).filter(Boolean).slice(0, 30)
  ),
  list('technologies'),
  bool('visible'),
  order(),
];

const year = (f) =>
  body(f).optional({ values: 'falsy' }).isInt({ min: 1950, max: 2100 }).withMessage(`${f} must be a 4-digit year`).toInt();

export const educationRules = (isUpdate = false) => [
  reqOrOpt(isUpdate, 'institution', 160, 'Institution'),
  reqOrOpt(isUpdate, 'degree', 160, 'Degree / course'),
  str('fieldOfStudy', 160, 'Field of study'),
  str('board', 120, 'Board / university'),
  str('location', 120, 'Location'),
  year('startYear'),
  year('endYear'),
  bool('current'),
  str('grade', 60, 'Grade'),
  str('description', 2000, 'Description'),
  optAsset('image'),
  bool('visible'),
  order(),
];

export const contactRules = [
  req('name', 100, 'Name'),
  body('email').isEmail().withMessage('A valid email is required').isLength({ max: 160 }).normalizeEmail({ gmail_remove_dots: false }),
  str('subject', 200, 'Subject'),
  req('message', 5000, 'Message').isLength({ min: 10 }).withMessage('Message should be at least 10 characters'),
];

export const contactUpdateRules = [body('read').isBoolean().withMessage('read must be true/false').toBoolean()];

export const profileRules = [
  str('fullName', 120, 'Full name'),
  str('shortName', 40, 'Short name'),
  str('title', 120, 'Title'),
  str('greeting', 60, 'Greeting'),
  body('animatedTitles').optional().customSanitizer((v) => toList(v).slice(0, 10)),
  str('heroIntro', 600, 'Hero intro'),
  str('aboutTagline', 80, 'About tagline'),
  str('about', 4000, 'About'),
  str('background', 3000, 'Background'),
  str('careerObjective', 2000, 'Career objective'),
  optAsset('logo'),
  optAsset('heroImage'),
  optAsset('aboutImage'),
  optAsset('contactImage'),
  optAsset('resumeUrl'),
  body('email').optional({ values: 'falsy' }).isEmail().withMessage('Invalid email'),
  str('phone', 40, 'Phone'),
  str('location', 160, 'Location'),
  str('availability', 120, 'Availability'),
  body('socials').optional().isArray({ max: 20 }).withMessage('socials must be a list'),
  body('socials.*.platform').isString().trim().notEmpty().isLength({ max: 40 }).withMessage('Each social needs a platform'),
  body('socials.*.url')
    .isString()
    .trim()
    .custom((v) => /^(https?:\/\/|mailto:)[^\s<>"']+$/i.test(v))
    .withMessage('Social URL must start with http(s):// or mailto:'),
  body('socials.*.visible').optional().isBoolean().toBoolean(),
];

export const settingsRules = [
  str('siteTitle', 120, 'Site title'),
  str('metaDescription', 320, 'Meta description'),
  body('metaKeywords').optional().customSanitizer(toList),
  optUrl('siteUrl', 'Site URL'),
  optAsset('ogImage'),
  optAsset('favicon'),
  body('themeDefault').optional().isIn(['light', 'dark', 'system']),
  str('footerText', 200, 'Footer text'),
  str('contactHeading', 120, 'Contact heading'),
  str('contactIntro', 600, 'Contact intro'),
  str('ctaTitle', 120, 'CTA title'),
  str('ctaHighlight', 60, 'CTA highlight'),
  str('ctaText', 400, 'CTA text'),
  str('ctaButtonLabel', 40, 'CTA button label'),
  body('sections').optional().isArray({ max: 20 }),
  body('sections.*.key').isIn(['about', 'skills', 'projects', 'experience', 'education', 'contact', 'cta']).withMessage('Unknown section'),
  body('sections.*.label').optional().isString().trim().isLength({ max: 40 }),
  body('sections.*.visible').optional().isBoolean().toBoolean(),
  body('sections.*.order').optional().isInt({ min: 0, max: 100 }).toInt(),
];