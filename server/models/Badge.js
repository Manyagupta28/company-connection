import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    criteria: { type: String, required: true },
    icon: { type: String, default: 'Award' },
  },
  { timestamps: true }
);

export const Badge = mongoose.model('Badge', badgeSchema);

