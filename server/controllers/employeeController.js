import {
  EmployeeProfile,
  MockInterview,
  LiveSession,
  Question,
  InterviewExperience,
  User,
} from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getEmployeeProfile = asyncHandler(async (req, res) => {
  let profile = await EmployeeProfile.findOne({ userId: req.user._id }).populate('companyId', 'name verificationStatus');
  if (!profile) {
    profile = await EmployeeProfile.create({ userId: req.user._id });
  }
  res.json({ success: true, profile });
});

export const updateEmployeeProfile = asyncHandler(async (req, res) => {
  const { name, phone, designation, organization, experienceYears, expertise, skills, employeeType, bio } = req.body;

  if (name || phone !== undefined) {
    await User.findByIdAndUpdate(req.user._id, {
      ...(name && { name }),
      ...(phone !== undefined && { phone }),
    });
  }

  let profile = await EmployeeProfile.findOne({ userId: req.user._id });
  if (!profile) {
    profile = new EmployeeProfile({ userId: req.user._id });
  }

  if (designation !== undefined) profile.designation = designation;
  if (organization !== undefined) profile.organization = organization;
  if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
  if (expertise !== undefined) profile.expertise = expertise;
  if (skills !== undefined) profile.skills = skills;
  if (employeeType !== undefined) profile.employeeType = employeeType;
  if (bio !== undefined) profile.bio = bio;

  await profile.save();
  res.json({ success: true, profile });
});

export const getEmployeeDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [profile, mockInterviews, sessions, questionsCount, experiencesCount] = await Promise.all([
    EmployeeProfile.findOne({ userId }).populate('companyId', 'name verificationStatus'),
    MockInterview.find({ interviewerId: userId })
      .populate('studentId', 'name email')
      .sort({ scheduledAt: 1 })
      .limit(10),
    LiveSession.find({ hostId: userId }).sort({ startTime: 1 }).limit(10),
    Question.countDocuments({ createdBy: userId }),
    InterviewExperience.countDocuments({ authorId: userId }),
  ]);

  res.json({
    success: true,
    dashboard: {
      verificationStatus: profile?.verificationStatus || 'unverified',
      company: profile?.companyId || null,
      upcomingMockInterviews: mockInterviews,
      hostedSessions: sessions,
      contributions: { questionsCount, experiencesCount },
    },
  });
});

