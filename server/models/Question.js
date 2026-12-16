import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    type: { type: String, enum: ['mcq', 'subjective', 'coding'], default: 'mcq' },
    options: [{ type: String }],
    correctAnswer: { type: String, required: true },
    explanation: { type: String, default: '' },
    category: {
      type: String,
      enum: ['programming', 'dsa', 'dbms', 'sql', 'oop', 'os', 'networking', 'aptitude', 'hr'],
      required: true,
      index: true,
    },
    topic: { type: String, trim: true, default: 'General', index: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', index: true },
    tags: [{ type: String, trim: true }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'approved', 'archived'], default: 'pending', index: true },
  },
  { timestamps: true }
);

export const Question = mongoose.model('Question', questionSchema);

