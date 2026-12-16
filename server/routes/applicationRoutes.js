import express from 'express';
import { body } from 'express-validator';
import {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  updateApplicationStage,
} from '../controllers/applicationController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorizeRoles('student'),
  [body('jobId').notEmpty().withMessage('jobId is required')],
  validateRequest,
  applyToJob
);
router.get('/my', authorizeRoles('student'), getMyApplications);
router.patch('/:id/withdraw', authorizeRoles('student'), withdrawApplication);
router.get('/job/:jobId', authorizeRoles('employee', 'recruiter', 'admin'), getJobApplicants);
router.patch('/:id/stage', authorizeRoles('employee', 'recruiter', 'admin'), updateApplicationStage);

export default router;

