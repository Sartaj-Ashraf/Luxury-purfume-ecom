import { Request, Response } from 'express';
import { Cart, Product, Coupon } from '../models';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

const TAX_RATE = 0.18; // 18% GST
const FREE_SHIPPING_THRESHOLD = 3000;
const SHIPPING_COST = 150;

const calculateCartTotals = (cart: any) => {
  let subtotal = 0;
  cart.items.forEach((item: any) => {
    subtotal += item.price * item.quantity;
  });

  const couponDiscount = cart.couponDiscount || 0;
  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const tax = Math.round(discountedSubtotal * TAX_RATE);
  const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = discountedSubtotal + tax + shipping;

  return { subtotal, tax, shipping, total, couponDiscount };
};

// @desc    Get cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product', 'name slug images stock price discountPrice isActive');

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    // Remove invalid items
    cart.items = cart.items.filter((item: any) => item.product && item.product.isActive);

    const totals = calculateCartTotals(cart);
    cart.subtotal = totals.subtotal;
    cart.tax = totals.tax;
    cart.shipping = totals.shipping;
    cart.total = totals.total;
    cart.couponDiscount = totals.couponDiscount;
    await cart.save();

    res.status(200).json({ success: true, data: cart });
  } catch (error: any) {
    logger.error('Get cart error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Add to cart
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const { productId, variant, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ success: false, error: 'Insufficient stock' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // Find variant price if applicable
    let itemPrice = product.discountPrice || product.price;
    if (variant && product.variants.length > 0) {
      const selectedVariant = product.variants.find((v: any) => v.size === variant || v._id.toString() === variant);
      if (selectedVariant) {
        itemPrice = selectedVariant.discountPrice || selectedVariant.price;
      }
    }

    // Check if item already in cart
    const existingItemIndex = cart.items.findIndex(
      (item: any) => item.product.toString() === productId && item.variant === (variant || null)
    );

    if (existingItemIndex > -1) {
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      if (product.stock < newQuantity) {
        return res.status(400).json({ success: false, error: 'Insufficient stock' });
      }
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      cart.items.push({
        product: productId,
        variant: variant || null,
        quantity,
        price: itemPrice
      });
    }

    const totals = calculateCartTotals(cart);
    cart.subtotal = totals.subtotal;
    cart.tax = totals.tax;
    cart.shipping = totals.shipping;
    cart.total = totals.total;

    await cart.save();

    // Track analytics
    const { Analytics } = await import('../models');
    Analytics.create({
      type: 'add_to_cart',
      user: req.user._id,
      sessionId: req.headers['x-session-id'] as string || 'unknown',
      product: productId
    }).catch(() => {});

    res.status(200).json({ success: true, data: cart });
  } catch (error: any) {
    logger.error('Add to cart error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    const item = cart.items.id(itemId);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Item not found' });
    }

    if (quantity <= 0) {
      cart.items.pull(itemId);
    } else {
      // Check stock
      const product = await Product.findById(item.product);
      if (product && product.stock < quantity) {
        return res.status(400).json({ success: false, error: 'Insufficient stock' });
      }
      item.quantity = quantity;
    }

    const totals = calculateCartTotals(cart);
    cart.subtotal = totals.subtotal;
    cart.tax = totals.tax;
    cart.shipping = totals.shipping;
    cart.total = totals.total;

    await cart.save();
    res.status(200).json({ success: true, data: cart });
  } catch (error: any) {
    logger.error('Update cart error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Remove from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
export const removeFromCart = async (req: AuthRequest, res: Response) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    cart.items.pull(itemId);

    const totals = calculateCartTotals(cart);
    cart.subtotal = totals.subtotal;
    cart.tax = totals.tax;
    cart.shipping = totals.shipping;
    cart.total = totals.total;

    await cart.save();
    res.status(200).json({ success: true, data: cart });
  } catch (error: any) {
    logger.error('Remove from cart error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [], coupon: null, couponDiscount: 0, subtotal: 0, tax: 0, shipping: 0, total: 0 },
      { new: true }
    );
    res.status(200).json({ success: true, data: cart });
  } catch (error: any) {
    logger.error('Clear cart error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Apply coupon
// @route   POST /api/cart/coupon
// @access  Private
export const applyCoupon = async (req: AuthRequest, res: Response) => {
  try {
    const { code } = req.body;

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      validFrom: { $lte: new Date() },
      validUntil: { $gte: new Date() }
    });

    if (!coupon) {
      return res.status(400).json({ success: false, error: 'Invalid or expired coupon' });
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return res.status(400).json({ success: false, error: 'Coupon usage limit reached' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    if (coupon.minOrderAmount && cart.subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        success: false,
        error: `Minimum order amount of ₹${coupon.minOrderAmount} required`
      });
    }

    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = (cart.subtotal * coupon.value) / 100;
      if (coupon.maxDiscount) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else {
      discount = coupon.value;
    }

    cart.coupon = coupon.code;
    cart.couponDiscount = Math.round(discount);

    const totals = calculateCartTotals(cart);
    cart.subtotal = totals.subtotal;
    cart.tax = totals.tax;
    cart.shipping = totals.shipping;
    cart.total = totals.total;

    await cart.save();
    res.status(200).json({ success: true, data: cart });
  } catch (error: any) {
    logger.error('Apply coupon error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Remove coupon
// @route   DELETE /api/cart/coupon
// @access  Private
export const removeCoupon = async (req: AuthRequest, res: Response) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Cart not found' });
    }

    cart.coupon = undefined;
    cart.couponDiscount = 0;

    const totals = calculateCartTotals(cart);
    cart.subtotal = totals.subtotal;
    cart.tax = totals.tax;
    cart.shipping = totals.shipping;
    cart.total = totals.total;

    await cart.save();
    res.status(200).json({ success: true, data: cart });
  } catch (error: any) {
    logger.error('Remove coupon error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
