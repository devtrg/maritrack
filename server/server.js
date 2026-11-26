import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import { notFound, errorHandler } from './middleware/error.js';
import { syncAll } from './services/syncService.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use(notFound);
app.use(errorHandler);

await connectDB();

// Pull fresh numbers every day at 02:00 server time
cron.schedule('0 2 * * *', () => syncAll(2).then((r) => console.log('Daily sync', r)).catch(console.error));

app.listen(process.env.PORT || 5000, () => console.log(`API running on :${process.env.PORT || 5000}`));
