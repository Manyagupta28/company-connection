import mongoose from 'mongoose';

const employeeProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    designation: { type: String, trim: true, default: '' },
    organization: { type: String, trim: true, default: '' },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
    experienceYears: { type: Number, min: 0, max: 60, default: 0 },
    expertise: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    employeeType: {
      type: [String],
      enum: ['mentor', 'interviewer', 'session_host', 'contributor', 'coordinator', 'recruiter'],
      default: ['mentor'],
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'approved', 'rejected', 'needs_more_info'],
      default: 'unverified',
    },
    bio: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export const EmployeeProfile = mongoose.model('EmployeeProfile', employeeProfileSchema);

