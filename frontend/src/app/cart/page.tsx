'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag,
  Truck, Shield, RotateCcw, AlertCircle
} from 'lucide-react';
import api from '@/lib/api';
import { RootState } from '@/store';
import { fetchCart, updateQuantityAsync, removeFromCartAsync, applyCouponAsync, removeCoupon } from '@/store/cartSlice';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';

export default function CartPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { cart, isLoading } = useSelector((state: RootState) => state.cart);
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart() as any);
    }
  }, [dispatch, isAuthenticated]);

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    dispatch(updateQuantityAsync({ itemId, quantity: newQuantity }) as any);
  };

  const handleRemove = (itemId: string) => {
    dispatch(removeFromCartAsync(itemId) as any);
    toast.success('Item removed from cart');
  };

  const handleApplyCoupon = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const code = formData.get('coupon') as string;
    if (code) {
      const result = await dispatch(applyCouponAsync(code) as any);
      if (result.meta.requestStatus === 'fulfilled') {
        toast.success('Coupon applied successfully');
      } else {
        toast.error(result.payload || 'Invalid coupon');
      }
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-black pt-32">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-24">
          <ShoppingBag className="w-16 h-16 text-cream/20 mx-auto mb-4" />
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream mb-2">Please Sign In</h2>
          <p className="text-cream/50 mb-6">Sign in to view your cart and continue shopping</p>
          <Link href="/login" className="inline-flex items-center gap-2 px-8 py-3 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors">
            Sign In <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-black pt-32">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-96 shimmer-bg rounded-lg" />
        </div>
        <Footer />
      </main>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main className="min-h-screen bg-black pt-32">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-24">
          <ShoppingBag className="w-16 h-16 text-cream/20 mx-auto mb-4" />
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream mb-2">Your Cart is Empty</h2>
          <p className="text-cream/50 mb-6">Discover our exquisite collection and add your favorites</p>
          <Link href="/shop" className="inline-flex items-center gap-2 px-8 py-3 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors">
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black pt-32">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl lg:text-4xl text-cream mb-8">
          Shopping <span className="gold-text italic">Cart</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.items.map((item: any) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex gap-4 p-4 bg-black-light rounded-lg border border-gold/10"
                >
                  <div className="relative w-24 h-24 shrink-0 rounded-lg overflow-hidden">
                    <Image
                      src={item.product.images?.[0] || '/images/placeholder.jpg'}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link href={`/product/${item.product.slug || '#'}`} className="text-cream font-medium hover:text-gold transition-colors line-clamp-1">
                          {item.product.name || 'Unknown Product'}
                        </Link>
                        <p className="text-cream/50 text-sm">{item.product.brand || 'Unknown Brand'}</p>
                        {item.variant && <p className="text-gold-muted text-xs mt-1">Size: {item.variant}</p>}
                      </div>
                      <button
                        onClick={() => handleRemove(item._id)}
                        className="p-2 text-cream/30 hover:text-red-400 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center border border-gold/20 text-cream hover:border-gold transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-cream">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center border border-gold/20 text-cream hover:border-gold transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-gold font-bold">₹{((item.price || 0) * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-32 h-fit">
            <div className="p-6 bg-black-light rounded-lg border border-gold/10 space-y-6">
              <h2 className="font-[family-name:var(--font-playfair)] text-xl text-cream">Order Summary</h2>

              {/* Coupon */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
                  <input
                    name="coupon"
                    type="text"
                    placeholder="Enter coupon code"
                    defaultValue={cart.coupon || ''}
                    className="w-full pl-10 pr-4 py-2 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 border border-gold/30 text-gold hover:bg-gold/5 transition-colors text-sm tracking-wider uppercase"
                >
                  Apply
                </button>
              </form>
              {cart.coupon && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-green-400">Coupon: {cart.coupon}</span>
                  <button
                    onClick={() => dispatch(removeCoupon() as any)}
                    className="text-cream/40 hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Totals */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-cream/60">
                  <span>Subtotal</span>
                  <span>₹{cart.subtotal.toLocaleString()}</span>
                </div>
                {cart.couponDiscount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Discount</span>
                    <span>-₹{cart.couponDiscount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-cream/60">
                  <span>Tax (18% GST)</span>
                  <span>₹{cart.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-cream/60">
                  <span>Shipping</span>
                  <span>{cart.shipping === 0 ? 'Free' : `₹${cart.shipping}`}</span>
                </div>
                <div className="pt-3 border-t border-gold/10 flex justify-between text-lg font-bold">
                  <span className="text-cream">Total</span>
                  <span className="text-gold">₹{cart.total.toLocaleString()}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={() => router.push('/checkout')}
                className="w-full flex items-center justify-center gap-3 py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-5 h-5" />
              </button>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-gold/10">
                <div className="text-center"><Truck className="w-4 h-4 text-gold mx-auto mb-1" /><p className="text-cream/40 text-[10px]">Free Shipping</p></div>
                <div className="text-center"><Shield className="w-4 h-4 text-gold mx-auto mb-1" /><p className="text-cream/40 text-[10px]">Secure</p></div>
                <div className="text-center"><RotateCcw className="w-4 h-4 text-gold mx-auto mb-1" /><p className="text-cream/40 text-[10px]">Returns</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
