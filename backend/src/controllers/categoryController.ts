import { Request, Response } from 'express';
import { Category } from '../models';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';
import crypto from 'crypto';

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
export const getCategories = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 50, activeOnly = true, includeProductCount = true } = req.query;
    
    const filter: any = {};
    if (activeOnly === 'true') {
      filter.isActive = true;
    }

    const categories = await Category.find(filter)
      .populate('parentCategory', 'name slug')
      .populate('subcategories', 'name slug isActive')
      .sort({ displayOrder: 1, name: 1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Category.countDocuments(filter);

    // Update product counts if requested
    if (includeProductCount === 'true') {
      // This would typically involve aggregating product counts
      // For now, we'll return the stored counts
    }

    res.status(200).json({
      success: true,
      data: categories,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error: any) {
    logger.error('Get categories error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single category
// @route   GET /api/categories/:slug
// @access  Public
export const getCategory = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    
    const category = await Category.findOne({ slug, isActive: true })
      .populate('parentCategory', 'name slug')
      .populate('subcategories', 'name slug isActive');

    if (!category) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }

    res.status(200).json({ success: true, data: category });
  } catch (error: any) {
    logger.error('Get category error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private (Super Admin only)
export const createCategory = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, image, parentCategory, displayOrder, metadata } = req.body;

    // Check if user is super admin
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    // Generate slug if not provided
    let slug = req.body.slug;
    if (!slug) {
      slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    // Check if slug already exists
    const existingCategory = await Category.findOne({ slug });
    if (existingCategory) {
      return res.status(400).json({ success: false, error: 'Category with this slug already exists' });
    }

    // Create category
    const category = await Category.create({
      name,
      slug,
      description,
      image,
      parentCategory,
      displayOrder: displayOrder || 0,
      metadata
    });

    // If parent category is provided, update its subcategories
    if (parentCategory) {
      await Category.findByIdAndUpdate(
        parentCategory,
        { $push: { subcategories: category._id } }
      );
    }

    const populatedCategory = await Category.findById(category._id)
      .populate('parentCategory', 'name slug')
      .populate('subcategories', 'name slug');

    res.status(201).json({ success: true, data: populatedCategory });
  } catch (error: any) {
    logger.error('Create category error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private (Super Admin only)
export const updateCategory = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, image, parentCategory, displayOrder, isActive, metadata } = req.body;

    // Check if user is super admin
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }

    // Update slug if name changed and slug not provided
    let updateData: any = { name, description, image, parentCategory, displayOrder, isActive, metadata };
    
    if (name && name !== category.name && !req.body.slug) {
      updateData.slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    } else if (req.body.slug) {
      updateData.slug = req.body.slug;
    }

    // Check if new slug conflicts with existing category
    if (updateData.slug && updateData.slug !== category.slug) {
      const existingCategory = await Category.findOne({ slug: updateData.slug });
      if (existingCategory) {
        return res.status(400).json({ success: false, error: 'Category with this slug already exists' });
      }
    }

    // Handle parent category changes
    const oldParentCategory = category.parentCategory;
    const newParentCategory = parentCategory;

    if (oldParentCategory && oldParentCategory.toString() !== newParentCategory) {
      // Remove from old parent's subcategories
      await Category.findByIdAndUpdate(
        oldParentCategory,
        { $pull: { subcategories: category._id } }
      );
    }

    if (newParentCategory && newParentCategory !== oldParentCategory?.toString()) {
      // Add to new parent's subcategories
      await Category.findByIdAndUpdate(
        newParentCategory,
        { $push: { subcategories: category._id } }
      );
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('parentCategory', 'name slug')
     .populate('subcategories', 'name slug');

    res.status(200).json({ success: true, data: updatedCategory });
  } catch (error: any) {
    logger.error('Update category error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private (Super Admin only)
export const deleteCategory = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user is super admin
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Category not found' });
    }

    // Check if category has subcategories
    if (category.subcategories.length > 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot delete category with subcategories. Delete subcategories first.' 
      });
    }

    // Remove from parent category's subcategories
    if (category.parentCategory) {
      await Category.findByIdAndUpdate(
        category.parentCategory,
        { $pull: { subcategories: category._id } }
      );
    }

    await Category.findByIdAndDelete(id);

    res.status(200).json({ 
      success: true, 
      message: 'Category deleted successfully' 
    });
  } catch (error: any) {
    logger.error('Delete category error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Reorder categories
// @route   PUT /api/categories/reorder
// @access  Private (Super Admin only)
export const reorderCategories = async (req: AuthRequest, res: Response) => {
  try {
    const { categories } = req.body; // Array of { id, displayOrder }

    // Check if user is super admin
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    const bulkOps = categories.map(({ id, displayOrder }: { id: string; displayOrder: number }) => ({
      updateOne: { filter: { _id: id }, update: { displayOrder } }
    }));

    await Category.bulkWrite(bulkOps);

    res.status(200).json({ success: true, message: 'Categories reordered successfully' });
  } catch (error: any) {
    logger.error('Reorder categories error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
