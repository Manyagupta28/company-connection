import mongoose from 'mongoose';

const mockInterviewSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    interviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, required: true, trim: true },
    interviewType: {
      type: String,
      enum: ['technical', 'hr', 'behavioural', 'role_specific'],
      default: 'technical',
    },
    scheduledAt: { type: Date, required: true },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'scheduled', 'completed', 'cancelled', 'no_show'],
      default: 'requested',
    },
    meetingLink: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const MockInterview = mongoose.model('MockInterview', mockInterviewSchema);

