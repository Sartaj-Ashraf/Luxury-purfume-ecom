import { Router } from 'express';
import {
  trackEvent,
  getAnalyticsDashboard,
  getProductAnalytics,
  getRecommendations
} from '../controllers/analyticsController';
import { protect, adminOnly } from '../middleware/auth';

const router = Router();

router.post('/track', trackEvent);
router.get('/dashboard', protect, adminOnly, getAnalyticsDashboard);
router.get('/products', protect, adminOnly, getProductAnalytics);
router.get('/recommendations', protect, getRecommendations);

export default router;
