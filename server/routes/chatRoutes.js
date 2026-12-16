import express from 'express';
import { body } from 'express-validator';
import {
  getConversations,
  createConversation,
  getConversationMessages,
  sendMessage,
  deleteConversation,
} from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.get('/conversations/:id', getConversationMessages);
router.post(
  '/conversations/:id/messages',
  aiLimiter,
  [body('message').trim().notEmpty().withMessage('Message cannot be empty')],
  validateRequest,
  sendMessage
);
router.delete('/conversations/:id', deleteConversation);

export default router;

