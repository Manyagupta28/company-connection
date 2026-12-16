import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    parsedText: { type: String, default: '' },
    extractedSections: {
      education: { type: String, default: '' },
      skills: [{ type: String }],
      projects: { type: String, default: '' },
      experience: { type: String, default: '' },
      certifications: { type: String, default: '' },
    },
    isPrimary: { type: Boolean, default: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Resume = mongoose.model('Resume', resumeSchema);

