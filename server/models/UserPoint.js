import mongoose from 'mongoose';

const userPointSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    points: { type: Number, required: true },
    reason: { type: String, required: true },
    referenceId: { type: String, required: true },
  },
  { timestamps: true }
);

userPointSchema.index({ userId: 1, reason: 1, referenceId: 1 }, { unique: true });

export const UserPoint = mongoose.model('UserPoint', userPointSchema);

