import mongoose from 'mongoose';

const liveSessionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionType: {
      type: String,
      enum: ['pre_placement_talk', 'technical_workshop', 'mock_gd', 'doubt_clearing'],
      default: 'technical_workshop',
    },
    topic: { type: String, trim: true, default: '' },
    startTime: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 60, min: 10, max: 480 },
    capacity: { type: Number, default: 100, min: 1 },
    meetingLink: { type: String, default: '' },
    resources: [{ title: String, url: String }],
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'live', 'completed', 'cancelled'],
      default: 'scheduled',
      index: true,
    },
  },
  { timestamps: true }
);

export const LiveSession = mongoose.model('LiveSession', liveSessionSchema);

