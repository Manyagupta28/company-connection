import express from 'express';
import { body } from 'express-validator';
import {
  createLiveSession,
  updateLiveSession,
  getLiveSessions,
  registerForSession,
  cancelSessionRegistration,
  getSessionRegistrations,
  markAttendance,
  sendSessionReminders,
} from '../controllers/liveSessionController.js';
import { protect, optionalAuth, authorizeRoles, requireVerifiedEmployee } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, getLiveSessions);

router.post(
  '/',
  protect,
  authorizeRoles('employee', 'recruiter', 'admin'),
  requireVerifiedEmployee,
  [
    body('title').trim().notEmpty().withMessage('Session title is required'),
    body('startTime').isISO8601().withMessage('Valid start time is required'),
  ],
  validateRequest,
  createLiveSession
);

router.put('/:id', protect, authorizeRoles('employee', 'recruiter', 'admin'), updateLiveSession);
router.post('/:id/register', protect, authorizeRoles('student'), registerForSession);
router.patch('/:id/cancel-registration', protect, authorizeRoles('student'), cancelSessionRegistration);
router.get('/:id/registrations', protect, authorizeRoles('employee', 'recruiter', 'admin'), getSessionRegistrations);
router.patch('/:id/attendance', protect, authorizeRoles('employee', 'recruiter', 'admin'), markAttendance);
router.post('/:id/remind', protect, authorizeRoles('employee', 'recruiter', 'admin'), sendSessionReminders);

export default router;

