import SocialAccount from '../models/SocialAccount.js';
import AnalyticsMetric from '../models/AnalyticsMetric.js';
import { decrypt } from '../utils/crypto.js';
import { facebook, instagram } from './providers/meta.js';
import linkedin from './providers/linkedin.js';
import youtube from './providers/youtube.js';
import tiktok from './providers/tiktok.js';
import ga4 from './providers/ga4.js';
import searchConsole from './providers/searchConsole.js';

const providers = { facebook, instagram, linkedin, youtube, tiktok, google_analytics: ga4, search_console: searchConsole };

// These are "as of today" values and get overwritten. Everything else in `totals` is a lifetime counter,
// so we store only the growth since the previous sync (delta) as that day's number.
const SNAPSHOT = new Set(['followers', 'engagementRate']);

const utcDay = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

export async function syncAccount(id, days = 7) {
  const acc = await SocialAccount.findById(id).select('+accessToken');
  if (!acc) throw new Error('Account not found');

  try {
    const token = acc.accessToken ? decrypt(acc.accessToken) : null;
    const { daily = [], totals = null } = await providers[acc.platform](acc.trackingId, token, days);

    const ops = daily.map(({ date, metrics }) => ({
      updateOne: {
        filter: { accountId: acc._id, date: new Date(`${date}T00:00:00Z`) },
        update: { $set: { platform: acc.platform, ...Object.fromEntries(Object.entries(metrics).map(([k, v]) => [`metrics.${k}`, v])) } },
        upsert: true,
      },
    }));

    if (totals) {
      const prev = acc.lastTotals || {};
      const set = { platform: acc.platform };
      const inc = {};
      for (const [k, v] of Object.entries(totals)) {
        if (SNAPSHOT.has(k)) set[`metrics.${k}`] = v;
        else if (prev[k] != null) inc[`metrics.${k}`] = Math.max(0, v - prev[k]);
      }
      const update = { $set: set };
      if (Object.keys(inc).length) update.$inc = inc;
      ops.push({ updateOne: { filter: { accountId: acc._id, date: utcDay() }, update, upsert: true } });
      acc.lastTotals = totals;
      acc.markModified('lastTotals');
    }

    if (ops.length) await AnalyticsMetric.bulkWrite(ops);
    acc.lastSyncStatus = 'ok';
    acc.lastError = undefined;
    acc.lastSyncAt = new Date();
    await acc.save();
    return { id: acc._id, ok: true };
  } catch (err) {
    acc.lastSyncStatus = 'error';
    acc.lastError = err.message;
    acc.lastSyncAt = new Date();
    await acc.save();
    return { id: acc._id, ok: false, error: err.message };
  }
}

export async function syncAll(days = 2) {
  const accounts = await SocialAccount.find({ isActive: true }).select('_id');
  const results = [];
  for (const a of accounts) results.push(await syncAccount(a._id, days));
  return results;
}
