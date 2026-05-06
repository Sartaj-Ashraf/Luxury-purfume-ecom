'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Star, MessageSquare, Calendar } from 'lucide-react';
import api from '@/lib/api';
import Link from 'next/link';

export default function DashboardReviewsPage() {
  // This would fetch user's reviews - for now showing placeholder
  return (
    <div className="space-y-8">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">My Reviews</h2>

      <div className="text-center py-16">
        <MessageSquare className="w-12 h-12 text-cream/20 mx-auto mb-3" />
        <p className="text-cream/50">Your reviews will appear here</p>
        <p className="text-cream/30 text-sm mt-2">Review products you have purchased to help other customers</p>
      </div>
    </div>
  );
}
