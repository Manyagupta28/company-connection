import express from 'express';
import { body } from 'express-validator';
import {
  getVerifiedMentors,
  requestMockInterview,
  getMyMockInterviews,
  respondToMockInterview,
  updateMockInterviewStatus,
  submitMockFeedback,
  getMockFeedback,
} from '../controllers/mockInterviewController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/mentors', getVerifiedMentors);
router.get('/my', getMyMockInterviews);

router.post(
  '/request',
  authorizeRoles('student'),
  [
    body('interviewerId').notEmpty().withMessage('Interviewer is required'),
    body('role').trim().notEmpty().withMessage('Target role is required'),
    body('scheduledAt').isISO8601().withMessage('Valid date/time is required'),
  ],
  validateRequest,
  requestMockInterview
);

router.patch('/:id/respond', authorizeRoles('employee', 'recruiter', 'admin'), respondToMockInterview);
router.patch('/:id/status', updateMockInterviewStatus);
router.post('/:id/feedback', authorizeRoles('employee', 'recruiter', 'admin'), submitMockFeedback);
router.get('/:id/feedback', getMockFeedback);

export default router;

