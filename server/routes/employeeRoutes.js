import express from 'express';
import {
  getEmployeeProfile,
  updateEmployeeProfile,
  getEmployeeDashboard,
} from '../controllers/employeeController.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorizeRoles('employee', 'recruiter', 'admin'));

router.get('/profile', getEmployeeProfile);
router.put('/profile', updateEmployeeProfile);
router.get('/dashboard', getEmployeeDashboard);

export default router;

