import { Request, Response } from 'express';
import { Analytics, Product, Order } from '../models';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

// @desc    Track event
// @route   POST /api/analytics/track
// @access  Public
export const trackEvent = async (req: Request, res: Response) => {
  try {
    const { type, sessionId, product, page, searchQuery, metadata } = req.body;

    await Analytics.create({
      type,
      sessionId,
      product,
      page,
      searchQuery,
      metadata
    });

    res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Track event error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get analytics dashboard
// @route   GET /api/analytics/dashboard
// @access  Admin
export const getAnalyticsDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const { period = '30' } = req.query;
    const days = Number(period);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [
      pageViews,
      productClicks,
      addToCartEvents,
      purchases,
      searches,
      conversionFunnel,
      topSearched,
      trafficByPage,
      hourlyStats
    ] = await Promise.all([
      Analytics.countDocuments({ type: 'page_view', createdAt: { $gte: startDate } }),
      Analytics.countDocuments({ type: 'product_click', createdAt: { $gte: startDate } }),
      Analytics.countDocuments({ type: 'add_to_cart', createdAt: { $gte: startDate } }),
      Analytics.countDocuments({ type: 'purchase', createdAt: { $gte: startDate } }),
      Analytics.countDocuments({ type: 'search', createdAt: { $gte: startDate } }),
      Analytics.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 }
          }
        }
      ]),
      Analytics.aggregate([
        { $match: { type: 'search', createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: '$searchQuery',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      Analytics.aggregate([
        { $match: { type: 'page_view', createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: '$page',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      Analytics.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $hour: '$createdAt' },
            pageViews: {
              $sum: { $cond: [{ $eq: ['$type', 'page_view'] }, 1, 0] }
            },
            purchases: {
              $sum: { $cond: [{ $eq: ['$type', 'purchase'] }, 1, 0] }
            }
          }
        },
        { $sort: { _id: 1 } }
      ])
    ]);

    // Calculate metrics
    const conversionRate = pageViews > 0 ? ((purchases / pageViews) * 100).toFixed(2) : '0';
    const cartAbandonment = addToCartEvents > 0
      ? (((addToCartEvents - purchases) / addToCartEvents) * 100).toFixed(2)
      : '0';

    res.status(200).json({
      success: true,
      data: {
        overview: {
          pageViews,
          productClicks,
          addToCartEvents,
          purchases,
          searches,
          conversionRate: Number(conversionRate),
          cartAbandonment: Number(cartAbandonment)
        },
        conversionFunnel,
        topSearched,
        trafficByPage,
        hourlyStats
      }
    });
  } catch (error: any) {
    logger.error('Get analytics dashboard error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get product analytics
// @route   GET /api/analytics/products
// @access  Admin
export const getProductAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    const { period = '30' } = req.query;
    const days = Number(period);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const productStats = await Analytics.aggregate([
      { $match: { product: { $exists: true }, createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$product',
          views: {
            $sum: { $cond: [{ $eq: ['$type', 'product_click'] }, 1, 0] }
          },
          addToCart: {
            $sum: { $cond: [{ $eq: ['$type', 'add_to_cart'] }, 1, 0] }
          },
          purchases: {
            $sum: { $cond: [{ $eq: ['$type', 'purchase'] }, 1, 0] }
          }
        }
      },
      { $sort: { views: -1 } },
      { $limit: 20 },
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
          views: 1,
          addToCart: 1,
          purchases: 1,
          conversionRate: {
            $cond: [
              { $gt: ['$views', 0] },
              { $multiply: [{ $divide: ['$purchases', '$views'] }, 100] },
              0
            ]
          }
        }
      }
    ]);

    res.status(200).json({ success: true, data: productStats });
  } catch (error: any) {
    logger.error('Get product analytics error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get recommendations for user
// @route   GET /api/analytics/recommendations
// @access  Private
export const getRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user._id;

    // Get user's recently viewed, wishlist, and purchase history
    const user = await req.user.populate('recentlyViewed wishlist');

    const recentlyViewedIds = user.recentlyViewed.map((p: any) => p._id.toString());
    const wishlistIds = user.wishlist.map((p: any) => p._id.toString());

    // Get user's purchase categories and fragrance types
    const { Order } = await import('../models/Order');
    const userOrders = await Order.find({ user: userId })
      .populate('items.product', 'category fragranceType tags brand')
      .select('items');

    const purchasedCategories: string[] = [];
    const purchasedFragranceTypes: string[] = [];
    const purchasedBrands: string[] = [];

    userOrders.forEach((order: any) => {
      order.items.forEach((item: any) => {
        if (item.product) {
          purchasedCategories.push(item.product.category);
          purchasedFragranceTypes.push(item.product.fragranceType);
          purchasedBrands.push(item.product.brand);
        }
      });
    });

    // Build recommendation query
    const recommendationQuery: any = {
      isActive: true,
      _id: { $nin: [...recentlyViewedIds, ...wishlistIds] }
    };

    if (purchasedCategories.length > 0 || purchasedFragranceTypes.length > 0) {
      recommendationQuery.$or = [];
      if (purchasedCategories.length > 0) {
        recommendationQuery.$or.push({ category: { $in: [...new Set(purchasedCategories)] } });
      }
      if (purchasedFragranceTypes.length > 0) {
        recommendationQuery.$or.push({ fragranceType: { $in: [...new Set(purchasedFragranceTypes)] } });
      }
      if (purchasedBrands.length > 0) {
        recommendationQuery.$or.push({ brand: { $in: [...new Set(purchasedBrands)] } });
      }
    }

    // Get frequently bought together
    const frequentlyBought = await Order.aggregate([
      { $match: { 'items.product': { $in: recentlyViewedIds.map((id: string) => new (require('mongoose').Types.ObjectId)(id)) } } },
      { $unwind: '$items' },
      {
        $match: {
          'items.product': { $nin: recentlyViewedIds.map((id: string) => new (require('mongoose').Types.ObjectId)(id)) }
        }
      },
      {
        $group: {
          _id: '$items.product',
          frequency: { $sum: 1 }
        }
      },
      { $sort: { frequency: -1 } },
      { $limit: 8 },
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
          price: '$product.price',
          discountPrice: '$product.discountPrice',
          images: '$product.images',
          brand: '$product.brand',
          ratings: '$product.ratings',
          frequency: 1
        }
      }
    ]);

    // Get personalized recommendations
    const personalized = await Product.find(recommendationQuery)
      .select('name slug price discountPrice images brand ratings category fragranceType')
      .sort({ purchaseCount: -1, ratings: -1 })
      .limit(12)
      .lean();

    // Get trending products
    const trending = await Product.find({ isActive: true })
      .select('name slug price discountPrice images brand ratings viewCount')
      .sort({ viewCount: -1, purchaseCount: -1 })
      .limit(8)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        personalized,
        frequentlyBought,
        trending,
        recentlyViewed: user.recentlyViewed.slice(0, 8)
      }
    });
  } catch (error: any) {
    logger.error('Get recommendations error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
