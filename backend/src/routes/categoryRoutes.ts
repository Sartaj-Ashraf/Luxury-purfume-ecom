import { Router } from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories
} from '../controllers/categoryController';
import { protect, adminOnly } from '../middleware/auth';
import { validateCategory } from '../middleware/validator';

const router = Router();

// Public routes
router.get('/', getCategories);
router.get('/:slug', getCategory);

// Protected admin routes
router.post('/', protect, adminOnly, validateCategory, createCategory);
router.put('/:id', protect, adminOnly, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);
router.put('/reorder', protect, adminOnly, reorderCategories);

export default router;
