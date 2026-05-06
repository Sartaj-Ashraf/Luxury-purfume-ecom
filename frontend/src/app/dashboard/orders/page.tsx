'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, ChevronDown, ChevronUp, Truck, RotateCcw,
  X, AlertCircle, CheckCircle, Clock
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400',
  confirmed: 'bg-blue-500/20 text-blue-400',
  processing: 'bg-purple-500/20 text-purple-400',
  shipped: 'bg-cyan-500/20 text-cyan-400',
  delivered: 'bg-green-500/20 text-green-400',
  cancelled: 'bg-red-500/20 text-red-400',
  returned: 'bg-orange-500/20 text-orange-400',
};

export default function OrdersPage() {
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');
  const [showReturnModal, setShowReturnModal] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['user-orders'],
    queryFn: async () => {
      const response = await api.get('/orders');
      return response.data;
    }
  });

  const cancelMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const response = await api.put(`/orders/${orderId}/cancel`, { reason: 'Cancelled by user' });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-orders'] });
      toast.success('Order cancelled successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to cancel order');
    }
  });

  const returnMutation = useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: string; reason: string }) => {
      const response = await api.post(`/orders/${orderId}/return`, { reason });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-orders'] });
      setShowReturnModal(null);
      setReturnReason('');
      toast.success('Return request submitted');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to submit return request');
    }
  });

  const orders = data?.data || [];

  if (isLoading) {
    return <div className="h-96 shimmer-bg rounded-lg" />;
  }

  return (
    <div className="space-y-6">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">My Orders</h2>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-cream/20 mx-auto mb-4" />
          <p className="text-cream/50">No orders yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-black-light rounded-lg border border-gold/10 overflow-hidden"
            >
              {/* Order Header */}
              <div className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <p className="text-cream font-medium">{order.orderNumber}</p>
                      <span className={`px-2 py-1 text-xs rounded ${statusColors[order.orderStatus] || 'bg-cream/10 text-cream'}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                    <p className="text-cream/50 text-sm mt-1">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric', month: 'long', day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-gold font-bold text-lg">₹{order.totalAmount.toLocaleString()}</p>
                    <p className="text-cream/50 text-sm">{order.items.length} items</p>
                  </div>
                </div>

                {/* Items Preview */}
                <div className="flex gap-3 mb-4">
                  {order.items.slice(0, 4).map((item: any) => (
                    <div key={item.product} className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0">
                      <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="w-16 h-16 rounded-lg bg-gold/10 flex items-center justify-center text-gold text-sm">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                    className="flex items-center gap-2 text-gold text-sm hover:text-gold-light transition-colors"
                  >
                    {expandedOrder === order._id ? (
                      <>Hide Details <ChevronUp className="w-4 h-4" /></>
                    ) : (
                      <>View Details <ChevronDown className="w-4 h-4" /></>
                    )}
                  </button>

                  {['pending', 'confirmed'].includes(order.orderStatus) && (
                    <button
                      onClick={() => cancelMutation.mutate(order._id)}
                      disabled={cancelMutation.isPending}
                      className="flex items-center gap-2 text-red-400 text-sm hover:text-red-300 transition-colors"
                    >
                      <X className="w-4 h-4" /> Cancel Order
                    </button>
                  )}

                  {order.orderStatus === 'delivered' && !order.returnRequest && (
                    <button
                      onClick={() => setShowReturnModal(order._id)}
                      className="flex items-center gap-2 text-orange-400 text-sm hover:text-orange-300 transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" /> Request Return
                    </button>
                  )}

                  {order.trackingNumber && (
                    <div className="flex items-center gap-2 text-cream/50 text-sm">
                      <Truck className="w-4 h-4" />
                      {order.carrier}: {order.trackingNumber}
                    </div>
                  )}
                </div>
              </div>

              {/* Expanded Details */}
              <AnimatePresence>
                {expandedOrder === order._id && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 sm:px-6 pb-6 border-t border-gold/10 pt-4 space-y-4">
                      {/* Status Timeline */}
                      <div className="space-y-3">
                        <h4 className="text-cream font-medium text-sm">Order Timeline</h4>
                        <div className="space-y-2">
                          {order.statusHistory?.map((status: any, index: number) => (
                            <div key={index} className="flex items-center gap-3">
                              <div className={`w-2 h-2 rounded-full ${
                                index === order.statusHistory.length - 1 ? 'bg-gold' : 'bg-cream/30'
                              }`} />
                              <span className="text-cream/60 text-sm capitalize">{status.status}</span>
                              <span className="text-cream/30 text-xs">
                                {new Date(status.timestamp).toLocaleDateString('en-IN')}
                              </span>
                              {status.note && <span className="text-cream/40 text-xs">- {status.note}</span>}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Items Detail */}
                      <div className="space-y-3">
                        <h4 className="text-cream font-medium text-sm">Order Items</h4>
                        {order.items.map((item: any) => (
                          <div key={item.product} className="flex gap-4 p-3 bg-black rounded-lg">
                            <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0">
                              <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                            </div>
                            <div className="flex-1">
                              <p className="text-cream text-sm">{item.name}</p>
                              <p className="text-cream/50 text-xs">Qty: {item.quantity}</p>
                              <p className="text-gold text-sm">₹{item.price.toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Shipping Address */}
                      <div className="p-4 bg-black rounded-lg">
                        <h4 className="text-cream font-medium text-sm mb-2">Shipping Address</h4>
                        <div className="text-cream/60 text-sm">
                          <p className="text-cream">{order.shippingAddress.fullName}</p>
                          <p>{order.shippingAddress.phone}</p>
                          <p>{order.shippingAddress.addressLine1}</p>
                          {order.shippingAddress.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
                          <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}

      {/* Return Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black-light border border-gold/20 rounded-lg p-6 max-w-md w-full"
          >
            <h3 className="font-[family-name:var(--font-playfair)] text-xl text-cream mb-4">Request Return</h3>
            <textarea
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              placeholder="Please tell us why you want to return this order..."
              rows={4}
              className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold resize-none mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowReturnModal(null); setReturnReason(''); }}
                className="flex-1 py-3 border border-gold/20 text-cream hover:border-gold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => returnMutation.mutate({ orderId: showReturnModal, reason: returnReason })}
                disabled={!returnReason.trim() || returnMutation.isPending}
                className="flex-1 py-3 bg-gold text-black font-medium hover:bg-gold-light transition-colors disabled:opacity-50"
              >
                {returnMutation.isPending ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
