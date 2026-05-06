'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, ChevronLeft, ChevronRight, Truck, CheckCircle } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400',
  confirmed: 'bg-blue-500/20 text-blue-400',
  processing: 'bg-purple-500/20 text-purple-400',
  shipped: 'bg-cyan-500/20 text-cyan-400',
  delivered: 'bg-green-500/20 text-green-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

export default function AdminOrdersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [updateStatus, setUpdateStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page, search, status],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const response = await api.get(`/orders/admin/all?${params.toString()}`);
      return response.data;
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, trackingNumber, carrier }: any) => {
      const response = await api.put(`/orders/admin/${id}/status`, {
        status,
        trackingNumber,
        carrier,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      setSelectedOrder(null);
      toast.success('Order status updated');
    }
  });

  const orders = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">Orders</h2>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
          <input
            type="text"
            placeholder="Search orders..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 bg-black-light border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="px-4 py-2 bg-black-light border border-gold/20 text-cream text-sm focus:outline-none focus:border-gold"
        >
          <option value="">All Status</option>
          {Object.keys(statusColors).map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      {isLoading ? (
        <div className="h-96 shimmer-bg rounded-lg" />
      ) : (
        <div className="bg-black-light rounded-lg border border-gold/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gold/10">
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Order</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Customer</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Total</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Status</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Date</th>
                  <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order: any) => (
                  <motion.tr
                    key={order._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-gold/5 hover:bg-gold/5 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <p className="text-cream text-sm font-medium">{order.orderNumber}</p>
                      <p className="text-cream/40 text-xs">{order.items.length} items</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-cream text-sm">{order.user?.name || 'Guest'}</p>
                      <p className="text-cream/40 text-xs">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-gold text-sm font-medium">
                      ₹{order.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded ${statusColors[order.orderStatus] || 'bg-cream/10 text-cream'}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-cream/50 text-sm">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setUpdateStatus(order.orderStatus);
                          setTrackingNumber(order.trackingNumber || '');
                          setCarrier(order.carrier || '');
                        }}
                        className="px-3 py-1 border border-gold/30 text-gold text-xs hover:bg-gold/5 transition-colors"
                      >
                        Update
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

      {/* Update Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black-light border border-gold/20 rounded-lg p-6 max-w-md w-full"
          >
            <h3 className="font-[family-name:var(--font-playfair)] text-xl text-cream mb-4">
              Update Order {selectedOrder.orderNumber}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-cream/60 text-sm mb-2">Status</label>
                <select
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream focus:outline-none focus:border-gold"
                >
                  {Object.keys(statusColors).map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-cream/60 text-sm mb-2">Tracking Number</label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="Enter tracking number"
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-cream/60 text-sm mb-2">Carrier</label>
                <input
                  type="text"
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                  placeholder="e.g., Delhivery, Blue Dart"
                  className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setSelectedOrder(null)}
                className="flex-1 py-3 border border-gold/20 text-cream hover:border-gold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => updateMutation.mutate({
                  id: selectedOrder._id,
                  status: updateStatus,
                  trackingNumber,
                  carrier,
                })}
                disabled={updateMutation.isPending}
                className="flex-1 py-3 bg-gold text-black font-medium hover:bg-gold-light transition-colors disabled:opacity-50"
              >
                {updateMutation.isPending ? 'Updating...' : 'Update Order'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
