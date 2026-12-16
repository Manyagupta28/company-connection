import express from 'express';
import {
  submitVerification,
  getMyVerifications,
  getAdminVerifications,
  downloadVerificationDoc,
  reviewVerification,
} from '../controllers/verificationController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { uploadVerificationDocs } from '../config/multer.js';

const router = express.Router();

router.use(protect);

router.post('/submit', authorizeRoles('employee', 'recruiter'), uploadVerificationDocs.array('documents', 3), submitVerification);
router.get('/my', authorizeRoles('employee', 'recruiter'), getMyVerifications);
router.get('/admin/pending', authorizeRoles('admin'), getAdminVerifications);
router.get('/admin/document/:id/:docIndex', authorizeRoles('admin'), downloadVerificationDoc);
router.patch('/admin/:id/review', authorizeRoles('admin'), reviewVerification);

export default router;

