import express from 'express';
import {
  getStudentProgress,
  updateLeaderboardPrivacy,
  getLeaderboard,
} from '../controllers/gamificationController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorizeRoles('student'));

router.get('/progress', getStudentProgress);
router.patch('/privacy', updateLeaderboardPrivacy);
router.get('/leaderboard', getLeaderboard);

export default router;

