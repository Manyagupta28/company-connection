import express from 'express';
import { createResumeReview, getResumeReviews } from '../controllers/resumeReviewController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect, authorizeRoles('student'));

router.post('/:resumeId/review', aiLimiter, createResumeReview);
router.get('/:resumeId/reviews', getResumeReviews);

export default router;

