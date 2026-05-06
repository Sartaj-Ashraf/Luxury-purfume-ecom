import mongoose, { Schema, Document } from 'mongoose';
import slugify from 'slugify';

export interface IReviewDocument extends Document {
  user: mongoose.Types.ObjectId;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  helpful: number;
}

export interface IProductDocument extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice?: number;
  images: string[];
  category: string;
  subcategory?: string;
  fragranceType: string;
  tags: string[];
  stock: number;
  variants: any[];
  ratings: {
    average: number;
    count: number;
  };
  reviews: IReviewDocument[];
  isActive: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  sku: string;
  brand: string;
  volume: string;
  gender: string;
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
}

const ReviewSchema = new Schema<IReviewDocument>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true, maxlength: 100 },
  comment: { type: String, required: true, maxlength: 1000 },
  images: [{ type: String }],
  isVerifiedPurchase: { type: Boolean, default: false },
  helpful: { type: Number, default: 0 }
}, { timestamps: true });

const VariantSchema = new Schema({
  size: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  stock: { type: Number, required: true, default: 0 },
  sku: { type: String, required: true }
}, { _id: true });

const ProductSchema = new Schema<IProductDocument>({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters']
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  discountPrice: {
    type: Number,
    min: [0, 'Discount price cannot be negative'],
    validate: {
      validator: function(this: IProductDocument, value: number) {
        return value < this.price;
      },
      message: 'Discount price must be less than regular price'
    }
  },
  images: [{ type: String, required: true }],
  category: {
    type: String,
    required: true,
    enum: ['perfumes', 'gift-sets', 'attars', 'body-mists', 'home-fragrances', 'accessories']
  },
  subcategory: { type: String },
  fragranceType: {
    type: String,
    required: true,
    enum: ['oud', 'floral', 'woody', 'musk', 'citrus', 'oriental', 'fresh', 'spicy']
  },
  tags: [{ type: String }],
  stock: { type: Number, required: true, default: 0, min: 0 },
  variants: [VariantSchema],
  ratings: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 }
  },
  reviews: [ReviewSchema],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  sku: { type: String, required: true, unique: true },
  brand: { type: String, required: true },
  volume: { type: String, required: true },
  gender: {
    type: String,
    required: true,
    enum: ['men', 'women', 'unisex']
  },
  concentration: {
    type: String,
    required: true,
    enum: ['parfum', 'edp', 'edt', 'edc', 'aftershave']
  },
  notes: {
    top: [{ type: String }],
    middle: [{ type: String }],
    base: [{ type: String }]
  },
  ingredients: [{ type: String }],
  countryOfOrigin: { type: String, default: 'UAE' },
  yearReleased: { type: Number },
  viewCount: { type: Number, default: 0 },
  purchaseCount: { type: Number, default: 0 }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for search & filtering
ProductSchema.index({ name: 'text', description: 'text', tags: 'text', brand: 'text' });
ProductSchema.index({ slug: 1 });
ProductSchema.index({ category: 1 });
ProductSchema.index({ fragranceType: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ isActive: 1, isFeatured: 1 });
ProductSchema.index({ isBestSeller: 1 });
ProductSchema.index({ ratings: -1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ viewCount: -1 });
ProductSchema.index({ purchaseCount: -1 });
ProductSchema.index({ gender: 1 });
ProductSchema.index({ brand: 1 });

// Auto-generate slug
ProductSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Date.now().toString(36);
  }
  next();
});

// Virtual for discount percentage
ProductSchema.virtual('discountPercentage').get(function() {
  if (this.discountPrice && this.price > 0) {
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  return 0;
});

// Virtual for final price
ProductSchema.virtual('finalPrice').get(function() {
  return this.discountPrice || this.price;
});

// Method to update ratings
ProductSchema.methods.updateRatings = async function() {
  const reviews = this.reviews;
  if (reviews.length === 0) {
    this.ratings.average = 0;
    this.ratings.count = 0;
  } else {
    const total = reviews.reduce((sum: number, review: any) => sum + review.rating, 0);
    this.ratings.average = Math.round((total / reviews.length) * 10) / 10;
    this.ratings.count = reviews.length;
  }
  await this.save({ validateBeforeSave: false });
};

export default mongoose.model<IProductDocument>('Product', ProductSchema);
