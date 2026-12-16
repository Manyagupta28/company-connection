import express from 'express';
import { body } from 'express-validator';
import {
  createCompany,
  updateCompany,
  getCompanies,
  getMyCompany,
  getCompanyById,
} from '../controllers/companyController.js';
import { protect, optionalAuth, authorizeRoles, requireVerifiedEmployee } from '../middleware/auth.js';
import { uploadCompanyLogo } from '../config/multer.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.get('/', optionalAuth, getCompanies);
router.get('/my', protect, authorizeRoles('employee', 'recruiter', 'admin'), getMyCompany);
router.get('/:id', getCompanyById);

router.post(
  '/',
  protect,
  authorizeRoles('employee', 'recruiter', 'admin'),
  requireVerifiedEmployee,
  uploadCompanyLogo.single('logo'),
  [body('name').trim().notEmpty().withMessage('Company name is required')],
  validateRequest,
  createCompany
);

router.put(
  '/:id',
  protect,
  authorizeRoles('employee', 'recruiter', 'admin'),
  uploadCompanyLogo.single('logo'),
  updateCompany
);

export default router;

