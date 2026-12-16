import { Badge, UserBadge, UserPoint, ActivityLog, StudentProfile } from '../models/index.js';
import { createNotification } from './notificationService.js';

export const POINT_RULES = {
  PROFILE_COMPLETE: 50,
  QUIZ_COMPLETED: 20,
  MOCK_INTERVIEW_COMPLETED: 40,
  SESSION_ATTENDED: 30,
  EXPERIENCE_APPROVED: 35,
  QUESTION_APPROVED: 25,
};

export const DEFAULT_BADGES = [
  {
    code: 'FIRST_QUIZ',
    name: 'Quiz Starter',
    description: 'Completed your first Question Bank practice quiz.',
    criteria: 'Complete 1 practice quiz',
    icon: 'Target',
  },
  {
    code: 'PROFILE_READY',
    name: 'Placement Ready Profile',
    description: 'Reached 100% student profile completion.',
    criteria: 'Complete 100% of student profile',
    icon: 'UserCheck',
  },
  {
    code: 'STREAK_5',
    name: '5-Day Learning Streak',
    description: 'Maintained consistent preparation for 5 consecutive days.',
    criteria: 'Reach a 5-day activity streak',
    icon: 'Flame',
  },
  {
    code: 'MOCK_PRO',
    name: 'Mock Interview Pro',
    description: 'Completed a mock interview with a mentor.',
    criteria: 'Complete 1 mock interview',
    icon: 'Video',
  },
  {
    code: 'CONTRIBUTOR',
    name: 'Community Contributor',
    description: 'Had an interview experience or question approved.',
    criteria: '1 approved experience or question',
    icon: 'Sparkles',
  },
];

export const ensureDefaultBadges = async () => {
  for (const badge of DEFAULT_BADGES) {
    await Badge.updateOne({ code: badge.code }, { $setOnInsert: badge }, { upsert: true });
  }
};

const updateStreak = async (userId) => {
  const profile = await StudentProfile.findOne({ userId });
  if (!profile) return null;

  const today = new Date();
  const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const last = profile.lastActivityDate
    ? new Date(
        profile.lastActivityDate.getFullYear(),
        profile.lastActivityDate.getMonth(),
        profile.lastActivityDate.getDate()
      )
    : null;

  if (!last) {
    profile.currentStreak = 1;
  } else {
    const diffDays = Math.round((todayDay - last) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      profile.currentStreak += 1;
    } else if (diffDays > 1) {
      profile.currentStreak = 1;
    }
  }

  profile.longestStreak = Math.max(profile.longestStreak || 0, profile.currentStreak);
  profile.lastActivityDate = today;
  await profile.save();
  return profile;
};

const grantBadgeIfEligible = async (userId, code) => {
  const badge = await Badge.findOne({ code });
  if (!badge) return;
  try {
    await UserBadge.create({ userId, badgeId: badge._id });
    await createNotification({
      userId,
      title: `Badge Unlocked: ${badge.name}`,
      message: badge.description,
      type: 'gamification',
      link: '/student/progress',
    });
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
};

export const awardPoints = async ({ userId, reason, referenceId, details = '' }) => {
  const points = POINT_RULES[reason];
  if (!points || !userId || !referenceId) return { awarded: false };

  try {
    await UserPoint.create({
      userId,
      points,
      reason,
      referenceId: String(referenceId),
    });
  } catch (err) {
    if (err.code === 11000) {
      return { awarded: false, duplicate: true };
    }
    throw err;
  }

  await ActivityLog.create({
    userId,
    action: reason,
    details: details || `Earned ${points} points for ${reason}`,
    metadata: { points, referenceId },
  });

  const profile = await updateStreak(userId);
  await ensureDefaultBadges();

  if (reason === 'QUIZ_COMPLETED') await grantBadgeIfEligible(userId, 'FIRST_QUIZ');
  if (reason === 'PROFILE_COMPLETE') await grantBadgeIfEligible(userId, 'PROFILE_READY');
  if (reason === 'MOCK_INTERVIEW_COMPLETED') await grantBadgeIfEligible(userId, 'MOCK_PRO');
  if (reason === 'EXPERIENCE_APPROVED' || reason === 'QUESTION_APPROVED') {
    await grantBadgeIfEligible(userId, 'CONTRIBUTOR');
  }
  if (profile && profile.currentStreak >= 5) {
    await grantBadgeIfEligible(userId, 'STREAK_5');
  }

  return { awarded: true, points };
};

