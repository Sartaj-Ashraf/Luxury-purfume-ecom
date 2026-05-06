'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, X } from 'lucide-react';
import { FilterOptions } from '@/types';

interface FilterSidebarProps {
  filters: Record<string, any>;
  onChange: (filters: Record<string, any>) => void;
  options?: FilterOptions;
}

export default function FilterSidebar({ filters, onChange, options }: FilterSidebarProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>(['price', 'category', 'fragrance']);

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const updateFilter = (key: string, value: any) => {
    const newFilters = { ...filters };
    if (value === '' || value === undefined || value === null) {
      delete newFilters[key];
    } else {
      newFilters[key] = value;
    }
    onChange(newFilters);
  };

  const FilterSection = ({ title, id, children }: { title: string; id: string; children: React.ReactNode }) => (
    <div className="border-b border-gold/10">
      <button
        onClick={() => toggleSection(id)}
        className="flex items-center justify-between w-full py-4 text-cream hover:text-gold transition-colors"
      >
        <span className="font-medium tracking-wider uppercase text-sm">{title}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.includes(id) ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {expandedSections.includes(id) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="w-[280px] shrink-0">
      <div className="glass rounded-lg p-6 sticky top-32">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-[family-name:var(--font-playfair)] text-xl text-cream">Filters</h3>
          <button
            onClick={() => onChange({})}
            className="text-cream/50 hover:text-gold text-sm transition-colors"
          >
            Reset
          </button>
        </div>

        {/* Price Range */}
        <FilterSection title="Price Range" id="price">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice || ''}
                onChange={(e) => updateFilter('minPrice', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 bg-black border border-gold/20 text-cream text-sm focus:outline-none focus:border-gold"
              />
              <span className="text-cream/30">-</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice || ''}
                onChange={(e) => updateFilter('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 bg-black border border-gold/20 text-cream text-sm focus:outline-none focus:border-gold"
              />
            </div>
            {options?.priceRange && (
              <p className="text-cream/40 text-xs">
                Range: ₹{options.priceRange.minPrice} - ₹{options.priceRange.maxPrice}
              </p>
            )}
          </div>
        </FilterSection>

        {/* Category */}
        <FilterSection title="Category" id="category">
          <div className="space-y-2">
            {options?.categories?.map((category) => (
              <label key={category} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === category}
                  onChange={() => updateFilter('category', category)}
                  className="w-4 h-4 accent-gold"
                />
                <span className="text-cream/60 group-hover:text-cream text-sm capitalize transition-colors">
                  {category.replace(/-/g, ' ')}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Fragrance Type */}
        <FilterSection title="Fragrance Type" id="fragrance">
          <div className="space-y-2">
            {options?.fragranceTypes?.map((type) => (
              <label key={type} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="fragranceType"
                  checked={filters.fragranceType === type}
                  onChange={() => updateFilter('fragranceType', type)}
                  className="w-4 h-4 accent-gold"
                />
                <span className="text-cream/60 group-hover:text-cream text-sm capitalize transition-colors">
                  {type}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Gender */}
        <FilterSection title="Gender" id="gender">
          <div className="space-y-2">
            {['men', 'women', 'unisex'].map((gender) => (
              <label key={gender} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="gender"
                  checked={filters.gender === gender}
                  onChange={() => updateFilter('gender', gender)}
                  className="w-4 h-4 accent-gold"
                />
                <span className="text-cream/60 group-hover:text-cream text-sm capitalize transition-colors">
                  {gender}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Brand */}
        <FilterSection title="Brand" id="brand">
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {options?.brands?.map((brand) => (
              <label key={brand} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="brand"
                  checked={filters.brand === brand}
                  onChange={() => updateFilter('brand', brand)}
                  className="w-4 h-4 accent-gold"
                />
                <span className="text-cream/60 group-hover:text-cream text-sm transition-colors">
                  {brand}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Availability */}
        <FilterSection title="Availability" id="stock">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.inStock === 'true'}
              onChange={(e) => updateFilter('inStock', e.target.checked ? 'true' : undefined)}
              className="w-4 h-4 accent-gold"
            />
            <span className="text-cream/60 text-sm">In Stock Only</span>
          </label>
        </FilterSection>
      </div>
    </div>
  );
}
