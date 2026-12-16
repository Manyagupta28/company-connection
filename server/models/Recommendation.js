import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    matchScore: { type: Number, min: 0, max: 100, required: true },
    isEligible: { type: Boolean, default: true },
    eligibilityNotes: [{ type: String }],
    matchedSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    reasons: [{ type: String }],
    suggestedActions: [{ type: String }],
    recommendedTopics: [{ type: String }],
    generatedAt: { type: Date, default: Date.now },
    feedback: { type: String, enum: ['useful', 'not_useful', null], default: null },
  },
  { timestamps: true }
);

recommendationSchema.index({ userId: 1, jobId: 1 }, { unique: true });

export const Recommendation = mongoose.model('Recommendation', recommendationSchema);

