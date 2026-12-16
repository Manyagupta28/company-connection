import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    techStack: [{ type: String, trim: true }],
    link: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const studentProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    college: { type: String, trim: true, default: '' },
    course: { type: String, trim: true, default: '' },
    branch: { type: String, trim: true, default: '' },
    semester: { type: Number, min: 1, max: 12 },
    graduationYear: { type: Number, min: 2000, max: 2040 },
    marks: {
      cgpa: { type: Number, min: 0, max: 10, default: 0 },
      percentage: { type: Number, min: 0, max: 100, default: 0 },
    },
    skills: [{ type: String, trim: true }],
    projects: [projectSchema],
    location: { type: String, trim: true, default: '' },
    preferences: {
      roles: [{ type: String, trim: true }],
      locations: [{ type: String, trim: true }],
      workMode: { type: String, enum: ['any', 'onsite', 'remote', 'hybrid'], default: 'any' },
    },
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
    profileCompletion: { type: Number, min: 0, max: 100, default: 0 },
    showOnLeaderboard: { type: Boolean, default: true },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActivityDate: { type: Date, default: null },
  },
  { timestamps: true }
);

export const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);

