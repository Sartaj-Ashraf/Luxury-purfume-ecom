import { Router } from 'express';
import {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAllProductsAdmin,
  toggleProductStatus,
  getAllReviews,
  deleteReview,
  createCoupon,
  getAllCoupons,
  updateCoupon,
  deleteCoupon
} from '../controllers/adminController';
import { protect, adminOnly, superAdminOnly } from '../middleware/auth';
import { validateCoupon } from '../middleware/validator';

const router = Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/role', superAdminOnly, updateUserRole);
router.delete('/users/:id', superAdminOnly, deleteUser);
router.get('/products', getAllProductsAdmin);
router.put('/products/:id/toggle', toggleProductStatus);
router.get('/reviews', getAllReviews);
router.delete('/reviews/:productId/:reviewId', deleteReview);
router.post('/coupons', validateCoupon, createCoupon);
router.get('/coupons', getAllCoupons);
router.put('/coupons/:id', validateCoupon, updateCoupon);
router.delete('/coupons/:id', deleteCoupon);

export default router;
