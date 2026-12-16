import express from 'express';
import {
  getStudentProfile,
  updateStudentProfile,
  uploadStudentResume,
  getMyResumes,
  downloadMyResume,
  deleteMyResume,
  getStudentDashboard,
} from '../controllers/studentController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';
import { uploadResume } from '../config/multer.js';

const router = express.Router();

router.use(protect);

router.get('/profile', authorizeRoles('student'), getStudentProfile);
router.put('/profile', authorizeRoles('student'), updateStudentProfile);
router.get('/dashboard', authorizeRoles('student'), getStudentDashboard);
router.post('/resume', authorizeRoles('student'), uploadResume.single('resume'), uploadStudentResume);
router.get('/resumes', authorizeRoles('student'), getMyResumes);
router.get('/resumes/:id/download', authorizeRoles('student', 'recruiter', 'admin'), downloadMyResume);
router.delete('/resumes/:id', authorizeRoles('student'), deleteMyResume);

export default router;

