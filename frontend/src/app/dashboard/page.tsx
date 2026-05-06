'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ShoppingBag, DollarSign, Package, Clock,
  ChevronRight, Star, Eye
} from 'lucide-react';
import api from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';

export default function DashboardOverview() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response = await api.get('/users/dashboard');
      return response.data.data;
    }
  });

  if (isLoading) {
    return <div className="h-96 shimmer-bg rounded-lg" />;
  }

  const stats = data?.stats || {};
  const recentOrders = data?.recentOrders || [];
  const recentlyViewed = data?.recentlyViewed || [];

  const statCards = [
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: ShoppingBag, color: 'text-gold' },
    { label: 'Total Spent', value: `₹${(stats.totalSpent || 0).toLocaleString()}`, icon: DollarSign, color: 'text-green-400' },
    { label: 'Items Bought', value: stats.totalItems || 0, icon: Package, color: 'text-blue-400' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-6 bg-black-light rounded-lg border border-gold/10"
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold text-cream">{stat.value}</p>
            <p className="text-cream/50 text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="p-6 bg-black-light rounded-lg border border-gold/10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-[family-name:var(--font-playfair)] text-xl text-cream">Recent Orders</h3>
          <Link href="/dashboard/orders" className="text-gold text-sm hover:text-gold-light transition-colors flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <div className="text-center py-8">
            <Package className="w-12 h-12 text-cream/20 mx-auto mb-3" />
            <p className="text-cream/50">No orders yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentOrders.map((order: any) => (
              <Link
                key={order._id}
                href={`/dashboard/orders/${order._id}`}
                className="flex items-center justify-between p-4 bg-black rounded-lg hover:bg-gold/5 transition-colors"
              >
                <div>
                  <p className="text-cream font-medium">{order.orderNumber}</p>
                  <p className="text-cream/50 text-sm">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-gold font-medium">₹{order.totalAmount.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-1 rounded ${
                    order.orderStatus === 'delivered' ? 'bg-green-500/20 text-green-400' :
                    order.orderStatus === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                    'bg-gold/20 text-gold'
                  }`}>
                    {order.orderStatus}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <div>
          <h3 className="font-[family-name:var(--font-playfair)] text-xl text-cream mb-6">Recently Viewed</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {recentlyViewed.map((product: any, index: number) => (
              <ProductCard key={product._id} product={product} index={index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
