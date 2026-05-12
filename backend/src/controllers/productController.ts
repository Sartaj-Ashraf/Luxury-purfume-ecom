import { Request, Response } from 'express';
import { Product, Analytics, Category } from '../models';
import cloudinary from '../config/cloudinary';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
export const getProducts = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      limit = 12,
      sort = '-createdAt',
      category,
      fragranceType,
      gender,
      brand,
      minPrice,
      maxPrice,
      inStock,
      isFeatured,
      isBestSeller,
      search,
      tags
    } = req.query;

    const query: any = { isActive: true };

    // Category filter
    if (category) {
      query.category = category;
    }

    // Fragrance type filter
    if (fragranceType) {
      query.fragranceType = fragranceType;
    }

    // Gender filter
    if (gender) {
      query.gender = gender;
    }

    // Brand filter
    if (brand) {
      query.brand = { $regex: brand as string, $options: 'i' };
    }

    // Price range filter
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Stock filter
    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    // Featured/Bestseller
    if (isFeatured === 'true') query.isFeatured = true;
    if (isBestSeller === 'true') query.isBestSeller = true;

    // Tags filter
    if (tags) {
      query.tags = { $in: (tags as string).split(',') };
    }

    // Search
    if (search) {
      query.$text = { $search: search as string };
    }

    // Pagination
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Sort options
    let sortOption: any = {};
    switch (sort) {
      case 'price-low':
        sortOption = { price: 1 };
        break;
      case 'price-high':
        sortOption = { price: -1 };
        break;
      case 'popularity':
        sortOption = { purchaseCount: -1 };
        break;
      case 'rating':
        sortOption = { 'ratings.average': -1 };
        break;
      case 'name-asc':
        sortOption = { name: 1 };
        break;
      case 'name-desc':
        sortOption = { name: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const [products, total] = await Promise.all([
      Product.find(query)
        .select('-reviews')
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query)
    ]);

    // Track search analytics
    if (search && req.headers['x-session-id']) {
      Analytics.create({
        type: 'search',
        sessionId: req.headers['x-session-id'] as string,
        searchQuery: search as string
      }).catch(() => {});
    }

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error: any) {
    logger.error('Get products error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single product
// @route   GET /api/products/:slug
// @access  Public
export const getProduct = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const product = await Product.findOne({ slug, isActive: true })
      .populate('reviews.user', 'name avatar')
      .lean();

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Increment view count
    Product.updateOne({ _id: product._id }, { $inc: { viewCount: 1 } }).exec();

    // Track analytics
    if (req.headers['x-session-id']) {
      Analytics.create({
        type: 'product_click',
        sessionId: req.headers['x-session-id'] as string,
        product: product._id
      }).catch(() => {});
    }

    // Get related products
    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      isActive: true,
      $or: [
        { category: product.category },
        { fragranceType: product.fragranceType },
        { tags: { $in: product.tags } }
      ]
    })
      .select('name slug price images discountPrice ratings brand')
      .limit(8)
      .lean();

    res.status(200).json({
      success: true,
      data: { product, relatedProducts }
    });
  } catch (error: any) {
    logger.error('Get product error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create product (Admin)
// @route   POST /api/products
// @access  Admin
export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const productData = req.body;

    // Check if user is admin or super admin
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    // Validate category exists
    if (productData.category) {
      const category = await Category.findById(productData.category);
      if (!category || !category.isActive) {
        return res.status(400).json({ success: false, error: 'Invalid or inactive category' });
      }
    }

    // Handle image uploads
    if (req.files && Array.isArray(req.files)) {
      const uploadPromises = (req.files as any[]).map(file =>
        new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            { folder: 'perfumes', quality: 'auto', fetch_format: 'auto' },
            (error, result) => {
              if (error) reject(error);
              else resolve(result?.secure_url);
            }
          ).end(file.buffer);
        })
      );
      productData.images = await Promise.all(uploadPromises);
    }

    // Ensure inventory tracking fields
    productData.stock = productData.stock || 0;
    productData.variants = productData.variants || [];
    
    // Calculate total stock from variants if provided
    if (productData.variants.length > 0) {
      productData.stock = productData.variants.reduce((total: number, variant: any) => total + (variant.stock || 0), 0);
    }

    const product = await Product.create(productData);

    // Update category product count
    if (productData.category) {
      await Category.findByIdAndUpdate(
        productData.category,
        { $inc: { productCount: 1 } }
      );
    }

    const populatedProduct = await Product.findById(product._id)
      .populate('category', 'name slug');

    res.status(201).json({ success: true, data: populatedProduct });
  } catch (error: any) {
    logger.error('Create product error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
// @access  Admin
export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if user is admin or super admin
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    // Get current product for comparison
    const currentProduct = await Product.findById(id);
    if (!currentProduct) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Handle category change
    const oldCategoryId = currentProduct.category;
    const newCategoryId = updateData.category;

    if (newCategoryId && newCategoryId !== oldCategoryId?.toString()) {
      // Validate new category exists
      const category = await Category.findById(newCategoryId);
      if (!category || !category.isActive) {
        return res.status(400).json({ success: false, error: 'Invalid or inactive category' });
      }

      // Update category product counts
      if (oldCategoryId) {
        await Category.findByIdAndUpdate(oldCategoryId, { $inc: { productCount: -1 } });
      }
      await Category.findByIdAndUpdate(newCategoryId, { $inc: { productCount: 1 } });
    }

    // Handle new image uploads
    if (req.files && Array.isArray(req.files) && (req.files as any[]).length > 0) {
      const uploadPromises = (req.files as any[]).map(file =>
        new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            { folder: 'perfumes', quality: 'auto', fetch_format: 'auto' },
            (error, result) => {
              if (error) reject(error);
              else resolve(result?.secure_url);
            }
          ).end(file.buffer);
        })
      );
      const newImages = await Promise.all(uploadPromises);
      updateData.images = [...(updateData.existingImages || []), ...newImages];
    }

    // Update inventory tracking
    if (updateData.variants) {
      updateData.stock = updateData.variants.reduce((total: number, variant: any) => total + (variant.stock || 0), 0);
    }

    const product = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    }).populate('category', 'name slug');

    res.status(200).json({ success: true, data: product });
  } catch (error: any) {
    logger.error('Update product error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Admin
export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user is admin or super admin
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Check if product has active orders
    const { Order } = await import('../models');
    const activeOrders = await Order.countDocuments({
      'items.product': id,
      status: { $in: ['pending', 'processing', 'shipped'] }
    });

    if (activeOrders > 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot delete product with active orders',
        activeOrders 
      });
    }

    // Soft delete product
    product.isActive = false;
    await product.save();

    // Update category product count
    if (product.category) {
      await Category.findByIdAndUpdate(
        product.category,
        { $inc: { productCount: -1 } }
      );
    }

    res.status(200).json({ 
      success: true, 
      message: 'Product deleted successfully',
      deletedProduct: product
    });
  } catch (error: any) {
    logger.error('Delete product error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update product inventory
// @route   PUT /api/products/:id/inventory
// @access  Admin
export const updateInventory = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { stock, variants, operation = 'set' } = req.body; // operation can be 'set', 'add', 'subtract'

    // Check if user is admin or super admin
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Update variants if provided
    if (variants && Array.isArray(variants)) {
      product.variants = variants.map((variant: any) => ({
        ...variant,
        stock: variant.stock || 0
      }));
      
      // Calculate total stock from variants
      product.stock = variants.reduce((total: number, variant: any) => total + (variant.stock || 0), 0);
    } else if (typeof stock === 'number') {
      // Update main stock directly
      if (operation === 'add') {
        product.stock += stock;
      } else if (operation === 'subtract') {
        product.stock = Math.max(0, product.stock - stock);
      } else {
        product.stock = stock;
      }
    }

    await product.save();

    res.status(200).json({ 
      success: true, 
      data: { 
        stock: product.stock,
        variants: product.variants
      }
    });
  } catch (error: any) {
    logger.error('Update inventory error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Check product availability
// @route   POST /api/products/check-availability
// @access  Public
export const checkAvailability = async (req: Request, res: Response) => {
  try {
    const { items } = req.body; // Array of { productId, quantity, variant? }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Invalid items array' });
    }

    const availabilityChecks = await Promise.all(
      items.map(async (item: any) => {
        const product = await Product.findById(item.productId);
        if (!product || !product.isActive) {
          return {
            productId: item.productId,
            available: false,
            reason: 'Product not found or inactive'
          };
        }

        let available = true;
        let reason = '';
        let availableStock = 0;

        if (item.variant) {
          // Check specific variant availability
          const variant = product.variants.find((v: any) => v.size === item.variant);
          if (!variant) {
            available = false;
            reason = 'Variant not found';
          } else {
            availableStock = variant.stock || 0;
            available = availableStock >= item.quantity;
            if (!available) {
              reason = `Insufficient stock for variant ${item.variant}. Available: ${availableStock}`;
            }
          }
        } else {
          // Check overall product availability
          availableStock = product.stock || 0;
          available = availableStock >= item.quantity;
          if (!available) {
            reason = `Insufficient stock. Available: ${availableStock}`;
          }
        }

        return {
          productId: item.productId,
          variant: item.variant,
          requestedQuantity: item.quantity,
          available,
          availableStock,
          reason: available ? '' : reason
        };
      })
    );

    const allAvailable = availabilityChecks.every(check => check.available);

    res.status(200).json({
      success: true,
      allAvailable,
      checks: availabilityChecks
    });
  } catch (error: any) {
    logger.error('Check availability error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get low stock products
// @route   GET /api/products/low-stock
// @access  Admin
export const getLowStockProducts = async (req: AuthRequest, res: Response) => {
  try {
    const { threshold = 5 } = req.query;

    // Check if user is admin or super admin
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }

    const products = await Product.find({
      isActive: true,
      stock: { $lte: Number(threshold) }
    })
    .populate('category', 'name slug')
    .sort({ stock: 1 });

    res.status(200).json({ success: true, data: products });
  } catch (error: any) {
    logger.error('Get low stock products error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Add review
// @route   POST /api/products/:id/reviews
// @access  Private
export const addReview = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { rating, title, comment, images } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    // Check if user already reviewed
    const alreadyReviewed = product.reviews.find(
      (r: any) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ success: false, error: 'You have already reviewed this product' });
    }

    // Check if verified purchase
    const { Order } = await import('../models/Order');
    const hasPurchased = await Order.findOne({
      user: req.user._id,
      'items.product': id,
      orderStatus: 'delivered'
    });

    const review = {
      user: req.user._id,
      rating: Number(rating),
      title,
      comment,
      images: images || [],
      isVerifiedPurchase: !!hasPurchased,
      helpful: 0
    };

    product.reviews.push(review as any);
    await product.updateRatings();

    res.status(201).json({ success: true, message: 'Review added successfully' });
  } catch (error: any) {
    logger.error('Add review error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Mark review helpful
// @route   PUT /api/products/:productId/reviews/:reviewId/helpful
// @access  Private
export const markHelpful = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, reviewId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    const review = product.reviews.id(reviewId);
    if (!review) {
      return res.status(404).json({ success: false, error: 'Review not found' });
    }

    review.helpful += 1;
    await product.save();

    res.status(200).json({ success: true, message: 'Review marked as helpful' });
  } catch (error: any) {
    logger.error('Mark helpful error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get product reviews
// @route   GET /api/products/:id/reviews
// @access  Public
export const getReviews = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { sort = 'latest', page = 1, limit = 10 } = req.query;

    const product = await Product.findById(id)
      .populate('reviews.user', 'name avatar')
      .select('reviews ratings');

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    let reviews = product.reviews;

    // Sort reviews
    switch (sort) {
      case 'highest':
        reviews.sort((a: any, b: any) => b.rating - a.rating);
        break;
      case 'lowest':
        reviews.sort((a: any, b: any) => a.rating - b.rating);
        break;
      case 'helpful':
        reviews.sort((a: any, b: any) => b.helpful - a.helpful);
        break;
      default:
        reviews.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;
    const paginatedReviews = reviews.slice(skip, skip + limitNum);

    // Rating distribution
    const distribution = [5, 4, 3, 2, 1].map(star => ({
      star,
      count: reviews.filter((r: any) => r.rating === star).length,
      percentage: reviews.length > 0 ? Math.round((reviews.filter((r: any) => r.rating === star).length / reviews.length) * 100) : 0
    }));

    res.status(200).json({
      success: true,
      data: {
        reviews: paginatedReviews,
        ratings: product.ratings,
        distribution,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: reviews.length,
          pages: Math.ceil(reviews.length / limitNum)
        }
      }
    });
  } catch (error: any) {
    logger.error('Get reviews error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Search products with autocomplete
// @route   GET /api/products/search/suggestions
// @access  Public
export const searchSuggestions = async (req: Request, res: Response) => {
  try {
    const { q } = req.query;
    if (!q || (q as string).length < 2) {
      return res.status(200).json({ success: true, data: [] });
    }

    const suggestions = await Product.find({
      isActive: true,
      $or: [
        { name: { $regex: q as string, $options: 'i' } },
        { brand: { $regex: q as string, $options: 'i' } },
        { tags: { $in: [new RegExp(q as string, 'i')] } }
      ]
    })
      .select('name slug images price discountPrice brand category')
      .limit(8)
      .lean();

    // Track search
    if (req.headers['x-session-id']) {
      Analytics.create({
        type: 'search',
        sessionId: req.headers['x-session-id'] as string,
        searchQuery: q as string
      }).catch(() => {});
    }

    res.status(200).json({ success: true, data: suggestions });
  } catch (error: any) {
    logger.error('Search suggestions error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get filters metadata
// @route   GET /api/products/filters
// @access  Public
export const getFilters = async (req: Request, res: Response) => {
  try {
    const [brands, fragranceTypes, categories, priceRange] = await Promise.all([
      Product.distinct('brand', { isActive: true }),
      Product.distinct('fragranceType', { isActive: true }),
      Product.distinct('category', { isActive: true }),
      Product.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' }
          }
        }
      ])
    ]);

    res.status(200).json({
      success: true,
      data: {
        brands,
        fragranceTypes,
        categories,
        priceRange: priceRange[0] || { minPrice: 0, maxPrice: 0 },
        genders: ['men', 'women', 'unisex'],
        concentrations: ['parfum', 'edp', 'edt', 'edc', 'aftershave']
      }
    });
  } catch (error: any) {
    logger.error('Get filters error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
