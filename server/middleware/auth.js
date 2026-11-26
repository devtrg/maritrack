import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { fail } from '../utils/response.js';

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return fail(res, 'Not authenticated', 401);
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) return fail(res, 'User no longer exists', 401);
    req.user = user;
    next();
  } catch {
    fail(res, 'Invalid or expired token', 401);
  }
};

export const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : fail(res, 'You do not have permission to do this', 403);
