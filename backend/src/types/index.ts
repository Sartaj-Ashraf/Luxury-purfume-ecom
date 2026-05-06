export interface IUser {
  _id: string;
  email: string;
  password?: string;
  name: string;
  avatar?: string;
  phone?: string;
  role: 'user' | 'admin' | 'superadmin';
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  googleId?: string;
  addresses: IAddress[];
  wishlist: string[];
  recentlyViewed: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IAddress {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface IProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  images: string[];
  category: string;
  subcategory?: string;
  fragranceType: 'oud' | 'floral' | 'woody' | 'musk' | 'citrus' | 'oriental' | 'fresh' | 'spicy';
  tags: string[];
  stock: number;
  variants: IProductVariant[];
  ratings: {
    average: number;
    count: number;
  };
  reviews: IReview[];
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  sku: string;
  brand: string;
  volume: string;
  gender: 'men' | 'women' | 'unisex';
  concentration: 'parfum' | 'edp' | 'edt' | 'edc' | 'aftershave';
  notes: {
    top: string[];
    middle: string[];
    base: string[];
  };
  ingredients: string[];
  countryOfOrigin: string;
  yearReleased?: number;
  viewCount: number;
  purchaseCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductVariant {
  _id: string;
  size: string;
  price: number;
  discountPrice?: number;
  stock: number;
  sku: string;
}

export interface IReview {
  _id: string;
  user: string | IUser;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  helpful: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICart {
  _id: string;
  user: string;
  items: ICartItem[];
  coupon?: string;
  couponDiscount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  updatedAt: Date;
}

export interface ICartItem {
  product: string | IProduct;
  variant?: string;
  quantity: number;
  price: number;
}

export interface IOrder {
  _id: string;
  user: string;
  orderNumber: string;
  items: IOrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  totalAmount: number;
  coupon?: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  shippingAddress: IAddress;
  billingAddress: IAddress;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentMethod?: string;
  trackingNumber?: string;
  carrier?: string;
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  returnRequest?: IReturnRequest;
  statusHistory: IStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderItem {
  product: string | IProduct;
  variant?: string;
  quantity: number;
  price: number;
  name: string;
  image: string;
}

export interface IReturnRequest {
  reason: string;
  status: 'requested' | 'approved' | 'rejected' | 'completed';
  requestedAt: Date;
  resolvedAt?: Date;
  refundAmount: number;
}

export interface IStatusHistory {
  status: string;
  timestamp: Date;
  note?: string;
}

export interface ICoupon {
  _id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usageCount: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  applicableCategories?: string[];
  applicableProducts?: string[];
}

export interface IWishlist {
  _id: string;
  user: string;
  products: string[];
  updatedAt: Date;
}

export interface IAnalytics {
  _id: string;
  type: 'page_view' | 'product_click' | 'add_to_cart' | 'purchase' | 'search' | 'wishlist_add';
  user?: string;
  sessionId: string;
  product?: string;
  page?: string;
  searchQuery?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface INotification {
  _id: string;
  user: string;
  type: 'order' | 'promotion' | 'system' | 'review';
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
