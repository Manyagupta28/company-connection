import { MockInterview, InterviewFeedback, EmployeeProfile } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { awardPoints } from '../services/gamificationService.js';

export const getVerifiedMentors = asyncHandler(async (req, res) => {
  const mentors = await EmployeeProfile.find({
    verificationStatus: 'approved',
    employeeType: { $in: ['mentor', 'interviewer'] },
  }).populate('userId', 'name email');

  res.json({ success: true, mentors });
});

export const requestMockInterview = asyncHandler(async (req, res) => {
  const { interviewerId, role, interviewType = 'technical', scheduledAt, notes = '' } = req.body;

  const emp = await EmployeeProfile.findOne({ userId: interviewerId, verificationStatus: 'approved' });
  if (!emp) throw new AppError('Selected interviewer is not a verified mentor', 400);

  const interview = await MockInterview.create({
    studentId: req.user._id,
    interviewerId,
    role,
    interviewType,
    scheduledAt,
    notes,
    status: 'requested',
  });

  await createNotification({
    userId: interviewerId,
    title: 'New Mock Interview Request',
    message: `${req.user.name} requested a ${interviewType} mock interview for ${role}.`,
    type: 'mock_interview',
    link: '/mentor/mock-interviews',
  });

  res.status(201).json({ success: true, interview });
});

export const getMyMockInterviews = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'student'
      ? { studentId: req.user._id }
      : req.user.role === 'admin'
      ? {}
      : { interviewerId: req.user._id };

  const interviews = await MockInterview.find(filter)
    .populate('studentId', 'name email')
    .populate('interviewerId', 'name email')
    .sort({ scheduledAt: -1 });

  res.json({ success: true, interviews });
});

export const respondToMockInterview = asyncHandler(async (req, res) => {
  const { status, meetingLink, scheduledAt } = req.body;
  const interview = await MockInterview.findById(req.params.id);
  if (!interview) throw new AppError('Mock interview not found', 404);

  if (!interview.interviewerId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Only the assigned interviewer can respond', 403);
  }
  if (!['accepted', 'scheduled', 'cancelled'].includes(status)) {
    throw new AppError('Invalid response status', 400);
  }

  interview.status = status;
  if (meetingLink !== undefined) interview.meetingLink = meetingLink;
  if (scheduledAt !== undefined) interview.scheduledAt = scheduledAt;
  await interview.save();

  await createNotification({
    userId: interview.studentId,
    title: `Mock Interview ${status}`,
    message: `Your mock interview for ${interview.role} was marked ${status}.`,
    type: 'mock_interview',
    link: '/mock-interviews',
  });

  res.json({ success: true, interview });
});

export const updateMockInterviewStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const interview = await MockInterview.findById(req.params.id);
  if (!interview) throw new AppError('Mock interview not found', 404);

  const isStudent = interview.studentId.equals(req.user._id);
  const isInterviewer = interview.interviewerId.equals(req.user._id);

  if (isStudent && status === 'cancelled') {
    interview.status = 'cancelled';
  } else if ((isInterviewer || req.user.role === 'admin') && ['completed', 'no_show', 'cancelled'].includes(status)) {
    interview.status = status;
  } else {
    throw new AppError('Not authorized for this status change', 403);
  }

  await interview.save();
  res.json({ success: true, interview });
});

export const submitMockFeedback = asyncHandler(async (req, res) => {
  const { ratings, strengths = [], improvements = [], recommendedTopics = [], notes = '' } = req.body;
  const interview = await MockInterview.findById(req.params.id);
  if (!interview) throw new AppError('Mock interview not found', 404);

  if (!interview.interviewerId.equals(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Only the assigned interviewer can submit feedback', 403);
  }

  const feedback = await InterviewFeedback.findOneAndUpdate(
    { mockInterviewId: interview._id },
    { $set: { ratings, strengths, improvements, recommendedTopics, notes } },
    { upsert: true, new: true, runValidators: true }
  );

  interview.status = 'completed';
  await interview.save();

  await awardPoints({
    userId: interview.studentId,
    reason: 'MOCK_INTERVIEW_COMPLETED',
    referenceId: interview._id.toString(),
    details: `Completed ${interview.interviewType} mock interview for ${interview.role}`,
  });

  await createNotification({
    userId: interview.studentId,
    title: 'Mock Interview Feedback Ready',
    message: `Feedback for your ${interview.role} mock interview is now available.`,
    type: 'mock_interview',
    link: '/mock-interviews',
  });

  res.status(201).json({ success: true, feedback });
});

export const getMockFeedback = asyncHandler(async (req, res) => {
  const interview = await MockInterview.findById(req.params.id);
  if (!interview) throw new AppError('Mock interview not found', 404);

  const allowed =
    interview.studentId.equals(req.user._id) ||
    interview.interviewerId.equals(req.user._id) ||
    req.user.role === 'admin';
  if (!allowed) {
    throw new AppError('Feedback is private to the student, interviewer, and admin', 403);
  }

  const feedback = await InterviewFeedback.findOne({ mockInterviewId: interview._id });
  res.json({ success: true, feedback: feedback || null });
});

