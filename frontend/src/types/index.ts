export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'superadmin';
  avatar?: string;
  phone?: string;
  isEmailVerified: boolean;
  addresses: Address[];
  wishlist: string[];
  recentlyViewed: string[];
}

export interface Address {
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

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  discountPercentage?: number;
  finalPrice?: number;
  images: string[];
  category: string;
  subcategory?: string;
  fragranceType: string;
  tags: string[];
  stock: number;
  variants: ProductVariant[];
  ratings: {
    average: number;
    count: number;
  };
  reviews: Review[];
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  sku: string;
  brand: string;
  volume: string;
  gender: 'men' | 'women' | 'unisex';
  concentration: string;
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
  createdAt: string;
}

export interface ProductVariant {
  _id: string;
  size: string;
  price: number;
  discountPrice?: number;
  stock: number;
  sku: string;
}

export interface Review {
  _id: string;
  user: {
    _id: string;
    name: string;
    avatar?: string;
  };
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  helpful: number;
  createdAt: string;
}

export interface Cart {
  _id: string;
  items: CartItem[];
  coupon?: string;
  couponDiscount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

export interface CartItem {
  _id: string;
  product: Product;
  variant?: string;
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  totalAmount: number;
  coupon?: string;
  paymentStatus: string;
  orderStatus: string;
  shippingAddress: Address;
  billingAddress: Address;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentMethod?: string;
  trackingNumber?: string;
  carrier?: string;
  estimatedDelivery?: string;
  deliveredAt?: string;
  returnRequest?: ReturnRequest;
  statusHistory: StatusHistory[];
  createdAt: string;
}

export interface OrderItem {
  product: string | Product;
  variant?: string;
  quantity: number;
  price: number;
  name: string;
  image: string;
}

export interface ReturnRequest {
  reason: string;
  status: string;
  requestedAt: string;
  resolvedAt?: string;
  refundAmount: number;
}

export interface StatusHistory {
  status: string;
  timestamp: string;
  note?: string;
}

export interface Coupon {
  _id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
}

export interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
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

export interface FilterOptions {
  brands: string[];
  fragranceTypes: string[];
  categories: string[];
  priceRange: { minPrice: number; maxPrice: number };
  genders: string[];
  concentrations: string[];
}

export interface DashboardStats {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    totalUsers: number;
    totalProducts: number;
    conversionRate: number;
    avgOrderValue: number;
  };
  recentOrders: Order[];
  salesData: any[];
  topProducts: any[];
  lowStockProducts: any[];
  userGrowth: any[];
  orderStatusStats: any[];
}
