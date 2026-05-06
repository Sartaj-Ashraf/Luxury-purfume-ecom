'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';

interface SearchSuggestion {
  _id: string;
  name: string;
  slug: string;
  images: string[];
  price: number;
  discountPrice?: number;
  brand: string;
  category: string;
}

export default function SearchBar({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    inputRef.current?.focus();
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    setRecentSearches(recent);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (query.length >= 2) {
        setIsLoading(true);
        try {
          const response = await api.get(`/products/search/suggestions?q=${encodeURIComponent(query)}`);
          setSuggestions(response.data.data || []);
        } catch {
          setSuggestions([]);
        }
        setIsLoading(false);
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  const handleSearch = (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    const updated = [searchQuery, ...recent.filter((s: string) => s !== searchQuery)].slice(0, 5);
    localStorage.setItem('recentSearches', JSON.stringify(updated));

    onClose();
    router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
  };

  const removeRecentSearch = (search: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    const updated = recent.filter((s: string) => s !== search);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
    setRecentSearches(updated);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative"
    >
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
          placeholder="Search perfumes, brands, notes..."
          className="w-full pl-12 pr-12 py-4 bg-black-light border border-gold/30 text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold transition-colors text-lg"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-cream/40 hover:text-gold"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {(suggestions.length > 0 || (query.length < 2 && recentSearches.length > 0)) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 glass rounded-lg overflow-hidden shadow-2xl z-50 max-h-[70vh] overflow-y-auto"
          >
            {query.length < 2 && recentSearches.length > 0 && (
              <div className="p-4 border-b border-gold/10">
                <div className="flex items-center gap-2 text-gold-muted text-sm mb-3">
                  <Clock className="w-4 h-4" />
                  <span>Recent Searches</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((search) => (
                    <button
                      key={search}
                      onClick={() => handleSearch(search)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gold/10 text-cream/70 text-sm rounded-full hover:bg-gold/20 transition-colors"
                    >
                      {search}
                      <X
                        className="w-3 h-3 hover:text-red-400"
                        onClick={(e) => removeRecentSearch(search, e)}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {suggestions.length > 0 && (
              <div className="p-4">
                <div className="flex items-center gap-2 text-gold-muted text-sm mb-3">
                  <TrendingUp className="w-4 h-4" />
                  <span>Suggestions</span>
                </div>
                <div className="space-y-2">
                  {suggestions.map((product) => (
                    <Link
                      key={product._id}
                      href={`/product/${product.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-4 p-3 hover:bg-gold/5 rounded-lg transition-colors group"
                    >
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-black-lighter shrink-0">
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-110 transition-transform"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-cream font-medium truncate">{product.name}</p>
                        <p className="text-cream/50 text-sm">{product.brand}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-gold font-medium">
                          ₹{product.discountPrice || product.price}
                        </p>
                        {product.discountPrice && (
                          <p className="text-cream/40 text-sm line-through">₹{product.price}</p>
                        )}
                      </div>
                      <ArrowRight className="w-4 h-4 text-gold opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                  ))}
                </div>
                <button
                  onClick={() => handleSearch(query)}
                  className="w-full mt-4 py-3 text-center text-gold hover:bg-gold/5 rounded-lg transition-colors text-sm tracking-wider uppercase"
                >
                  View all results for "{query}"
                </button>
              </div>
            )}

            {isLoading && (
              <div className="p-8 text-center">
                <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin mx-auto" />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
