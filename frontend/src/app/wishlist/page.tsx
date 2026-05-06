'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import { RootState } from '@/store';
import { fetchWishlist } from '@/store/wishlistSlice';
import ProductCard from '@/components/product/ProductCard';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const { items: wishlistIds } = useSelector((state: RootState) => state.wishlist);
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchWishlist() as any);
    }
  }, [dispatch, isAuthenticated]);

  const { data: products, isLoading } = useQuery({
    queryKey: ['wishlist-products'],
    queryFn: async () => {
      const response = await api.get('/wishlist');
      return response.data.data?.products || [];
    },
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-black pt-32">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 text-center py-24">
          <Heart className="w-16 h-16 text-cream/20 mx-auto mb-4" />
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream mb-2">Please Sign In</h2>
          <p className="text-cream/50 mb-6">Sign in to view your wishlist</p>
          <Link href="/login" className="inline-flex items-center gap-2 px-8 py-3 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors">
            Sign In <ArrowRight className="w-4 h-4" />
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
          My <span className="gold-text italic">Wishlist</span>
        </h1>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] shimmer-bg rounded-lg" />
            ))}
          </div>
        ) : !products || products.length === 0 ? (
          <div className="text-center py-24">
            <Heart className="w-16 h-16 text-cream/20 mx-auto mb-4" />
            <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream mb-2">Your Wishlist is Empty</h2>
            <p className="text-cream/50 mb-6">Save your favorite fragrances for later</p>
            <Link href="/shop" className="inline-flex items-center gap-2 px-8 py-3 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors">
              Explore Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product: any, index: number) => (
              <ProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
