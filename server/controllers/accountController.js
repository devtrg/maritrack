import { z } from 'zod';
import SocialAccount, { PLATFORMS } from '../models/SocialAccount.js';
import AnalyticsMetric from '../models/AnalyticsMetric.js';
import { encrypt } from '../utils/crypto.js';
import { syncAccount, syncAll } from '../services/syncService.js';
import { ok, fail } from '../utils/response.js';

const createSchema = z.object({
  platform: z.enum(PLATFORMS),
  label: z.string().min(1).max(80),
  trackingId: z.string().min(1).max(200),
  accessToken: z.string().optional(),
});
const updateSchema = createSchema.partial().extend({ isActive: z.boolean().optional() });

export const listAccounts = async (req, res, next) => {
  try { ok(res, await SocialAccount.find().sort({ platform: 1, label: 1 })); } catch (e) { next(e); }
};

export const createAccount = async (req, res, next) => {
  try {
    const { accessToken, ...body } = createSchema.parse(req.body);
    const acc = await SocialAccount.create({
      ...body, createdBy: req.user._id,
      ...(accessToken ? { accessToken: encrypt(accessToken) } : {}),
    });
    const sync = await syncAccount(acc._id, 30); // first pull, backfills where the platform allows
    ok(res, { account: await SocialAccount.findById(acc._id), sync },
      sync.ok ? 'Account added and synced' : `Account added, but first sync failed: ${sync.error}`, 201);
  } catch (e) { next(e); }
};

export const updateAccount = async (req, res, next) => {
  try {
    const { accessToken, ...body } = updateSchema.parse(req.body);
    const update = { ...body, ...(accessToken ? { accessToken: encrypt(accessToken) } : {}) };
    const acc = await SocialAccount.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!acc) return fail(res, 'Account not found', 404);
    ok(res, acc, 'Account updated');
  } catch (e) { next(e); }
};

export const deleteAccount = async (req, res, next) => {
  try {
    const acc = await SocialAccount.findByIdAndDelete(req.params.id);
    if (!acc) return fail(res, 'Account not found', 404);
    await AnalyticsMetric.deleteMany({ accountId: acc._id });
    ok(res, null, 'Account and its data removed');
  } catch (e) { next(e); }
};

export const syncOne = async (req, res, next) => {
  try {
    const result = await syncAccount(req.params.id, 30);
    result.ok ? ok(res, result, 'Synced') : fail(res, result.error, 502, result);
  } catch (e) { next(e); }
};

export const syncEverything = async (req, res, next) => {
  try { ok(res, await syncAll(7), 'Sync finished'); } catch (e) { next(e); }
};
