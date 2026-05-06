import { Request, Response } from 'express';
import { User, Product, Order, Coupon, Analytics, Notification } from '../models';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Admin
export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalRevenue,
      totalOrders,
      totalUsers,
      totalProducts,
      recentOrders,
      salesData,
      topProducts,
      lowStockProducts,
      userGrowth,
      orderStatusStats
    ] = await Promise.all([
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.countDocuments(),
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('user', 'name email')
        .select('orderNumber totalAmount orderStatus createdAt'),
      Order.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo }, paymentStatus: 'paid' } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            totalSold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
          }
        },
        { $sort: { totalSold: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product'
          }
        },
        { $unwind: '$product' },
        {
          $project: {
            name: '$product.name',
            slug: '$product.slug',
            images: '$product.images',
            totalSold: 1,
            revenue: 1
          }
        }
      ]),
      Product.find({ stock: { $lt: 10 }, isActive: true })
        .select('name slug stock sku brand')
        .sort({ stock: 1 })
        .limit(10),
      User.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
      ])
    ]);

    // Calculate conversion rate
    const totalPageViews = await Analytics.countDocuments({
      type: 'page_view',
      createdAt: { $gte: sevenDaysAgo }
    });
    const totalPurchases = await Analytics.countDocuments({
      type: 'purchase',
      createdAt: { $gte: sevenDaysAgo }
    });
    const conversionRate = totalPageViews > 0 ? ((totalPurchases / totalPageViews) * 100).toFixed(2) : '0';

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalRevenue: totalRevenue[0]?.total || 0,
          totalOrders,
          totalUsers,
          totalProducts,
          conversionRate: Number(conversionRate),
          avgOrderValue: totalOrders > 0 ? Math.round((totalRevenue[0]?.total || 0) / totalOrders) : 0
        },
        recentOrders,
        salesData,
        topProducts,
        lowStockProducts,
        userGrowth,
        orderStatusStats
      }
    });
  } catch (error: any) {
    logger.error('Get dashboard stats error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;

    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search as string, $options: 'i' } },
        { email: { $regex: search as string, $options: 'i' } }
      ];
    }
    if (role) query.role = role;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error: any) {
    logger.error('Get all users error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  SuperAdmin
export const updateUserRole = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    logger.error('Update user role error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  SuperAdmin
export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error: any) {
    logger.error('Delete user error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all products (Admin)
// @route   GET /api/admin/products
// @access  Admin
export const getAllProductsAdmin = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;

    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search as string, $options: 'i' } },
        { sku: { $regex: search as string, $options: 'i' } },
        { brand: { $regex: search as string, $options: 'i' } }
      ];
    }
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query)
    ]);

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
    logger.error('Get all products admin error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Toggle product status
// @route   PUT /api/admin/products/:id/toggle
// @access  Admin
export const toggleProductStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    product.isActive = !product.isActive;
    await product.save();

    res.status(200).json({
      success: true,
      data: product,
      message: `Product ${product.isActive ? 'activated' : 'deactivated'}`
    });
  } catch (error: any) {
    logger.error('Toggle product status error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all reviews (Admin)
// @route   GET /api/admin/reviews
// @access  Admin
export const getAllReviews = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, productId } = req.query;

    const matchStage: any = {};
    if (productId) matchStage._id = productId;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const reviews = await Product.aggregate([
      { $match: matchStage },
      { $unwind: '$reviews' },
      {
        $lookup: {
          from: 'users',
          localField: 'reviews.user',
          foreignField: '_id',
          as: 'reviews.user'
        }
      },
      { $unwind: '$reviews.user' },
      {
        $project: {
          _id: '$reviews._id',
          productId: '$_id',
          productName: '$name',
          productSlug: '$slug',
          user: { name: '$reviews.user.name', email: '$reviews.user.email' },
          rating: '$reviews.rating',
          title: '$reviews.title',
          comment: '$reviews.comment',
          isVerifiedPurchase: '$reviews.isVerifiedPurchase',
          helpful: '$reviews.helpful',
          createdAt: '$reviews.createdAt'
        }
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limitNum }
    ]);

    const total = await Product.aggregate([
      { $match: matchStage },
      { $project: { reviewCount: { $size: '$reviews' } } },
      { $group: { _id: null, total: { $sum: '$reviewCount' } } }
    ]);

    res.status(200).json({
      success: true,
      data: reviews,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: total[0]?.total || 0,
        pages: Math.ceil((total[0]?.total || 0) / limitNum)
      }
    });
  } catch (error: any) {
    logger.error('Get all reviews error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete review (Admin)
// @route   DELETE /api/admin/reviews/:productId/:reviewId
// @access  Admin
export const deleteReview = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, reviewId } = req.params;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    product.reviews.pull(reviewId);
    await product.updateRatings();

    res.status(200).json({ success: true, message: 'Review deleted successfully' });
  } catch (error: any) {
    logger.error('Delete review error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create coupon
// @route   POST /api/admin/coupons
// @access  Admin
export const createCoupon = async (req: AuthRequest, res: Response) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, data: coupon });
  } catch (error: any) {
    logger.error('Create coupon error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all coupons
// @route   GET /api/admin/coupons
// @access  Admin
export const getAllCoupons = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, isActive } = req.query;

    const query: any = {};
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [coupons, total] = await Promise.all([
      Coupon.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Coupon.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: coupons,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error: any) {
    logger.error('Get all coupons error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update coupon
// @route   PUT /api/admin/coupons/:id
// @access  Admin
export const updateCoupon = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

    if (!coupon) {
      return res.status(404).json({ success: false, error: 'Coupon not found' });
    }

    res.status(200).json({ success: true, data: coupon });
  } catch (error: any) {
    logger.error('Update coupon error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete coupon
// @route   DELETE /api/admin/coupons/:id
// @access  Admin
export const deleteCoupon = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const coupon = await Coupon.findByIdAndDelete(id);

    if (!coupon) {
      return res.status(404).json({ success: false, error: 'Coupon not found' });
    }

    res.status(200).json({ success: true, message: 'Coupon deleted successfully' });
  } catch (error: any) {
    logger.error('Delete coupon error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
