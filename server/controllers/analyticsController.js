import { z } from 'zod';
import mongoose from 'mongoose';
import AnalyticsMetric from '../models/AnalyticsMetric.js';
import { PLATFORMS } from '../models/SocialAccount.js';
import { ok } from '../utils/response.js';

const query = z.object({
  range: z.enum(['day', 'week', 'month', 'year']).default('day'), // bucket size
  from: z.string().optional(),
  to: z.string().optional(),
  platform: z.enum(PLATFORMS).optional(),
  accountId: z.string().optional(),
});

const DEFAULT_SPAN_DAYS = { day: 30, week: 84, month: 365, year: 1095 };
const FLOWS = ['views', 'likes', 'comments', 'shares', 'clicks', 'sessions'];

export const overview = async (req, res, next) => {
  try {
    const q = query.parse(req.query);
    const to = q.to ? new Date(q.to) : new Date();
    const from = q.from ? new Date(q.from) : new Date(to.getTime() - DEFAULT_SPAN_DAYS[q.range] * 86400000);

    const match = { date: { $gte: from, $lte: to } };
    if (q.platform) match.platform = q.platform;
    if (q.accountId) match.accountId = new mongoose.Types.ObjectId(q.accountId);

    const sums = Object.fromEntries(FLOWS.map((f) => [f, { $sum: `$metrics.${f}` }]));
    const sumsStage2 = Object.fromEntries(FLOWS.map((f) => [f, { $sum: `$${f}` }]));

    const rows = await AnalyticsMetric.aggregate([
      { $match: match },
      { $sort: { date: 1 } },
      { $addFields: { bucket: { $dateTrunc: { date: '$date', unit: q.range, startOfWeek: 'monday' } } } },
      // 1) per account per bucket: add up flows, take the latest follower count
      { $group: {
          _id: { bucket: '$bucket', platform: '$platform', accountId: '$accountId' },
          ...sums,
          followers: { $last: '$metrics.followers' },
          engagementRate: { $avg: '$metrics.engagementRate' },
      } },
      // 2) per platform per bucket: combine accounts
      { $group: {
          _id: { bucket: '$_id.bucket', platform: '$_id.platform' },
          ...sumsStage2,
          followers: { $sum: '$followers' },
          engagementRate: { $avg: '$engagementRate' },
      } },
      { $sort: { '_id.bucket': 1 } },
      { $project: { _id: 0, bucket: '$_id.bucket', platform: '$_id.platform', views: 1, likes: 1, comments: 1, shares: 1, clicks: 1, sessions: 1, followers: 1, engagementRate: { $round: ['$engagementRate', 2] } } },
    ]);

    // totals per platform + overall (rows are sorted by bucket, so the last followers value wins)
    const byPlatform = {};
    for (const r of rows) {
      const t = (byPlatform[r.platform] ||= { ...Object.fromEntries(FLOWS.map((f) => [f, 0])), followers: 0, _er: [] });
      FLOWS.forEach((f) => (t[f] += r[f]));
      t.followers = r.followers;
      if (r.engagementRate) t._er.push(r.engagementRate);
    }
    const overall = { ...Object.fromEntries(FLOWS.map((f) => [f, 0])), followers: 0 };
    for (const t of Object.values(byPlatform)) {
      t.engagementRate = t._er.length ? +(t._er.reduce((a, b) => a + b, 0) / t._er.length).toFixed(2) : 0;
      delete t._er;
      FLOWS.forEach((f) => (overall[f] += t[f]));
      overall.followers += t.followers;
    }

    ok(res, { range: q.range, from, to, rows, totals: { overall, byPlatform } });
  } catch (e) { next(e); }
};
