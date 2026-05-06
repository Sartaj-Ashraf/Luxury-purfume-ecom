'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Star, ThumbsUp, MessageSquare, Filter, CheckCircle,
  Send, Image as ImageIcon
} from 'lucide-react';
import api from '@/lib/api';
import { RootState } from '@/store';
import toast from 'react-hot-toast';

interface ReviewSectionProps {
  productId: string;
}

export default function ReviewSection({ productId }: ReviewSectionProps) {
  const [sort, setSort] = useState('latest');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isWriting, setIsWriting] = useState(false);
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', productId, sort],
    queryFn: async () => {
      const response = await api.get(`/products/${productId}/reviews?sort=${sort}`);
      return response.data.data;
    }
  });

  const addReviewMutation = useMutation({
    mutationFn: async (reviewData: any) => {
      const response = await api.post(`/products/${productId}/reviews`, reviewData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      setTitle('');
      setComment('');
      setRating(5);
      setIsWriting(false);
      toast.success('Review submitted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to submit review');
    }
  });

  const helpfulMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      const response = await api.put(`/products/${productId}/reviews/${reviewId}/helpful`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !comment.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    addReviewMutation.mutate({ rating, title, comment });
  };

  const reviews = data?.reviews || [];
  const ratings = data?.ratings || { average: 0, count: 0 };
  const distribution = data?.distribution || [];

  return (
    <section className="py-16 border-t border-gold/10">
      <div className="max-w-4xl mx-auto">
        <h2 className="font-[family-name:var(--font-playfair)] text-3xl text-cream mb-8">
          Customer <span className="gold-text italic">Reviews</span>
        </h2>

        {/* Rating Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 p-6 bg-black-light rounded-lg border border-gold/10">
          <div className="text-center md:text-left">
            <div className="text-5xl font-bold text-gold mb-2">{ratings.average}</div>
            <div className="flex items-center justify-center md:justify-start gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-5 h-5 ${i < Math.round(ratings.average) ? 'text-gold fill-gold' : 'text-cream/20'}`} />
              ))}
            </div>
            <p className="text-cream/50 text-sm">Based on {ratings.count} reviews</p>
          </div>
          <div className="space-y-2">
            {distribution.map((item: any) => (
              <div key={item.star} className="flex items-center gap-3">
                <span className="text-cream/60 text-sm w-8">{item.star}★</span>
                <div className="flex-1 h-2 bg-black rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="h-full bg-gold rounded-full"
                  />
                </div>
                <span className="text-cream/40 text-sm w-8 text-right">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Write Review */}
        {isAuthenticated && (
          <div className="mb-8">
            {!isWriting ? (
              <button
                onClick={() => setIsWriting(true)}
                className="flex items-center gap-2 px-6 py-3 border border-gold/30 text-gold hover:bg-gold/5 transition-colors tracking-wider uppercase text-sm"
              >
                <MessageSquare className="w-4 h-4" />
                Write a Review
              </button>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleSubmit}
                className="p-6 bg-black-light rounded-lg border border-gold/10 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-cream font-medium">Write Your Review</h3>
                  <button onClick={() => setIsWriting(false)} className="text-cream/50 hover:text-cream">✕</button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-cream/60 text-sm">Your Rating:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1"
                      >
                        <Star className={`w-6 h-6 ${star <= rating ? 'text-gold fill-gold' : 'text-cream/20'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Review Title"
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold"
                />
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this fragrance..."
                  rows={4}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold resize-none"
                />
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsWriting(false)}
                    className="px-6 py-2 text-cream/60 hover:text-cream transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={addReviewMutation.isPending}
                    className="px-6 py-2 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors disabled:opacity-50"
                  >
                    {addReviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </motion.form>
            )}
          </div>
        )}

        {/* Sort */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-cream/50 text-sm">{reviews.length} reviews</p>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-cream/50" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent text-cream/60 text-sm focus:outline-none cursor-pointer"
            >
              <option value="latest">Most Recent</option>
              <option value="highest">Highest Rated</option>
              <option value="lowest">Lowest Rated</option>
              <option value="helpful">Most Helpful</option>
            </select>
          </div>
        </div>

        {/* Reviews List */}
        <div className="space-y-6">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-6 bg-black-light rounded-lg border border-gold/10 shimmer-bg h-40" />
            ))
          ) : reviews.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-cream/20 mx-auto mb-4" />
              <p className="text-cream/50">No reviews yet. Be the first to review!</p>
            </div>
          ) : (
            reviews.map((review: any) => (
              <motion.div
                key={review._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-black-light rounded-lg border border-gold/10"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold font-medium">
                      {review.user?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-cream font-medium">{review.user?.name || 'Anonymous'}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'text-gold fill-gold' : 'text-cream/20'}`} />
                          ))}
                        </div>
                        {review.isVerifiedPurchase && (
                          <span className="flex items-center gap-1 text-green-400 text-xs">
                            <CheckCircle className="w-3 h-3" /> Verified Purchase
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-cream/40 text-sm">
                    {new Date(review.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <h4 className="text-cream font-medium mb-2">{review.title}</h4>
                <p className="text-cream/60 text-sm leading-relaxed mb-4">{review.comment}</p>
                <button
                  onClick={() => helpfulMutation.mutate(review._id)}
                  className="flex items-center gap-2 text-cream/50 hover:text-gold text-sm transition-colors"
                >
                  <ThumbsUp className="w-4 h-4" />
                  Helpful ({review.helpful})
                </button>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
