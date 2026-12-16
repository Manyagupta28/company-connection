import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, index: true },
    role: { type: String, required: true, trim: true },
    jobType: { type: String, enum: ['full_time', 'internship', 'part_time', 'contract'], default: 'full_time' },
    description: { type: String, required: true },
    skills: [{ type: String, trim: true }],
    eligibility: {
      degrees: [{ type: String, trim: true }],
      branches: [{ type: String, trim: true }],
      graduationYears: [{ type: Number }],
      minCgpa: { type: Number, min: 0, max: 10, default: 0 },
    },
    location: { type: String, trim: true, default: 'Remote' },
    workMode: { type: String, enum: ['onsite', 'remote', 'hybrid'], default: 'onsite' },
    compensation: { type: String, trim: true, default: '' },
    deadline: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['draft', 'pending_approval', 'published', 'paused', 'closed', 'archived'],
      default: 'pending_approval',
      index: true,
    },
  },
  { timestamps: true }
);

export const Job = mongoose.model('Job', jobSchema);

