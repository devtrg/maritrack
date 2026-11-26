import mongoose from 'mongoose';
import { PLATFORMS } from './SocialAccount.js';

const num = { type: Number, default: 0 };

const schema = new mongoose.Schema({
  platform: { type: String, enum: PLATFORMS, required: true },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: 'SocialAccount', required: true },
  date: { type: Date, required: true }, // always UTC midnight
  metrics: {
    views: num, likes: num, comments: num, shares: num,
    followers: num, clicks: num, sessions: num, engagementRate: num,
  },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // null = automated sync
});

schema.index({ accountId: 1, date: 1 }, { unique: true });
schema.index({ platform: 1, date: 1 });

export default mongoose.model('AnalyticsMetric', schema);
