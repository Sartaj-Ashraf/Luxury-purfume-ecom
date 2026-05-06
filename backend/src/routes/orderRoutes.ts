import { Router } from 'express';
import {
  createPaymentOrder,
  verifyPayment,
  getOrders,
  getOrder,
  cancelOrder,
  requestReturn,
  razorpayWebhook,
  getAllOrders,
  updateOrderStatus
} from '../controllers/orderController';
import { protect, adminOnly } from '../middleware/auth';
import { validateOrder } from '../middleware/validator';
import { paymentLimiter } from '../middleware/rateLimit';

const router = Router();

// Public webhook
router.post('/webhook', razorpayWebhook);

// Protected routes
router.use(protect);

router.post('/create-payment', paymentLimiter, validateOrder, createPaymentOrder);
router.post('/verify-payment', verifyPayment);
router.get('/', getOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);
router.post('/:id/return', requestReturn);

// Admin routes
router.get('/admin/all', adminOnly, getAllOrders);
router.put('/admin/:id/status', adminOnly, updateOrderStatus);

export default router;
