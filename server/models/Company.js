import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    logoUrl: { type: String, default: '' },
    website: { type: String, trim: true, default: '' },
    industry: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    contactEmail: { type: String, trim: true, lowercase: true, default: '' },
    domain: { type: String, trim: true, lowercase: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'needs_more_info'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export const Company = mongoose.model('Company', companySchema);

