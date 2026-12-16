import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { env } from './env.js';

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const createStorage = (subdir) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const target = path.resolve(env.uploadDir, subdir);
      ensureDir(target);
      cb(null, target);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, safeName);
    },
  });

const RESUME_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const DOC_MIME_TYPES = [...RESUME_MIME_TYPES, 'image/png', 'image/jpeg'];
const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const createFilter = (allowedTypes, errorMsg) => (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    return cb(null, true);
  }
  const err = new Error(errorMsg);
  err.statusCode = 400;
  cb(err);
};

export const uploadResume = multer({
  storage: createStorage('resumes'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFilter(RESUME_MIME_TYPES, 'Only PDF and DOCX resume files are allowed (max 5MB)'),
});

export const uploadVerificationDocs = multer({
  storage: createStorage('verifications'),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFilter(DOC_MIME_TYPES, 'Only PDF, DOCX, PNG, or JPG verification files are allowed'),
});

export const uploadCompanyLogo = multer({
  storage: createStorage('logos'),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: createFilter(IMAGE_MIME_TYPES, 'Only PNG, JPG, or WEBP logos are allowed (max 2MB)'),
});

