import { Application, Job, Resume, StudentProfile } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';

export const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, resumeId, coverNote = '' } = req.body;
  const job = await Job.findById(jobId).populate('companyId', 'name');
  if (!job) throw new AppError('Job not found', 404);
  if (job.status !== 'published') throw new AppError('This job is not accepting applications', 400);
  if (new Date(job.deadline) < new Date()) throw new AppError('Application deadline has passed', 400);

  let selectedResumeId = resumeId;
  if (!selectedResumeId) {
    const primary = await Resume.findOne({ userId: req.user._id, isPrimary: true });
    selectedResumeId = primary?._id || null;
  } else {
    const ownResume = await Resume.findOne({ _id: selectedResumeId, userId: req.user._id });
    if (!ownResume) throw new AppError('Selected resume not found for your account', 404);
  }

  try {
    const application = await Application.create({
      studentId: req.user._id,
      jobId,
      resumeId: selectedResumeId,
      coverNote,
    });
    res.status(201).json({ success: true, application });
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError('You have already applied to this job', 409);
    }
    throw err;
  }
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ studentId: req.user._id })
    .populate({
      path: 'jobId',
      select: 'title role location workMode deadline status',
      populate: { path: 'companyId', select: 'name logoUrl' },
    })
    .populate('resumeId', 'fileName')
    .sort({ appliedAt: -1 });

  res.json({ success: true, applications });
});

export const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError('Application not found', 404);
  if (!application.studentId.equals(req.user._id)) {
    throw new AppError('Not authorized to withdraw this application', 403);
  }

  application.status = 'withdrawn';
  await application.save();
  res.json({ success: true, application });
});

export const getJobApplicants = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError('Job not found', 404);
  if (!job.recruiterId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Not authorized to view applicants for this job', 403);
  }

  const applications = await Application.find({ jobId: job._id })
    .populate('studentId', 'name email phone')
    .populate('resumeId', 'fileName _id')
    .sort({ appliedAt: -1 });

  const studentIds = applications.map((a) => a.studentId?._id).filter(Boolean);
  const profiles = await StudentProfile.find({ userId: { $in: studentIds } });
  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

  const enriched = applications.map((app) => ({
    ...app.toObject(),
    studentProfile: profileMap.get(app.studentId?._id?.toString()) || null,
  }));

  res.json({ success: true, job, applications: enriched });
});

export const updateApplicationStage = asyncHandler(async (req, res) => {
  const { status, recruiterNotes } = req.body;
  const allowed = ['applied', 'shortlisted', 'interviewing', 'offered', 'rejected'];
  if (!allowed.includes(status)) {
    throw new AppError('Invalid application status', 400);
  }

  const application = await Application.findById(req.params.id).populate('jobId');
  if (!application) throw new AppError('Application not found', 404);
  if (!application.jobId.recruiterId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Not authorized to update this application', 403);
  }

  application.status = status;
  if (recruiterNotes !== undefined) application.recruiterNotes = recruiterNotes;
  await application.save();

  await createNotification({
    userId: application.studentId,
    title: `Application Update: ${application.jobId.title}`,
    message: `Your application status was updated to "${status}".`,
    type: 'application',
    link: '/student/applications',
  });

  res.json({ success: true, application });
});

