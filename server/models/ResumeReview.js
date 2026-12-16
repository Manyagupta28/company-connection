import mongoose from 'mongoose';

const resumeReviewSchema = new mongoose.Schema(
  {
    resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
    score: { type: Number, min: 0, max: 100, required: true },
    summary: { type: String, default: '' },
    strengths: [{ type: String }],
    issues: [{ type: String }],
    suggestions: [
      {
        section: String,
        advice: String,
        missingKeywords: [String],
      },
    ],
  },
  { timestamps: true }
);

export const ResumeReview = mongoose.model('ResumeReview', resumeReviewSchema);

