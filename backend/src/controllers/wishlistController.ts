import { Response } from 'express';
import { Wishlist, Product, User } from '../models';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

// @desc    Get wishlist
// @route   GET /api/wishlist
// @access  Private
export const getWishlist = async (req: AuthRequest, res: Response) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id })
      .populate('products', 'name slug price discountPrice images brand ratings stock isActive');

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, products: [] });
    }

    // Filter out inactive products
    wishlist.products = (wishlist.products as any[]).filter((p: any) => p.isActive);

    res.status(200).json({ success: true, data: wishlist });
  } catch (error: any) {
    logger.error('Get wishlist error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Add to wishlist
// @route   POST /api/wishlist
// @access  Private
export const addToWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user._id, products: [] });
    }

    if (!wishlist.products.includes(productId)) {
      wishlist.products.push(productId);
      await wishlist.save();
    }

    // Also update user model for quick access
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { wishlist: productId }
    });

    res.status(200).json({ success: true, data: wishlist, message: 'Added to wishlist' });
  } catch (error: any) {
    logger.error('Add to wishlist error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Remove from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
export const removeFromWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { products: productId } },
      { new: true }
    ).populate('products', 'name slug price discountPrice images brand ratings');

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { wishlist: productId }
    });

    res.status(200).json({ success: true, data: wishlist, message: 'Removed from wishlist' });
  } catch (error: any) {
    logger.error('Remove from wishlist error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Move to cart
// @route   POST /api/wishlist/move-to-cart
// @access  Private
export const moveToCart = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, variant } = req.body;

    // Remove from wishlist
    await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { products: productId } }
    );

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { wishlist: productId }
    });

    // Add to cart (will be handled by cart controller)
    res.status(200).json({
      success: true,
      message: 'Moved to cart',
      data: { productId, variant }
    });
  } catch (error: any) {
    logger.error('Move to cart error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
