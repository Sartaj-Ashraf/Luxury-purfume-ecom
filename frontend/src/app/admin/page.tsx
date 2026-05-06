'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  DollarSign, ShoppingBag, Users, Package, TrendingUp,
  ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import api from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const response = await api.get('/admin/dashboard');
      return response.data.data;
    }
  });

  if (isLoading) {
    return <div className="h-96 shimmer-bg rounded-lg" />;
  }

  const stats = data?.stats || {};
  const salesData = data?.salesData || [];
  const topProducts = data?.topProducts || [];
  const lowStock = data?.lowStockProducts || [];

  const statCards = [
    { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, change: '+12%', up: true },
    { label: 'Total Orders', value: stats.totalOrders || 0, icon: ShoppingBag, change: '+8%', up: true },
    { label: 'Active Users', value: stats.totalUsers || 0, icon: Users, change: '+15%', up: true },
    { label: 'Products', value: stats.totalProducts || 0, icon: Package, change: '-2%', up: false },
  ];

  return (
    <div className="space-y-8">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">Dashboard Overview</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-6 bg-black-light rounded-lg border border-gold/10"
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className="w-6 h-6 text-gold" />
              <span className={`flex items-center gap-1 text-xs ${stat.up ? 'text-green-400' : 'text-red-400'}`}>
                {stat.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-cream">{stat.value}</p>
            <p className="text-cream/50 text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-black-light rounded-lg border border-gold/10">
          <h3 className="text-cream font-medium mb-6">Revenue (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.1)" />
              <XAxis dataKey="_id" stroke="#666" fontSize={12} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '8px' }}
                labelStyle={{ color: '#d4af37' }}
                itemStyle={{ color: '#f5f0e8' }}
              />
              <Line type="monotone" dataKey="revenue" stroke="#d4af37" strokeWidth={2} dot={{ fill: '#d4af37' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="p-6 bg-black-light rounded-lg border border-gold/10">
          <h3 className="text-cream font-medium mb-6">Orders (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.1)" />
              <XAxis dataKey="_id" stroke="#666" fontSize={12} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid rgba(212,175,55,0.3)', borderRadius: '8px' }}
                labelStyle={{ color: '#d4af37' }}
                itemStyle={{ color: '#f5f0e8' }}
              />
              <Bar dataKey="orders" fill="#d4af37" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products */}
      <div className="p-6 bg-black-light rounded-lg border border-gold/10">
        <h3 className="text-cream font-medium mb-6">Top Selling Products</h3>
        <div className="space-y-3">
          {topProducts.map((product: any, index: number) => (
            <div key={product._id} className="flex items-center gap-4 p-3 bg-black rounded-lg">
              <span className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold text-sm font-bold">
                {index + 1}
              </span>
              <div className="flex-1">
                <p className="text-cream text-sm">{product.name}</p>
                <p className="text-cream/50 text-xs">{product.totalSold} sold</p>
              </div>
              <p className="text-gold text-sm">₹{product.revenue.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="p-6 bg-red-500/5 rounded-lg border border-red-500/20">
          <h3 className="text-red-400 font-medium mb-4">Low Stock Alert</h3>
          <div className="space-y-2">
            {lowStock.map((product: any) => (
              <div key={product._id} className="flex items-center justify-between text-sm">
                <span className="text-cream">{product.name}</span>
                <span className="text-red-400">{product.stock} left</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
