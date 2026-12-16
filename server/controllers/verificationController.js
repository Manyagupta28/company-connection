import path from 'path';
import { Verification, EmployeeProfile, Company, User } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { sendEmail } from '../services/mailService.js';

export const submitVerification = asyncHandler(async (req, res) => {
  const { verificationType, companyId, workEmail, organization, designation, website, notes } = req.body;

  if (!['employee', 'company'].includes(verificationType)) {
    throw new AppError('verificationType must be employee or company', 400);
  }

  const documentUrls = (req.files || []).map((f) => f.path);

  const verification = await Verification.create({
    userId: req.user._id,
    companyId: companyId || null,
    verificationType,
    submittedData: { workEmail, organization, designation, website, notes },
    documentUrls,
    status: 'pending',
    submittedAt: new Date(),
  });

  if (verificationType === 'employee') {
    await EmployeeProfile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { verificationStatus: 'pending', ...(organization && { organization }), ...(designation && { designation }) } },
      { upsert: true }
    );
  }

  res.status(201).json({ success: true, verification });
});

export const getMyVerifications = asyncHandler(async (req, res) => {
  const verifications = await Verification.find({ userId: req.user._id })
    .populate('companyId', 'name')
    .sort({ submittedAt: -1 });
  res.json({ success: true, verifications });
});

export const getAdminVerifications = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const verifications = await Verification.find(filter)
    .populate('userId', 'name email role')
    .populate('companyId', 'name website domain')
    .populate('reviewedBy', 'name email')
    .sort({ submittedAt: -1 });

  res.json({ success: true, verifications });
});

export const downloadVerificationDoc = asyncHandler(async (req, res) => {
  const { id, docIndex } = req.params;
  const verification = await Verification.findById(id);
  if (!verification) throw new AppError('Verification record not found', 404);

  const filePath = verification.documentUrls?.[Number(docIndex)];
  if (!filePath) throw new AppError('Document not found', 404);

  res.sendFile(path.resolve(filePath));
});

export const reviewVerification = asyncHandler(async (req, res) => {
  const { status, reviewNotes = '', promoteToRecruiter = false } = req.body;
  if (!['approved', 'rejected', 'needs_more_info'].includes(status)) {
    throw new AppError('Invalid review status', 400);
  }

  const verification = await Verification.findById(req.params.id);
  if (!verification) throw new AppError('Verification request not found', 404);

  verification.status = status;
  verification.reviewNotes = reviewNotes;
  verification.reviewedBy = req.user._id;
  verification.reviewedAt = new Date();
  await verification.save();

  if (verification.verificationType === 'employee') {
    await EmployeeProfile.findOneAndUpdate(
      { userId: verification.userId },
      {
        $set: {
          verificationStatus: status,
          ...(verification.companyId && status === 'approved' && { companyId: verification.companyId }),
        },
      }
    );
    if (status === 'approved' && promoteToRecruiter) {
      await User.findByIdAndUpdate(verification.userId, { role: 'recruiter' });
    }
  } else if (verification.verificationType === 'company' && verification.companyId) {
    await Company.findByIdAndUpdate(verification.companyId, { verificationStatus: status });
  }

  const applicant = await User.findById(verification.userId);
  await createNotification({
    userId: verification.userId,
    title: `Verification ${status.replace(/_/g, ' ')}`,
    message: reviewNotes || `Your ${verification.verificationType} verification status is now ${status}.`,
    type: 'verification',
    link: '/employee/verification',
  });

  if (applicant) {
    await sendEmail({
      to: applicant.email,
      subject: `Company Connection Verification Update: ${status}`,
      text: `Your ${verification.verificationType} verification request has been marked as ${status}.\nNotes: ${reviewNotes}`,
    });
  }

  res.json({ success: true, verification });
});

