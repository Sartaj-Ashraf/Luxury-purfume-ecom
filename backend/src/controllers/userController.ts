import { Response } from 'express';
import { User, Order, Product, Notification } from '../models';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

// @desc    Get user dashboard data
// @route   GET /api/users/dashboard
// @access  Private
export const getDashboard = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user._id;

    const [recentOrders, notifications, recentlyViewed, stats] = await Promise.all([
      Order.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('orderNumber orderStatus totalAmount createdAt items')
        .populate('items.product', 'name images slug'),

      Notification.find({ user: userId, isRead: false })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('title message type link createdAt'),

      Product.find({ _id: { $in: req.user.recentlyViewed || [] } })
        .select('name slug price discountPrice images brand ratings')
        .limit(8),

      Order.aggregate([
        { $match: { user: userId } },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalSpent: { $sum: '$totalAmount' },
            totalItems: { $sum: { $sum: '$items.quantity' } }
          }
        }
      ])
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: stats[0] || { totalOrders: 0, totalSpent: 0, totalItems: 0 },
        recentOrders,
        notifications,
        recentlyViewed,
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          avatar: req.user.avatar,
          phone: req.user.phone,
          addresses: req.user.addresses
        }
      }
    });
  } catch (error: any) {
    logger.error('Get dashboard error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Add address
// @route   POST /api/users/addresses
// @access  Private
export const addAddress = async (req: AuthRequest, res: Response) => {
  try {
    const addressData = req.body;

    // If this is the first address or marked as default, unset other defaults
    if (addressData.isDefault) {
      await User.updateOne(
        { _id: req.user._id },
        { $set: { 'addresses.$[].isDefault': false } }
      );
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { addresses: addressData } },
      { new: true }
    );

    res.status(201).json({ success: true, data: user?.addresses });
  } catch (error: any) {
    logger.error('Add address error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update address
// @route   PUT /api/users/addresses/:addressId
// @access  Private
export const updateAddress = async (req: AuthRequest, res: Response) => {
  try {
    const { addressId } = req.params;
    const updateData = req.body;

    if (updateData.isDefault) {
      await User.updateOne(
        { _id: req.user._id },
        { $set: { 'addresses.$[].isDefault': false } }
      );
    }

    const user = await User.findOneAndUpdate(
      { _id: req.user._id, 'addresses._id': addressId },
      { $set: { 'addresses.$': updateData } },
      { new: true }
    );

    res.status(200).json({ success: true, data: user?.addresses });
  } catch (error: any) {
    logger.error('Update address error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete address
// @route   DELETE /api/users/addresses/:addressId
// @access  Private
export const deleteAddress = async (req: AuthRequest, res: Response) => {
  try {
    const { addressId } = req.params;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { addresses: { _id: addressId } } },
      { new: true }
    );

    res.status(200).json({ success: true, data: user?.addresses });
  } catch (error: any) {
    logger.error('Delete address error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get notifications
// @route   GET /api/users/notifications
// @access  Private
export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Notification.countDocuments({ user: req.user._id }),
      Notification.countDocuments({ user: req.user._id, isRead: false })
    ]);

    res.status(200).json({
      success: true,
      data: notifications,
      unreadCount,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error: any) {
    logger.error('Get notifications error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/users/notifications/:id/read
// @access  Private
export const markNotificationRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await Notification.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { isRead: true }
    );

    res.status(200).json({ success: true, message: 'Notification marked as read' });
  } catch (error: any) {
    logger.error('Mark notification read error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/users/notifications/read-all
// @access  Private
export const markAllNotificationsRead = async (req: AuthRequest, res: Response) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { isRead: true }
    );

    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error: any) {
    logger.error('Mark all read error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Track recently viewed
// @route   POST /api/users/recently-viewed
// @access  Private
export const trackRecentlyViewed = async (req: AuthRequest, res: Response) => {
  try {
    const { productId } = req.body;

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { recentlyViewed: productId }
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { recentlyViewed: { $each: [productId], $position: 0, $slice: 20 } }
    });

    res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Track recently viewed error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
