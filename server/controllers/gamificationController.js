import {
  UserPoint,
  Badge,
  UserBadge,
  ActivityLog,
  StudentProfile,
  QuizAttempt,
  MockInterview,
  SessionRegistration,
} from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ensureDefaultBadges } from '../services/gamificationService.js';

export const getStudentProgress = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  await ensureDefaultBadges();

  const [pointsDocs, allBadges, earnedBadges, profile, activities, quizCount, mockCount, sessionCount] =
    await Promise.all([
      UserPoint.find({ userId }),
      Badge.find({}),
      UserBadge.find({ userId }).populate('badgeId'),
      StudentProfile.findOne({ userId }),
      ActivityLog.find({ userId }).sort({ createdAt: -1 }).limit(15),
      QuizAttempt.countDocuments({ userId }),
      MockInterview.countDocuments({ studentId: userId, status: 'completed' }),
      SessionRegistration.countDocuments({ studentId: userId, attendanceStatus: 'attended' }),
    ]);

  const totalPoints = pointsDocs.reduce((sum, p) => sum + p.points, 0);
  const earnedIds = new Set(earnedBadges.map((eb) => eb.badgeId?._id?.toString()));

  const badges = allBadges.map((b) => ({
    ...b.toObject(),
    earned: earnedIds.has(b._id.toString()),
    earnedAt: earnedBadges.find((eb) => eb.badgeId?._id?.equals(b._id))?.earnedAt || null,
  }));

  res.json({
    success: true,
    progress: {
      totalPoints,
      currentStreak: profile?.currentStreak || 0,
      longestStreak: profile?.longestStreak || 0,
      showOnLeaderboard: profile?.showOnLeaderboard ?? true,
      stats: {
        quizzesCompleted: quizCount,
        mockInterviewsCompleted: mockCount,
        sessionsAttended: sessionCount,
      },
      badges,
      activities,
    },
  });
});

export const updateLeaderboardPrivacy = asyncHandler(async (req, res) => {
  const { showOnLeaderboard } = req.body;
  const profile = await StudentProfile.findOneAndUpdate(
    { userId: req.user._id },
    { $set: { showOnLeaderboard: Boolean(showOnLeaderboard) } },
    { new: true }
  );
  res.json({ success: true, showOnLeaderboard: profile?.showOnLeaderboard });
});

export const getLeaderboard = asyncHandler(async (req, res) => {
  const visibleProfiles = await StudentProfile.find({ showOnLeaderboard: true })
    .populate('userId', 'name')
    .select('userId college currentStreak');

  const visibleIds = visibleProfiles.map((p) => p.userId?._id).filter(Boolean);
  const pointAgg = await UserPoint.aggregate([
    { $match: { userId: { $in: visibleIds } } },
    { $group: { _id: '$userId', totalPoints: { $sum: '$points' } } },
  ]);

  const pointMap = new Map(pointAgg.map((p) => [p._id.toString(), p.totalPoints]));
  const leaderboard = visibleProfiles
    .map((p) => ({
      userId: p.userId._id,
      name: p.userId.name,
      college: p.college || 'Student',
      currentStreak: p.currentStreak || 0,
      totalPoints: pointMap.get(p.userId._id.toString()) || 0,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, 20);

  res.json({ success: true, leaderboard });
});

