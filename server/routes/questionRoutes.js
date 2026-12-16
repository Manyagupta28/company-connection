import express from 'express';
import { body } from 'express-validator';
import {
  getQuestions,
  createQuestion,
  moderateQuestion,
  startQuiz,
  submitQuiz,
  getQuizHistory,
} from '../controllers/questionController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/', getQuestions);
router.post(
  '/',
  authorizeRoles('employee', 'recruiter', 'admin'),
  [
    body('text').trim().notEmpty().withMessage('Question text is required'),
    body('correctAnswer').trim().notEmpty().withMessage('Correct answer is required'),
    body('category').notEmpty().withMessage('Category is required'),
  ],
  validateRequest,
  createQuestion
);
router.patch('/admin/:id/moderate', authorizeRoles('admin'), moderateQuestion);
router.post('/quiz/start', authorizeRoles('student'), startQuiz);
router.post('/quiz/submit', authorizeRoles('student'), submitQuiz);
router.get('/quiz/history', authorizeRoles('student'), getQuizHistory);

export default router;

