import mongoose, { Schema, Document } from 'mongoose';

export interface IAnalyticsDocument extends Document {
  type: string;
  user?: mongoose.Types.ObjectId;
  sessionId: string;
  product?: mongoose.Types.ObjectId;
  page?: string;
  searchQuery?: string;
  metadata?: Record<string, any>;
}

const AnalyticsSchema = new Schema<IAnalyticsDocument>({
  type: {
    type: String,
    required: true,
    enum: ['page_view', 'product_click', 'add_to_cart', 'purchase', 'search', 'wishlist_add', 'review_add', 'checkout_start']
  },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  sessionId: { type: String, required: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product' },
  page: { type: String },
  searchQuery: { type: String },
  metadata: { type: Schema.Types.Mixed }
}, { timestamps: true });

// TTL index - auto-delete after 90 days
AnalyticsSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });
AnalyticsSchema.index({ type: 1, createdAt: -1 });
AnalyticsSchema.index({ user: 1, createdAt: -1 });
AnalyticsSchema.index({ product: 1, createdAt: -1 });
AnalyticsSchema.index({ sessionId: 1 });

export default mongoose.model<IAnalyticsDocument>('Analytics', AnalyticsSchema);
