import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema(
  {
    roundType: {
      type: String,
      enum: ['aptitude', 'coding', 'technical', 'managerial', 'hr', 'group_discussion'],
      required: true,
    },
    description: { type: String, required: true },
    questions: [{ type: String }],
  },
  { _id: false }
);

const interviewExperienceSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
    companyName: { type: String, required: true, trim: true, index: true },
    role: { type: String, required: true, trim: true, index: true },
    interviewYear: { type: Number, required: true, index: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', index: true },
    rounds: [roundSchema],
    tips: { type: String, default: '' },
    outcome: { type: String, enum: ['selected', 'rejected', 'pending', 'prefer_not_to_say'], default: 'prefer_not_to_say' },
    moderationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    moderationNotes: { type: String, default: '' },
    helpfulVotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    reports: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        reason: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const InterviewExperience = mongoose.model('InterviewExperience', interviewExperienceSchema);

