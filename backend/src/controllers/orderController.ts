import { Request, Response } from 'express';
import crypto from 'crypto';
import { Order, Cart, Product, Coupon, User, Notification } from '../models';
import getRazorpayInstance from '../config/razorpay';
import { sendEmail } from '../config/email';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../config/logger';

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `LP-${timestamp}-${random}`;
};

// @desc    Create Razorpay order
// @route   POST /api/orders/create-payment
// @access  Private
export const createPaymentOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { shippingAddress, billingAddress, couponCode } = req.body;

    const cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, error: 'Cart is empty' });
    }

    // Validate stock
    for (const item of cart.items) {
      const product = item.product as any;
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          error: `Insufficient stock for ${product.name}. Only ${product.stock} available.`
        });
      }
    }

    let discount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validUntil: { $gte: new Date() }
      });

      if (coupon) {
        if (coupon.minOrderAmount && cart.subtotal < coupon.minOrderAmount) {
          return res.status(400).json({
            success: false,
            error: `Minimum order amount of ₹${coupon.minOrderAmount} required`
          });
        }

        if (coupon.type === 'percentage') {
          discount = (cart.subtotal * coupon.value) / 100;
          if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
        } else {
          discount = coupon.value;
        }
      }
    }

    const totalAmount = Math.round(cart.subtotal + cart.tax + cart.shipping - discount);

    // Create Razorpay order
    const razorpay = getRazorpayInstance();
    const razorpayOrder = await razorpay.orders.create({
      amount: totalAmount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `order_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
        cartId: cart._id.toString()
      }
    });

    res.status(200).json({
      success: true,
      data: {
        razorpayOrderId: razorpayOrder.id,
        amount: totalAmount,
        currency: 'INR',
        key: process.env.RAZORPAY_KEY_ID,
        orderDetails: {
          items: cart.items.map((item: any) => ({
            product: item.product._id,
            name: item.product.name,
            quantity: item.quantity,
            price: item.price,
            image: item.product.images[0]
          })),
          subtotal: cart.subtotal,
          tax: cart.tax,
          shipping: cart.shipping,
          discount,
          totalAmount,
          shippingAddress,
          billingAddress,
          coupon: couponCode || null
        }
      }
    });
  } catch (error: any) {
    logger.error('Create payment order error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Verify payment & create order
// @route   POST /api/orders/verify-payment
// @access  Private
export const verifyPayment = async (req: AuthRequest, res: Response) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderDetails
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, error: 'Invalid payment signature' });
    }

    // Create order
    const orderNumber = generateOrderNumber();
    const order = await Order.create({
      user: req.user._id,
      orderNumber,
      items: orderDetails.items.map((item: any) => ({
        product: item.product,
        quantity: item.quantity,
        price: item.price,
        name: item.name,
        image: item.image
      })),
      subtotal: orderDetails.subtotal,
      tax: orderDetails.tax,
      shipping: orderDetails.shipping,
      discount: orderDetails.discount,
      totalAmount: orderDetails.totalAmount,
      coupon: orderDetails.coupon,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      shippingAddress: orderDetails.shippingAddress,
      billingAddress: orderDetails.billingAddress,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      paymentMethod: 'razorpay',
      statusHistory: [
        { status: 'pending', timestamp: new Date(), note: 'Order placed' },
        { status: 'confirmed', timestamp: new Date(), note: 'Payment verified' }
      ]
    });

    // Update product stock & purchase count
    for (const item of orderDetails.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, purchaseCount: item.quantity }
      });
    }

    // Update coupon usage
    if (orderDetails.coupon) {
      await Coupon.findOneAndUpdate(
        { code: orderDetails.coupon },
        { $inc: { usageCount: 1 } }
      );
    }

    // Clear cart
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [], coupon: null, couponDiscount: 0, subtotal: 0, tax: 0, shipping: 0, total: 0 }
    );

    // Send order confirmation email
    await sendEmail({
      to: req.user.email,
      subject: `Order Confirmation - ${orderNumber}`,
      html: `
        <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #d4af37; padding: 40px; border: 1px solid #d4af37;">
          <h1 style="text-align: center; color: #d4af37; font-weight: 300; letter-spacing: 3px;">LUXURY PERFUME</h1>
          <h2 style="color: #fff; font-weight: 300;">Order Confirmed</h2>
          <p style="color: #ccc;">Thank you for your order, ${req.user.name}!</p>
          <p style="color: #d4af37; font-size: 18px;">Order Number: <strong>${orderNumber}</strong></p>
          <p style="color: #ccc;">Total: ₹${orderDetails.totalAmount}</p>
          <p style="color: #888; font-size: 12px;">We will send you shipping updates via email.</p>
        </div>
      `
    });

    // Create notification
    await Notification.create({
      user: req.user._id,
      type: 'order',
      title: 'Order Placed Successfully',
      message: `Your order ${orderNumber} has been confirmed.`,
      link: `/dashboard/orders/${order._id}`
    });

    res.status(201).json({
      success: true,
      data: order,
      message: 'Payment verified and order created successfully'
    });
  } catch (error: any) {
    logger.error('Verify payment error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const query: any = { user: req.user._id };
    if (status) query.orderStatus = status;

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('items.product', 'name slug images')
        .lean(),
      Order.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error: any) {
    logger.error('Get orders error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
export const getOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({ _id: id, user: req.user._id })
      .populate('items.product', 'name slug images brand');

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error: any) {
    logger.error('Get order error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await Order.findOne({ _id: id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        error: 'Order cannot be cancelled at this stage'
      });
    }

    order.orderStatus = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      timestamp: new Date(),
      note: reason || 'Cancelled by user'
    });
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      });
    }

    // Create notification
    await Notification.create({
      user: req.user._id,
      type: 'order',
      title: 'Order Cancelled',
      message: `Your order ${order.orderNumber} has been cancelled.`,
      link: `/dashboard/orders/${order._id}`
    });

    res.status(200).json({ success: true, data: order, message: 'Order cancelled successfully' });
  } catch (error: any) {
    logger.error('Cancel order error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Request return
// @route   POST /api/orders/:id/return
// @access  Private
export const requestReturn = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await Order.findOne({ _id: id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.orderStatus !== 'delivered') {
      return res.status(400).json({ success: false, error: 'Order must be delivered to request return' });
    }

    if (order.returnRequest) {
      return res.status(400).json({ success: false, error: 'Return already requested' });
    }

    order.returnRequest = {
      reason,
      status: 'requested',
      requestedAt: new Date(),
      refundAmount: order.totalAmount
    };
    await order.save();

    res.status(200).json({ success: true, data: order, message: 'Return request submitted' });
  } catch (error: any) {
    logger.error('Request return error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Razorpay webhook
// @route   POST /api/orders/webhook
// @access  Public
export const razorpayWebhook = async (req: Request, res: Response) => {
  try {
    const signature = req.headers['x-razorpay-signature'] as string;
    const body = JSON.stringify(req.body);

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET as string)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      return res.status(400).json({ success: false, error: 'Invalid webhook signature' });
    }

    const event = req.body;

    if (event.event === 'payment.failed') {
      const { order_id } = event.payload.payment.entity;
      await Order.findOneAndUpdate(
        { razorpayOrderId: order_id },
        {
          paymentStatus: 'failed',
          $push: { statusHistory: { status: 'failed', timestamp: new Date(), note: 'Payment failed' } }
        }
      );
    }

    res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Webhook error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// Admin Order Controllers
// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
// @access  Admin
export const getAllOrders = async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;

    const query: any = {};
    if (status) query.orderStatus = status;
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search as string, $options: 'i' } },
        { 'shippingAddress.fullName': { $regex: search as string, $options: 'i' } }
      ];
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .populate('user', 'name email')
        .populate('items.product', 'name slug images')
        .lean(),
      Order.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error: any) {
    logger.error('Get all orders error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/admin/:id/status
// @access  Admin
export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, note, trackingNumber, carrier } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    order.orderStatus = status;
    if (trackingNumber) order.trackingNumber = trackingNumber;
    if (carrier) order.carrier = carrier;
    if (status === 'delivered') order.deliveredAt = new Date();

    order.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || `Status updated to ${status}`
    });

    await order.save();

    // Notify user
    await Notification.create({
      user: order.user,
      type: 'order',
      title: `Order ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your order ${order.orderNumber} status has been updated to ${status}.`,
      link: `/dashboard/orders/${order._id}`
    });

    res.status(200).json({ success: true, data: order });
  } catch (error: any) {
    logger.error('Update order status error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};
