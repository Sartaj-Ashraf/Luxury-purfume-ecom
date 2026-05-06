'use client';

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Heart, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import { RootState } from '@/store';
import { fetchWishlist } from '@/store/wishlistSlice';
import ProductCard from '@/components/product/ProductCard';
import Link from 'next/link';

export default function DashboardWishlistPage() {
  const dispatch = useDispatch();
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

  return (
    <div className="space-y-8">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">My Wishlist</h2>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="aspect-[3/4] shimmer-bg rounded-lg" />
          ))}
        </div>
      ) : !products || products.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="w-12 h-12 text-cream/20 mx-auto mb-3" />
          <p className="text-cream/50">Your wishlist is empty</p>
          <Link href="/shop" className="inline-flex items-center gap-2 mt-4 text-gold hover:text-gold-light transition-colors text-sm">
            Explore Collection <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product: any, index: number) => (
            <ProductCard key={product._id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
