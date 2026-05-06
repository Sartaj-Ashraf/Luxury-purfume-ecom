import mongoose, { Schema, Document } from 'mongoose';

export interface ICartDocument extends Document {
  user: mongoose.Types.ObjectId;
  items: any[];
  coupon?: string;
  couponDiscount: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

const CartItemSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  variant: { type: String },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  price: { type: Number, required: true }
}, { _id: true });

const CartSchema = new Schema<ICartDocument>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [CartItemSchema],
  coupon: { type: String },
  couponDiscount: { type: Number, default: 0 },
  subtotal: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  shipping: { type: Number, default: 0 },
  total: { type: Number, default: 0 }
}, { timestamps: true });

CartSchema.index({ user: 1 });

export default mongoose.model<ICartDocument>('Cart', CartSchema);
