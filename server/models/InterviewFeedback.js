import mongoose from 'mongoose';

const interviewFeedbackSchema = new mongoose.Schema(
  {
    mockInterviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MockInterview',
      required: true,
      unique: true,
    },
    ratings: {
      relevance: { type: Number, min: 1, max: 5, required: true },
      clarity: { type: Number, min: 1, max: 5, required: true },
      communication: { type: Number, min: 1, max: 5, required: true },
      technicalCorrectness: { type: Number, min: 1, max: 5, required: true },
      confidence: { type: Number, min: 1, max: 5, required: true },
    },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    recommendedTopics: [{ type: String }],
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const InterviewFeedback = mongoose.model('InterviewFeedback', interviewFeedbackSchema);

