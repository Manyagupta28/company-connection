import express from 'express';
import { body } from 'express-validator';
import {
  createJob,
  updateJob,
  approveJob,
  getJobs,
  getRecruiterJobs,
  getJobById,
  toggleSaveJob,
  getSavedJobs,
} from '../controllers/jobController.js';
import { protect, optionalAuth, authorizeRoles, requireVerifiedEmployee } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, getJobs);
router.get('/saved', protect, authorizeRoles('student'), getSavedJobs);
router.get('/recruiter/my', protect, authorizeRoles('employee', 'recruiter', 'admin'), getRecruiterJobs);
router.get('/:id', optionalAuth, getJobById);

router.post(
  '/',
  protect,
  authorizeRoles('employee', 'recruiter', 'admin'),
  requireVerifiedEmployee,
  [
    body('title').trim().notEmpty().withMessage('Job title is required'),
    body('role').trim().notEmpty().withMessage('Role is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('deadline').isISO8601().withMessage('Valid deadline date is required'),
  ],
  validateRequest,
  createJob
);

router.put('/:id', protect, authorizeRoles('employee', 'recruiter', 'admin'), updateJob);
router.patch('/admin/:id/approve', protect, authorizeRoles('admin'), approveJob);
router.post('/:id/save', protect, authorizeRoles('student'), toggleSaveJob);

export default router;

