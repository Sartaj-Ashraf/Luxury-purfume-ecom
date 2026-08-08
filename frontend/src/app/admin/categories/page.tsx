'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import {
  Plus, Search, Edit, Eye, EyeOff, Trash2, ChevronLeft, ChevronRight, GripVertical
} from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import CategoryModal from '@/components/admin/CategoryModal';

export default function AdminCategoriesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [draggedCategory, setDraggedCategory] = useState(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories', page, search, status],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');
      params.set('activeOnly', 'false'); // Show all categories for admin
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      const response = await api.get(`/categories?${params.toString()}`);
      return response.data;
    }
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.put(`/categories/${id}`, { isActive: false });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category status updated');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/categories/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Category deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete category');
    }
  });

  const reorderMutation = useMutation({
    mutationFn: async (categories: Array<{ id: string; displayOrder: number }>) => {
      const response = await api.put('/categories/reorder', { categories });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success('Categories reordered successfully');
    }
  });

  const handleAddCategory = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleEditCategory = (category: any) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleModalSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleDeleteCategory = (category: any) => {
    if (confirm(`Are you sure you want to delete "${category.name}"? This action cannot be undone.`)) {
      deleteMutation.mutate(category._id);
    }
  };

  const handleDragStart = (category: any) => {
    setDraggedCategory(category);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetCategory: any) => {
    if (draggedCategory && draggedCategory._id !== targetCategory._id) {
      // Swap display orders
      const tempOrder = draggedCategory.displayOrder;
      draggedCategory.displayOrder = targetCategory.displayOrder;
      targetCategory.displayOrder = tempOrder;

      reorderMutation.mutate([
        { id: draggedCategory._id, displayOrder: draggedCategory.displayOrder },
        { id: targetCategory._id, displayOrder: targetCategory.displayOrder }
      ]);
    }
    setDraggedCategory(null);
  };

  const categories = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">Categories</h2>
        <button 
          onClick={handleAddCategory}
          className="flex items-center gap-2 px-4 py-2 bg-gold text-black font-medium text-sm tracking-wider uppercase hover:bg-gold-light transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
          <input
            type="text"
            placeholder="Search categories..."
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
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {/* Categories Table */}
      {isLoading ? (
        <div className="h-96 shimmer-bg rounded-lg" />
      ) : (
        <div className="bg-black-light rounded-lg border border-gold/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gold/10">
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Order</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Category</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Products</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category: any) => (
                  <tr
                    key={category._id}
                    className="border-b border-gold/5 hover:bg-gold/5 transition-colors"
                    draggable
                    onDragStart={() => handleDragStart(category)}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(category)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <GripVertical className="w-4 h-4 text-cream/30 cursor-move" />
                        <span className="text-cream text-sm">{category.displayOrder}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {category.image && (
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0">
                            <Image src={category.image} alt={category.name} fill className="object-cover" sizes="40px" />
                          </div>
                        )}
                        <div>
                          <p className="text-cream text-sm">{category.name}</p>
                          <p className="text-cream/40 text-xs">{category.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-cream text-sm">
                      {category.productCount || 0}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded ${
                        category.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditCategory(category)}
                          className="p-2 text-cream/40 hover:text-gold transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(category)}
                          className="p-2 text-cream/40 hover:text-red-400 transition-colors"
                          disabled={category.subcategories?.length > 0}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gold/10">
              <p className="text-cream/40 text-sm">
                Showing {((page - 1) * pagination.limit) + 1} - {Math.min(page * pagination.limit, pagination.total)} of {pagination.total}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="p-2 border border-gold/20 text-cream/50 hover:text-gold disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage(Math.min(pagination.pages, page + 1))}
                  disabled={page === pagination.pages}
                  className="p-2 border border-gold/20 text-cream/50 hover:text-gold disabled:opacity-30 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Category Modal */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        category={editingCategory}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
}
