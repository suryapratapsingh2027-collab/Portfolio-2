import { Router } from 'express';
import { protect, optionalAuth } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { loginLimiter, contactLimiter } from '../middleware/rateLimit.js';
import { imageUpload, resumeUpload } from '../middleware/upload.js';
import * as v from '../utils/validators.js';
import * as auth from '../controllers/auth.controller.js';
import * as profile from '../controllers/profile.controller.js';
import * as contact from '../controllers/contact.controller.js';
import * as uploads from '../controllers/upload.controller.js';
import { getPortfolio, getStats } from '../controllers/portfolio.controller.js';
import { skills, projects, experience, education } from '../controllers/resources.controller.js';
import resourceRouter from './resource.routes.js';

const api = Router();

api.get('/health', (_req, res) => res.json({ success: true, status: 'ok', time: new Date().toISOString() }));

// Auth (no public registration route exists by design)
api.post('/auth/login', loginLimiter, v.loginRules, validate, auth.login);
api.get('/auth/me', protect, auth.me);
api.post('/auth/logout', protect, auth.logout);
api.put('/auth/password', protect, v.changePasswordRules, validate, auth.changePassword);

// Aggregated public payload + admin stats
api.get('/portfolio', getPortfolio);
api.get('/admin/stats', protect, getStats);

// Singletons
api.get('/profile', optionalAuth, profile.getProfile);
api.put('/profile', protect, v.profileRules, validate, profile.updateProfile);
api.get('/settings', profile.getSettings);
api.put('/settings', protect, v.settingsRules, validate, profile.updateSettings);

// Collections
api.use('/skills', resourceRouter(skills, v.skillRules));
api.use('/projects', resourceRouter(projects, v.projectRules));
api.use('/experience', resourceRouter(experience, v.experienceRules));
api.use('/education', resourceRouter(education, v.educationRules));

// Contact
api.post('/contact', contactLimiter, v.contactRules, validate, contact.submitMessage);
api.get('/contact', protect, contact.listMessages);
api.get('/contact/:id', protect, v.idParam, validate, contact.getMessage);
api.put('/contact/:id', protect, v.idParam, v.contactUpdateRules, validate, contact.updateMessage);
api.delete('/contact/:id', protect, v.idParam, validate, contact.deleteMessage);

// Uploads
api.post('/uploads/image', protect, imageUpload.single('file'), uploads.uploadImage);
api.post('/uploads/resume', protect, resumeUpload.single('file'), uploads.uploadResume);

export default api;
