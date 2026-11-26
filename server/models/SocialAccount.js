import mongoose from 'mongoose';

export const PLATFORMS = ['facebook', 'instagram', 'linkedin', 'youtube', 'tiktok', 'google_analytics', 'search_console'];

const schema = new mongoose.Schema({
  platform: { type: String, enum: PLATFORMS, required: true },
  label: { type: String, required: true, trim: true },        // e.g. "Main FB Page"
  trackingId: { type: String, required: true, trim: true },   // Page ID / IG user ID / Channel ID / GA4 property ID ...
  accessToken: { type: String, select: false },               // AES-encrypted, never returned by the API
  isActive: { type: Boolean, default: true },
  lastSyncAt: Date,
  lastSyncStatus: { type: String, enum: ['never', 'ok', 'error'], default: 'never' },
  lastError: String,
  lastTotals: mongoose.Schema.Types.Mixed,                    // last lifetime snapshot, used to compute daily deltas
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
});

schema.index({ platform: 1, trackingId: 1 }, { unique: true });

export default mongoose.model('SocialAccount', schema);
