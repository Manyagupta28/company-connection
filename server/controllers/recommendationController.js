import { Recommendation } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/asyncHandler.js';
import { refreshStudentRecommendations } from '../services/recommendationService.js';

export const getRecommendations = asyncHandler(async (req, res) => {
  let recommendations = await Recommendation.find({ userId: req.user._id })
    .populate({
      path: 'jobId',
      select: 'title role location workMode compensation deadline status companyId',
      populate: { path: 'companyId', select: 'name logoUrl' },
    })
    .sort({ matchScore: -1 });

  if (recommendations.length === 0) {
    await refreshStudentRecommendations(req.user._id);
    recommendations = await Recommendation.find({ userId: req.user._id })
      .populate({
        path: 'jobId',
        select: 'title role location workMode compensation deadline status companyId',
        populate: { path: 'companyId', select: 'name logoUrl' },
      })
      .sort({ matchScore: -1 });
  }

  res.json({ success: true, recommendations });
});

export const refreshRecommendations = asyncHandler(async (req, res) => {
  await refreshStudentRecommendations(req.user._id);
  const recommendations = await Recommendation.find({ userId: req.user._id })
    .populate({
      path: 'jobId',
      select: 'title role location workMode compensation deadline status companyId',
      populate: { path: 'companyId', select: 'name logoUrl' },
    })
    .sort({ matchScore: -1 });

  res.json({ success: true, recommendations });
});

export const submitRecommendationFeedback = asyncHandler(async (req, res) => {
  const { feedback } = req.body;
  if (!['useful', 'not_useful'].includes(feedback)) {
    throw new AppError('Feedback must be useful or not_useful', 400);
  }
  const rec = await Recommendation.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: { feedback } },
    { new: true }
  );
  if (!rec) throw new AppError('Recommendation not found', 404);
  res.json({ success: true, recommendation: rec });
});

