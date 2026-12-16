import express from 'express';
import {
  getRecommendations,
  refreshRecommendations,
  submitRecommendationFeedback,
} from '../controllers/recommendationController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect, authorizeRoles('student'));

router.get('/', getRecommendations);
router.post('/refresh', aiLimiter, refreshRecommendations);
router.patch('/:id/feedback', submitRecommendationFeedback);

export default router;

