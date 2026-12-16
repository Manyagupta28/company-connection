import express from 'express';
import { body } from 'express-validator';
import {
  createExperience,
  getExperiences,
  getExperienceById,
  toggleHelpful,
  toggleBookmark,
  reportExperience,
  getAdminModerationExperiences,
  moderateExperience,
} from '../controllers/experienceController.js';
import { protect, optionalAuth, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, getExperiences);
router.get('/admin/moderation', protect, authorizeRoles('admin'), getAdminModerationExperiences);
router.get('/:id', optionalAuth, getExperienceById);

router.post(
  '/',
  protect,
  [
    body('companyName').trim().notEmpty().withMessage('Company name is required'),
    body('role').trim().notEmpty().withMessage('Role is required'),
  ],
  validateRequest,
  createExperience
);
router.post('/:id/helpful', protect, toggleHelpful);
router.post('/:id/bookmark', protect, toggleBookmark);
router.post('/:id/report', protect, reportExperience);
router.patch('/admin/:id/moderate', protect, authorizeRoles('admin'), moderateExperience);

export default router;

