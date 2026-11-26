import { fail } from '../utils/response.js';

export const notFound = (req, res) => fail(res, `Route not found: ${req.originalUrl}`, 404);

export const errorHandler = (err, req, res, _next) => {
  console.error(err);
  if (err.name === 'ZodError') return fail(res, err.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; '), 400);
  if (err.code === 11000) return fail(res, 'This account is already being tracked', 409);
  fail(res, err.message || 'Server error', err.status || 500);
};
