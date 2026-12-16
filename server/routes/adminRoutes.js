import express from 'express';
import {
  getAdminOverview,
  getUsers,
  updateUserStatus,
  getPendingJobs,
} from '../controllers/adminController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getUsers);
router.patch('/users/:id', updateUserStatus);
router.get('/jobs', getPendingJobs);

export default router;

