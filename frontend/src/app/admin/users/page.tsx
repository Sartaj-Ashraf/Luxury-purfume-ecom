'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, ChevronLeft, ChevronRight, Shield, User, Crown } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search, role],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');
      if (search) params.set('search', search);
      if (role) params.set('role', role);
      const response = await api.get(`/admin/users?${params.toString()}`);
      return response.data;
    }
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const response = await api.put(`/admin/users/${id}/role`, { role });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User role updated');
    }
  });

  const users = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream">Users</h2>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/30" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-2 bg-black-light border border-gold/20 text-cream placeholder:text-cream/30 focus:outline-none focus:border-gold text-sm"
          />
        </div>
        <select
          value={role}
          onChange={(e) => { setRole(e.target.value); setPage(1); }}
          className="px-4 py-2 bg-black-light border border-gold/20 text-cream text-sm focus:outline-none focus:border-gold"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
          <option value="superadmin">Super Admin</option>
        </select>
      </div>

      {isLoading ? (
        <div className="h-96 shimmer-bg rounded-lg" />
      ) : (
        <div className="bg-black-light rounded-lg border border-gold/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gold/10">
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">User</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Role</th>
                  <th className="text-left px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Joined</th>
                  <th className="text-right px-4 py-3 text-cream/50 text-xs tracking-wider uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: any) => (
                  <motion.tr
                    key={user._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-gold/5 hover:bg-gold/5 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold text-sm font-bold">
                          {user.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="text-cream text-sm">{user.name}</p>
                          <p className="text-cream/40 text-xs">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1 text-xs ${
                        user.role === 'superadmin' ? 'text-gold' :
                        user.role === 'admin' ? 'text-blue-400' : 'text-cream/50'
                      }`}>
                        {user.role === 'superadmin' ? <Crown className="w-3 h-3" /> :
                         user.role === 'admin' ? <Shield className="w-3 h-3" /> :
                         <User className="w-3 h-3" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-cream/50 text-sm">
                      {new Date(user.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <select
                        value={user.role}
                        onChange={(e) => updateRoleMutation.mutate({ id: user._id, role: e.target.value })}
                        className="px-3 py-1 bg-black border border-gold/20 text-cream text-xs focus:outline-none focus:border-gold"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="superadmin">Super Admin</option>
                      </select>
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
