import fs from 'fs/promises';
import path from 'path';
import {
  StudentProfile,
  Resume,
  Application,
  MockInterview,
  SessionRegistration,
  User,
} from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { parseResumeFile } from '../services/resumeParser.js';
import { awardPoints } from '../services/gamificationService.js';

const calculateProfileCompletion = (profile, hasResume) => {
  const checks = [
    Boolean(profile.college),
    Boolean(profile.course),
    Boolean(profile.semester),
    Boolean(profile.graduationYear),
    Boolean(profile.marks?.cgpa || profile.marks?.percentage),
    Array.isArray(profile.skills) && profile.skills.length >= 2,
    Array.isArray(profile.projects) && profile.projects.length >= 1,
    Boolean(profile.location),
    Boolean(hasResume),
  ];
  const passed = checks.filter(Boolean).length;
  return Math.round((passed / checks.length) * 100);
};

export const getStudentProfile = asyncHandler(async (req, res) => {
  let profile = await StudentProfile.findOne({ userId: req.user._id }).populate('savedJobs');
  if (!profile) {
    profile = await StudentProfile.create({ userId: req.user._id });
  }
  const resumes = await Resume.find({ userId: req.user._id }).sort({ uploadedAt: -1 });
  res.json({ success: true, profile, resumes });
});

export const updateStudentProfile = asyncHandler(async (req, res) => {
  const {
    name,
    phone,
    college,
    course,
    branch,
    semester,
    graduationYear,
    marks,
    skills,
    projects,
    location,
    preferences,
  } = req.body;

  if (name || phone !== undefined) {
    await User.findByIdAndUpdate(req.user._id, {
      ...(name && { name }),
      ...(phone !== undefined && { phone }),
    });
  }

  let profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = new StudentProfile({ userId: req.user._id });
  }

  if (college !== undefined) profile.college = college;
  if (course !== undefined) profile.course = course;
  if (branch !== undefined) profile.branch = branch;
  if (semester !== undefined) profile.semester = Number(semester);
  if (graduationYear !== undefined) profile.graduationYear = Number(graduationYear);
  if (marks !== undefined) profile.marks = marks;
  if (skills !== undefined) profile.skills = skills;
  if (projects !== undefined) profile.projects = projects;
  if (location !== undefined) profile.location = location;
  if (preferences !== undefined) profile.preferences = preferences;

  const hasResume = await Resume.exists({ userId: req.user._id });
  profile.profileCompletion = calculateProfileCompletion(profile, hasResume);
  await profile.save();

  if (profile.profileCompletion === 100) {
    await awardPoints({
      userId: req.user._id,
      reason: 'PROFILE_COMPLETE',
      referenceId: req.user._id.toString(),
      details: 'Completed 100% of Student Profile',
    });
  }

  res.json({ success: true, profile });
});

export const uploadStudentResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please upload a PDF or DOCX resume file', 400);
  }

  const { parsedText, extractedSections } = await parseResumeFile(req.file.path, req.file.mimetype);

  await Resume.updateMany({ userId: req.user._id }, { $set: { isPrimary: false } });

  const resume = await Resume.create({
    userId: req.user._id,
    fileUrl: req.file.path,
    fileName: req.file.originalname,
    mimeType: req.file.mimetype,
    fileSize: req.file.size,
    parsedText,
    extractedSections,
    isPrimary: true,
  });

  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (profile) {
    profile.profileCompletion = calculateProfileCompletion(profile, true);
    await profile.save();
  }

  res.status(201).json({ success: true, resume });
});

export const getMyResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ userId: req.user._id }).sort({ uploadedAt: -1 });
  res.json({ success: true, resumes });
});

export const downloadMyResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) throw new AppError('Resume not found', 404);

  const isOwner = resume.userId.equals(req.user._id);
  if (!isOwner && !['recruiter', 'admin'].includes(req.user.role)) {
    throw new AppError('Not authorized to access this resume', 403);
  }

  res.download(path.resolve(resume.fileUrl), resume.fileName);
});

export const deleteMyResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findById(req.params.id);
  if (!resume) throw new AppError('Resume not found', 404);
  if (!resume.userId.equals(req.user._id)) {
    throw new AppError('Not authorized to delete this resume', 403);
  }

  try {
    await fs.unlink(path.resolve(resume.fileUrl));
  } catch {
    // File may already be removed
  }

  await resume.deleteOne();
  res.json({ success: true, message: 'Resume deleted' });
});

export const getStudentDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [profile, applications, mockInterviews, sessionRegs, primaryResume] = await Promise.all([
    StudentProfile.findOne({ userId }),
    Application.find({ studentId: userId })
      .populate({ path: 'jobId', select: 'title role location workMode status', populate: { path: 'companyId', select: 'name' } })
      .sort({ appliedAt: -1 })
      .limit(5),
    MockInterview.find({ studentId: userId, status: { $in: ['requested', 'accepted', 'scheduled'] } })
      .populate('interviewerId', 'name email')
      .sort({ scheduledAt: 1 })
      .limit(5),
    SessionRegistration.find({ studentId: userId, attendanceStatus: 'registered' })
      .populate('sessionId')
      .limit(5),
    Resume.findOne({ userId, isPrimary: true }),
  ]);

  res.json({
    success: true,
    dashboard: {
      profileCompletion: profile?.profileCompletion || 0,
      savedJobsCount: profile?.savedJobs?.length || 0,
      hasPrimaryResume: Boolean(primaryResume),
      currentStreak: profile?.currentStreak || 0,
      applications,
      upcomingMockInterviews: mockInterviews,
      upcomingSessions: sessionRegs.map((r) => r.sessionId).filter(Boolean),
    },
  });
});

