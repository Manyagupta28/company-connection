import { InterviewExperience } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { awardPoints } from '../services/gamificationService.js';

export const createExperience = asyncHandler(async (req, res) => {
  const { companyName, companyId, role, interviewYear, difficulty = 'medium', rounds = [], tips = '', outcome } = req.body;

  const experience = await InterviewExperience.create({
    authorId: req.user._id,
    companyId: companyId || null,
    companyName,
    role,
    interviewYear: Number(interviewYear) || new Date().getFullYear(),
    difficulty,
    rounds,
    tips,
    outcome,
    moderationStatus: req.user.role === 'admin' ? 'approved' : 'pending',
  });

  res.status(201).json({ success: true, experience });
});

export const getExperiences = asyncHandler(async (req, res) => {
  const { companyName, role, year, difficulty, roundType, q } = req.query;
  const filter = { moderationStatus: 'approved' };

  if (companyName) filter.companyName = { $regex: companyName, $options: 'i' };
  if (role) filter.role = { $regex: role, $options: 'i' };
  if (year) filter.interviewYear = Number(year);
  if (difficulty) filter.difficulty = difficulty;
  if (roundType) filter['rounds.roundType'] = roundType;
  if (q) {
    filter.$or = [
      { companyName: { $regex: q, $options: 'i' } },
      { role: { $regex: q, $options: 'i' } },
      { tips: { $regex: q, $options: 'i' } },
    ];
  }

  const experiences = await InterviewExperience.find(filter)
    .populate('authorId', 'name role')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({ success: true, experiences });
});

export const getExperienceById = asyncHandler(async (req, res) => {
  const experience = await InterviewExperience.findById(req.params.id).populate('authorId', 'name role');
  if (!experience) throw new AppError('Interview experience not found', 404);
  if (
    experience.moderationStatus !== 'approved' &&
    !experience.authorId._id.equals(req.user?._id) &&
    req.user?.role !== 'admin'
  ) {
    throw new AppError('Experience is pending moderation', 403);
  }
  res.json({ success: true, experience });
});

export const toggleHelpful = asyncHandler(async (req, res) => {
  const exp = await InterviewExperience.findById(req.params.id);
  if (!exp) throw new AppError('Experience not found', 404);

  const idx = exp.helpfulVotes.findIndex((id) => id.equals(req.user._id));
  if (idx >= 0) exp.helpfulVotes.splice(idx, 1);
  else exp.helpfulVotes.push(req.user._id);
  await exp.save();

  res.json({ success: true, helpfulCount: exp.helpfulVotes.length, voted: idx < 0 });
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const exp = await InterviewExperience.findById(req.params.id);
  if (!exp) throw new AppError('Experience not found', 404);

  const idx = exp.bookmarks.findIndex((id) => id.equals(req.user._id));
  if (idx >= 0) exp.bookmarks.splice(idx, 1);
  else exp.bookmarks.push(req.user._id);
  await exp.save();

  res.json({ success: true, bookmarked: idx < 0 });
});

export const reportExperience = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const exp = await InterviewExperience.findById(req.params.id);
  if (!exp) throw new AppError('Experience not found', 404);

  exp.reports.push({ userId: req.user._id, reason: reason || 'Inappropriate or confidential content' });
  await exp.save();
  res.json({ success: true, message: 'Report submitted for admin review' });
});

export const getAdminModerationExperiences = asyncHandler(async (req, res) => {
  const experiences = await InterviewExperience.find({
    $or: [{ moderationStatus: 'pending' }, { 'reports.0': { $exists: true } }],
  })
    .populate('authorId', 'name email role')
    .sort({ createdAt: -1 });
  res.json({ success: true, experiences });
});

export const moderateExperience = asyncHandler(async (req, res) => {
  const { moderationStatus, moderationNotes = '' } = req.body;
  if (!['approved', 'rejected'].includes(moderationStatus)) {
    throw new AppError('Invalid moderation status', 400);
  }
  const exp = await InterviewExperience.findByIdAndUpdate(
    req.params.id,
    { moderationStatus, moderationNotes },
    { new: true }
  );
  if (!exp) throw new AppError('Experience not found', 404);

  if (moderationStatus === 'approved') {
    await awardPoints({
      userId: exp.authorId,
      reason: 'EXPERIENCE_APPROVED',
      referenceId: exp._id.toString(),
      details: `Interview experience for ${exp.companyName} approved`,
    });
  }

  res.json({ success: true, experience: exp });
});

