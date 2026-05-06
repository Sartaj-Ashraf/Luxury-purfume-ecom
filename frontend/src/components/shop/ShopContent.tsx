'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  Grid3X3,
  LayoutList,
  X,
  ChevronDown,
  Search,
  Loader2
} from 'lucide-react';
import api from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';
import FilterSidebar from '@/components/shop/FilterSidebar';
import { Product, FilterOptions } from '@/types';

export default function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, any>>({});

  // Parse URL params
  useEffect(() => {
    const params: Record<string, any> = {};
    searchParams.forEach((value, key) => {
      if (key === 'page') {
        setPage(Number(value));
      } else {
        params[key] = value;
      }
    });
    setFilters(params);
  }, [searchParams]);

  const buildQueryString = useCallback((newFilters: Record<string, any>, newPage: number) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== null) {
        params.set(key, String(value));
      }
    });
    if (newPage > 1) params.set('page', String(newPage));
    return params.toString();
  }, []);

  const updateFilters = (newFilters: Record<string, any>) => {
    setFilters(newFilters);
    setPage(1);
    const query = buildQueryString(newFilters, 1);
    router.push(`/shop${query ? `?${query}` : ''}`);
  };

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters, page],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') queryParams.set(key, String(value));
      });
      queryParams.set('page', String(page));
      queryParams.set('limit', '12');

      const response = await api.get(`/products?${queryParams.toString()}`);
      return response.data;
    },
    placeholderData: (previousData: any) => previousData,
  });

  const products: Product[] = data?.data || [];
  const pagination = data?.pagination;

  const { data: filterOptions } = useQuery({
    queryKey: ['filter-options'],
    queryFn: async () => {
      const response = await api.get('/products/filters');
      return response.data.data as FilterOptions;
    }
  });

  const activeFiltersCount = Object.values(filters).filter(v => v !== undefined && v !== '').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-playfair)] text-4xl lg:text-5xl text-cream mb-2">
          Our <span className="gold-text italic">Collection</span>
        </h1>
        <p className="text-cream/50">
          {pagination?.total ? `${pagination.total} exquisite fragrances` : 'Loading...'}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between mb-8 py-4 border-y border-gold/10">
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className="flex items-center gap-2 text-cream/70 hover:text-gold transition-colors"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span className="text-sm tracking-wider uppercase hidden sm:inline">Filters</span>
          {activeFiltersCount > 0 && (
            <span className="w-5 h-5 bg-gold text-black text-xs font-bold rounded-full flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-4">
          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sort || '-createdAt'}
              onChange={(e) => updateFilters({ ...filters, sort: e.target.value })}
              className="appearance-none bg-black-light border border-gold/20 text-cream px-4 py-2 pr-10 text-sm focus:outline-none focus:border-gold cursor-pointer"
            >
              <option value="-createdAt">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="popularity">Most Popular</option>
              <option value="rating">Highest Rated</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/50 pointer-events-none" />
          </div>

          {/* View Toggle */}
          <div className="hidden sm:flex items-center border border-gold/20">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-gold/20 text-gold' : 'text-cream/50 hover:text-cream'}`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-gold/20 text-gold' : 'text-cream/50 hover:text-cream'}`}
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Filter Sidebar */}
        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="shrink-0 overflow-hidden"
            >
              <FilterSidebar
                filters={filters}
                onChange={updateFilters}
                options={filterOptions}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Products */}
        <div className="flex-1">
          {/* Active Filters */}
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {Object.entries(filters).map(([key, value]) => {
                if (!value || key === 'sort' || key === 'page') return null;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      const newFilters = { ...filters };
                      delete newFilters[key];
                      updateFilters(newFilters);
                    }}
                    className="flex items-center gap-1 px-3 py-1 bg-gold/10 text-gold text-sm rounded-full hover:bg-gold/20 transition-colors"
                  >
                    {key}: {value}
                    <X className="w-3 h-3" />
                  </button>
                );
              })}
              <button
                onClick={() => updateFilters({})}
                className="px-3 py-1 text-cream/50 text-sm hover:text-cream transition-colors"
              >
                Clear all
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="aspect-[3/4] shimmer-bg rounded-lg" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24">
              <Search className="w-16 h-16 text-cream/20 mx-auto mb-4" />
              <h3 className="font-[family-name:var(--font-playfair)] text-2xl text-cream mb-2">No products found</h3>
              <p className="text-cream/50">Try adjusting your filters or search criteria</p>
            </div>
          ) : (
            <>
              <div className={`grid gap-6 ${
                viewMode === 'grid'
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1'
              }`}>
                {products.map((product, index) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    index={index}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button
                    onClick={() => {
                      const newPage = Math.max(1, page - 1);
                      setPage(newPage);
                      const query = buildQueryString(filters, newPage);
                      router.push(`/shop${query ? `?${query}` : ''}`);
                    }}
                    disabled={page === 1}
                    className="px-4 py-2 border border-gold/20 text-cream/50 hover:text-gold hover:border-gold disabled:opacity-30 transition-colors"
                  >
                    Previous
                  </button>

                  {[...Array(pagination.pages)].map((_, i) => {
                    const pageNum = i + 1;
                    if (pageNum === 1 || pageNum === pagination.pages || (pageNum >= page - 1 && pageNum <= page + 1)) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => {
                            setPage(pageNum);
                            const query = buildQueryString(filters, pageNum);
                            router.push(`/shop${query ? `?${query}` : ''}`);
                          }}
                          className={`w-10 h-10 flex items-center justify-center transition-colors ${
                            page === pageNum
                              ? 'bg-gold text-black'
                              : 'border border-gold/20 text-cream/50 hover:text-gold hover:border-gold'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                    if (pageNum === page - 2 || pageNum === page + 2) {
                      return <span key={pageNum} className="text-cream/30">...</span>;
                    }
                    return null;
                  })}

                  <button
                    onClick={() => {
                      const newPage = Math.min(pagination.pages, page + 1);
                      setPage(newPage);
                      const query = buildQueryString(filters, newPage);
                      router.push(`/shop${query ? `?${query}` : ''}`);
                    }}
                    disabled={page === pagination.pages}
                    className="px-4 py-2 border border-gold/20 text-cream/50 hover:text-gold hover:border-gold disabled:opacity-30 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
