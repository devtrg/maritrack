import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { ok, fail } from '../utils/response.js';

const schema = z.object({ email: z.string().email(), password: z.string().min(6) });

export const login = async (req, res, next) => {
  try {
    const { email, password } = schema.parse(req.body);
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) return fail(res, 'Wrong email or password', 401);
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    ok(res, { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } }, 'Logged in');
  } catch (e) { next(e); }
};
