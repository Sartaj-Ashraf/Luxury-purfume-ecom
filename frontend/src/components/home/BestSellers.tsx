'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import api from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';
import { Product } from '@/types';

export default function BestSellers() {
  const { data: products, isLoading } = useQuery({
    queryKey: ['best-sellers'],
    queryFn: async () => {
      const response = await api.get('/products?isBestSeller=true&limit=4');
      return response.data.data as Product[];
    }
  });

  return (
    <section className="py-24 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-gold" />
            <span className="text-gold tracking-[0.3em] uppercase text-sm">Most Popular</span>
          </div>
          <h2 className="font-[family-name:var(--font-playfair)] text-4xl lg:text-5xl text-cream">
            Best <span className="gold-text italic">Sellers</span>
          </h2>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] shimmer-bg rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products?.map((product, index) => (
              <ProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
