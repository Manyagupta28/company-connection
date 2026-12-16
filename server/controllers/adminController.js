import {
  User,
  Company,
  Job,
  Application,
  Verification,
  InterviewExperience,
  Question,
  LiveSession,
} from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';

export const getAdminOverview = asyncHandler(async (req, res) => {
  const [
    usersCount,
    companiesCount,
    jobsCount,
    applicationsCount,
    pendingVerifications,
    pendingJobs,
    pendingExperiences,
    pendingQuestions,
    sessionsCount,
  ] = await Promise.all([
    User.countDocuments(),
    Company.countDocuments(),
    Job.countDocuments(),
    Application.countDocuments(),
    Verification.countDocuments({ status: 'pending' }),
    Job.countDocuments({ status: 'pending_approval' }),
    InterviewExperience.countDocuments({ moderationStatus: 'pending' }),
    Question.countDocuments({ status: 'pending' }),
    LiveSession.countDocuments(),
  ]);

  res.json({
    success: true,
    stats: {
      usersCount,
      companiesCount,
      jobsCount,
      applicationsCount,
      sessionsCount,
      queues: {
        pendingVerifications,
        pendingJobs,
        pendingExperiences,
        pendingQuestions,
      },
    },
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const { role, status, q } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } },
    ];
  }

  const users = await User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, users });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { status, role } = req.body;
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user) throw new AppError('User not found', 404);

  if (status) {
    if (!['active', 'suspended', 'pending'].includes(status)) throw new AppError('Invalid status', 400);
    user.status = status;
  }
  if (role) {
    if (!['student', 'employee', 'recruiter', 'admin'].includes(role)) throw new AppError('Invalid role', 400);
    user.role = role;
  }
  await user.save();
  res.json({ success: true, user });
});

export const getPendingJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ status: { $in: ['pending_approval', 'published', 'paused'] } })
    .populate('companyId', 'name')
    .populate('recruiterId', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, jobs });
});

