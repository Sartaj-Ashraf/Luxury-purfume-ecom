'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, Star, Trash2, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminReviewsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reviews', page, search],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');
      if (search) params.set('search', search);
      const response = await api.get(`/admin/reviews?${params.toString()}`);
      return response.data;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async ({ productId, reviewId }: { productId: string; reviewId: string }) => {
      const response = await api.delete(`/admin/reviews/${productId}/${reviewId}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.success('Review deleted');
    }
  });

  const reviews = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">Reviews</h2>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
        <input
          type="text"
          placeholder="Search reviews..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full pl-10 pr-4 py-2 bg-black-light border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold text-sm"
        />
      </div>

      {isLoading ? (
        <div className="h-96 shimmer-bg rounded-lg" />
      ) : (
        <div className="bg-black-light rounded-lg border border-gold/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gold/10">
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Product</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">User</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Rating</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Review</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Verified</th>
                  <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review: any) => (
                  <motion.tr
                    key={review._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-gold/5 hover:bg-gold/5 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <p className="text-cream text-sm">{review.productName}</p>
                      <p className="text-cream/40 text-xs">{review.productSlug}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-cream text-sm">{review.user?.name || 'Anonymous'}</p>
                      <p className="text-cream/40 text-xs">{review.user?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'text-gold fill-gold' : 'text-cream/20'}`} />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-cream text-sm font-medium">{review.title}</p>
                      <p className="text-cream/50 text-xs line-clamp-2">{review.comment}</p>
                    </td>
                    <td className="px-4 py-3">
                      {review.isVerifiedPurchase ? (
                        <span className="flex items-center gap-1 text-green-400 text-xs">
                          <CheckCircle className="w-3 h-3" /> Verified
                        </span>
                      ) : (
                        <span className="text-cream/30 text-xs">Not verified</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteMutation.mutate({ productId: review.productId, reviewId: review._id })}
                        className="p-2 text-cream/30 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gold/10">
              <p className="text-cream/40 text-sm">
                Showing {((page - 1) * pagination.limit) + 1} - {Math.min(page * pagination.limit, pagination.total)} of {pagination.total}
              </p>
              <div className="flex gap-2">
                <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1} className="p-2 border border-gold/20 text-cream/50 hover:text-gold disabled:opacity-30">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setPage(Math.min(pagination.pages, page + 1))} disabled={page === pagination.pages} className="p-2 border border-gold/20 text-cream/50 hover:text-gold disabled:opacity-30">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
