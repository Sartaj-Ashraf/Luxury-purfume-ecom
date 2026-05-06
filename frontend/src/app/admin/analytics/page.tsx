'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Eye, MousePointer, ShoppingCart, CreditCard, Search,
  TrendingUp, Users, Clock
} from 'lucide-react';
import api from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState('30');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics', period],
    queryFn: async () => {
      const response = await api.get(`/analytics/dashboard?period=${period}`);
      return response.data.data;
    }
  });

  const { data: productAnalytics } = useQuery({
    queryKey: ['product-analytics', period],
    queryFn: async () => {
      const response = await api.get(`/analytics/products?period=${period}`);
      return response.data.data;
    }
  });

  if (isLoading) {
    return <div className="h-96 shimmer-bg rounded-lg" />;
  }

  const overview = data?.overview || {};
  const conversionFunnel = data?.conversionFunnel || [];
  const topSearched = data?.topSearched || [];
  const trafficByPage = data?.trafficByPage || [];
  const hourlyStats = data?.hourlyStats || [];

  const statCards = [
    { label: 'Page Views', value: overview.pageViews || 0, icon: Eye, color: 'text-blue-400' },
    { label: 'Product Clicks', value: overview.productClicks || 0, icon: MousePointer, color: 'text-purple-400' },
    { label: 'Add to Cart', value: overview.addToCartEvents || 0, icon: ShoppingCart, color: 'text-orange-400' },
    { label: 'Purchases', value: overview.purchases || 0, icon: CreditCard, color: 'text-green-400' },
  ];

  const COLORS = ['#d4af37', '#c9a84c', '#a67c79', '#8b7355', '#6b5b3d'];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">Analytics Dashboard</h2>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="px-4 py-2 bg-black-light border border-gold/20 text-cream text-sm focus:outline-none focus:border-gold"
        >
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-6 bg-black-light rounded-lg border border-gold/10"
          >
            <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
            <p className="text-2xl font-bold text-cream">{stat.value.toLocaleString()}</p>
            <p className="text-cream/50 text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Conversion Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 bg-black-light rounded-lg border border-gold/10 text-center">
          <TrendingUp className="w-8 h-8 text-gold mx-auto mb-3" />
          <p className="text-3xl font-bold text-cream">{overview.conversionRate?.toFixed(2)}%</p>
          <p className="text-cream/50 text-sm">Conversion Rate</p>
        </div>
        <div className="p-6 bg-black-light rounded-lg border border-gold/10 text-center">
          <Users className="w-8 h-8 text-gold mx-auto mb-3" />
          <p className="text-3xl font-bold text-cream">{overview.searches || 0}</p>
          <p className="text-cream/50 text-sm">Total Searches</p>
        </div>
        <div className="p-6 bg-black-light rounded-lg border border-gold/10 text-center">
          <Clock className="w-8 h-8 text-gold mx-auto mb-3" />
          <p className="text-3xl font-bold text-cream">{overview.cartAbandonment?.toFixed(2)}%</p>
          <p className="text-cream/50 text-sm">Cart Abandonment</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-black-light rounded-lg border border-gold/10">
          <h3 className="text-cream font-medium mb-6">Conversion Funnel</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={conversionFunnel} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.1)" />
              <XAxis type="number" stroke="#666" fontSize={12} />
              <YAxis dataKey="_id" type="category" stroke="#666" fontSize={12} width={100} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '8px' }}
                labelStyle={{ color: '#d4af37' }}
                itemStyle={{ color: '#f5f0e8' }}
              />
              <Bar dataKey="count" fill="#d4af37" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6 bg-black-light rounded-lg border border-gold/10">
          <h3 className="text-cream font-medium mb-6">Top Searched Terms</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topSearched}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.1)" />
              <XAxis dataKey="_id" stroke="#666" fontSize={10} angle={-45} textAnchor="end" height={60} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '8px' }}
                labelStyle={{ color: '#d4af37' }}
                itemStyle={{ color: '#f5f0e8' }}
              />
              <Bar dataKey="count" fill="#d4af37" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Product Analytics */}
      <div className="p-6 bg-black-light rounded-lg border border-gold/10">
        <h3 className="text-cream font-medium mb-6">Product Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gold/10">
                <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Product</th>
                <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Views</th>
                <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Add to Cart</th>
                <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Purchases</th>
                <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {(productAnalytics || []).map((product: any, index: number) => (
                <motion.tr
                  key={product._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-gold/5"
                >
                  <td className="px-4 py-3 text-cream text-sm">{product.name}</td>
                  <td className="px-4 py-3 text-cream/60 text-sm text-right">{product.views}</td>
                  <td className="px-4 py-3 text-cream/60 text-sm text-right">{product.addToCart}</td>
                  <td className="px-4 py-3 text-gold text-sm text-right">{product.purchases}</td>
                  <td className="px-4 py-3 text-cream/60 text-sm text-right">{product.conversionRate?.toFixed(2)}%</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
