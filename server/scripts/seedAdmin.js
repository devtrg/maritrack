import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

await mongoose.connect(process.env.MONGO_URI);
const email = process.argv[2] || 'tracker@theremotegroup.com';
const password = process.argv[3] || 'S+0pth3w3dD!ng6;!!!,';
if (!(await User.findOne({ email }))) {
  await User.create({ name: 'Admin', email, password, role: 'admin', department: 'Marketing' });
  console.log(`Created admin ${email} / ${password} - change the password!`);
} else console.log('User already exists');
await mongoose.disconnect();
