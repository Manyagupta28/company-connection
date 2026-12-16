import { Resume, ResumeReview, Job } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { reviewResumeWithAI } from '../services/geminiService.js';

export const createResumeReview = asyncHandler(async (req, res) => {
  const { resumeId } = req.params;
  const { jobId } = req.body;

  const resume = await Resume.findById(resumeId);
  if (!resume) throw new AppError('Resume not found', 404);
  if (!resume.userId.equals(req.user._id)) {
    throw new AppError('Not authorized to review this resume', 403);
  }
  if (!resume.parsedText || resume.parsedText.trim().length < 20) {
    throw new AppError('Could not extract enough text from this resume for AI review', 400);
  }

  let jobContext = null;
  if (jobId) {
    jobContext = await Job.findById(jobId).select('title skills description');
  }

  const aiResult = await reviewResumeWithAI({
    resumeText: resume.parsedText,
    jobContext,
  });

  const review = await ResumeReview.create({
    resumeId: resume._id,
    userId: req.user._id,
    jobId: jobContext?._id || null,
    ...aiResult,
  });

  res.status(201).json({
    success: true,
    review,
    disclaimer: 'This AI review is advisory only. Never fabricate skills, metrics, or experience.',
  });
});

export const getResumeReviews = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.resumeId);
  if (!resume) throw new AppError('Resume not found', 404);
  if (!resume.userId.equals(req.user._id)) {
    throw new AppError('Not authorized to view reviews for this resume', 403);
  }

  const reviews = await ResumeReview.find({ resumeId: resume._id })
    .populate('jobId', 'title role')
    .sort({ createdAt: -1 });

  res.json({ success: true, reviews });
});

