import { Router } from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateInventory,
  checkAvailability,
  getLowStockProducts,
  addReview,
  markHelpful,
  getReviews,
  searchSuggestions,
  getFilters
} from '../controllers/productController';
import { protect, adminOnly } from '../middleware/auth';
import { validateProduct, validateReview } from '../middleware/validator';
import { uploadMultiple } from '../middleware/upload';

const router = Router();

router.get('/', getProducts);
router.get('/filters', getFilters);
router.get('/search/suggestions', searchSuggestions);
router.get('/low-stock', protect, adminOnly, getLowStockProducts);
router.post('/check-availability', checkAvailability);
router.get('/:slug', getProduct);
router.get('/:id/reviews', getReviews);
router.post('/:id/reviews', protect, validateReview, addReview);
router.put('/:productId/reviews/:reviewId/helpful', protect, markHelpful);
router.post('/', protect, adminOnly, uploadMultiple, validateProduct, createProduct);
router.put('/:id', protect, adminOnly, uploadMultiple, updateProduct);
router.put('/:id/inventory', protect, adminOnly, updateInventory);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
