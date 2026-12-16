import { Job, StudentProfile, Resume, Recommendation } from '../models/index.js';
import { evaluateJobEligibility, compareSkills } from '../utils/eligibility.js';
import { generateRecommendationGuidance } from './geminiService.js';

export const refreshStudentRecommendations = async (userId) => {
  const [profile, primaryResume, jobs] = await Promise.all([
    StudentProfile.findOne({ userId }),
    Resume.findOne({ userId, isPrimary: true }).sort({ uploadedAt: -1 }),
    Job.find({ status: 'published', deadline: { $gte: new Date() } }).populate('companyId', 'name logoUrl'),
  ]);

  const combinedSkills = Array.from(
    new Set([...(profile?.skills || []), ...(primaryResume?.extractedSections?.skills || [])])
  );

  const scoredJobs = jobs.map((job) => {
    const { isEligible, reasons: eligReasons } = evaluateJobEligibility(profile, job);
    const { matchedSkills, missingSkills } = compareSkills(combinedSkills, job.skills || []);
    const totalSkills = (job.skills || []).length;
    const skillRatio = totalSkills > 0 ? matchedSkills.length / totalSkills : 0.6;
    const prefMatch =
      profile?.preferences?.workMode &&
      profile.preferences.workMode !== 'any' &&
      profile.preferences.workMode === job.workMode
        ? 10
        : 0;

    const baseScore = Math.round((isEligible ? 40 : 15) + skillRatio * 50 + prefMatch);
    const matchScore = Math.min(100, Math.max(5, baseScore));

    return { job, isEligible, eligReasons, matchedSkills, missingSkills, matchScore };
  });

  scoredJobs.sort((a, b) => b.matchScore - a.matchScore);
  const topJobs = scoredJobs.slice(0, 8);

  const results = [];
  for (let i = 0; i < topJobs.length; i += 1) {
    const item = topJobs[i];
    // Call Gemini AI for the top 4 recommendations to stay responsive and within quotas
    const aiGuidance =
      i < 4
        ? await generateRecommendationGuidance({
            studentSkills: combinedSkills,
            jobTitle: item.job.title,
            missingSkills: item.missingSkills,
            isEligible: item.isEligible,
          })
        : {
            reasons: item.eligReasons,
            suggestedActions:
              item.missingSkills.length > 0
                ? [`Build familiarity with ${item.missingSkills.slice(0, 3).join(', ')}.`]
                : ['Practice relevant interview questions in the Question Bank.'],
            recommendedTopics: ['dsa', 'programming', 'hr'],
          };

    const doc = await Recommendation.findOneAndUpdate(
      { userId, jobId: item.job._id },
      {
        $set: {
          matchScore: item.matchScore,
          isEligible: item.isEligible,
          eligibilityNotes: item.eligReasons,
          matchedSkills: item.matchedSkills,
          missingSkills: item.missingSkills,
          reasons: [...item.eligReasons, ...aiGuidance.reasons].slice(0, 4),
          suggestedActions: aiGuidance.suggestedActions,
          recommendedTopics: aiGuidance.recommendedTopics,
          generatedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );
    results.push(doc);
  }

  return results;
};

