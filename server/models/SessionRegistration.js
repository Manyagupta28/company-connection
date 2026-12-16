import mongoose from 'mongoose';

const sessionRegistrationSchema = new mongoose.Schema(
  {
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'LiveSession', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    attendanceStatus: {
      type: String,
      enum: ['registered', 'attended', 'absent', 'cancelled'],
      default: 'registered',
    },
    registeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

sessionRegistrationSchema.index({ sessionId: 1, studentId: 1 }, { unique: true });

export const SessionRegistration = mongoose.model('SessionRegistration', sessionRegistrationSchema);

