'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Tag, Trash2, ChevronLeft, ChevronRight, CheckCircle, XCircle } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminCouponsPage() {
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    type: 'percentage',
    value: '',
    minOrderAmount: '',
    maxDiscount: '',
    usageLimit: '',
    validFrom: '',
    validUntil: '',
  });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-coupons', page],
    queryFn: async () => {
      const response = await api.get(`/admin/coupons?page=${page}&limit=20`);
      return response.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (couponData: any) => {
      const response = await api.post('/admin/coupons', couponData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      setShowAddModal(false);
      setNewCoupon({
        code: '', type: 'percentage', value: '', minOrderAmount: '',
        maxDiscount: '', usageLimit: '', validFrom: '', validUntil: '',
      });
      toast.success('Coupon created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create coupon');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/admin/coupons/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast.success('Coupon deleted');
    }
  });

  const coupons = data?.data || [];
  const pagination = data?.pagination;

  const handleCreate = () => {
    if (!newCoupon.code || !newCoupon.value || !newCoupon.validFrom || !newCoupon.validUntil) {
      toast.error('Please fill in all required fields');
      return;
    }
    createMutation.mutate({
      ...newCoupon,
      value: Number(newCoupon.value),
      minOrderAmount: newCoupon.minOrderAmount ? Number(newCoupon.minOrderAmount) : undefined,
      maxDiscount: newCoupon.maxDiscount ? Number(newCoupon.maxDiscount) : undefined,
      usageLimit: newCoupon.usageLimit ? Number(newCoupon.usageLimit) : undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">Coupons</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-medium text-sm tracking-wider uppercase hover:bg-gold-light transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Coupon
        </button>
      </div>

      {isLoading ? (
        <div className="h-96 shimmer-bg rounded-lg" />
      ) : (
        <div className="bg-black-light rounded-lg border border-gold/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gold/10">
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Code</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Type</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Value</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Usage</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon: any) => (
                  <motion.tr
                    key={coupon._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-gold/5 hover:bg-gold/5 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-gold" />
                        <span className="text-cream font-medium text-sm">{coupon.code}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-cream/60 text-sm capitalize">{coupon.type}</td>
                    <td className="px-4 py-3 text-cream text-sm">
                      {coupon.type === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`}
                    </td>
                    <td className="px-4 py-3 text-cream/60 text-sm">
                      {coupon.usageCount} / {coupon.usageLimit || '∞'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1 text-xs ${
                        coupon.isActive ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {coupon.isActive ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {coupon.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteMutation.mutate(coupon._id)}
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

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black-light border border-gold/20 rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
          >
            <h3 className="font-[family-name:var(--font-playfair)] text-xl text-cream mb-6">Create Coupon</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-cream/60 text-sm mb-2">Code *</label>
                  <input
                    type="text"
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                    placeholder="WELCOME20"
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-cream/60 text-sm mb-2">Type *</label>
                  <select
                    value={newCoupon.type}
                    onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream focus:outline-none focus:border-gold"
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-cream/60 text-sm mb-2">Value *</label>
                  <input
                    type="number"
                    value={newCoupon.value}
                    onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
                    placeholder={newCoupon.type === 'percentage' ? '20' : '500'}
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-cream/60 text-sm mb-2">Min Order Amount</label>
                  <input
                    type="number"
                    value={newCoupon.minOrderAmount}
                    onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })}
                    placeholder="2000"
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-cream/60 text-sm mb-2">Max Discount</label>
                  <input
                    type="number"
                    value={newCoupon.maxDiscount}
                    onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscount: e.target.value })}
                    placeholder="2000"
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-cream/60 text-sm mb-2">Usage Limit</label>
                  <input
                    type="number"
                    value={newCoupon.usageLimit}
                    onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })}
                    placeholder="100"
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-cream/60 text-sm mb-2">Valid From *</label>
                  <input
                    type="date"
                    value={newCoupon.validFrom}
                    onChange={(e) => setNewCoupon({ ...newCoupon, validFrom: e.target.value })}
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-cream/60 text-sm mb-2">Valid Until *</label>
                  <input
                    type="date"
                    value={newCoupon.validUntil}
                    onChange={(e) => setNewCoupon({ ...newCoupon, validUntil: e.target.value })}
                    className="w-full px-4 py-3 bg-black border border-gold/20 text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 border border-gold/20 text-cream hover:border-gold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={createMutation.isPending}
                className="flex-1 py-3 bg-gold text-black font-medium hover:bg-gold-light transition-colors disabled:opacity-50"
              >
                {createMutation.isPending ? 'Creating...' : 'Create Coupon'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
