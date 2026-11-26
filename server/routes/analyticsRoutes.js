import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { overview } from '../controllers/analyticsController.js';

export default Router().get('/overview', protect, authorize('admin', 'marketing'), overview);
