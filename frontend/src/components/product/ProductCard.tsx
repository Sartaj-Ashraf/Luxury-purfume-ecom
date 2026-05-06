'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { toggleWishlistItem, addToWishlistAsync, removeFromWishlistAsync } from '@/store/wishlistSlice';
import { addToCartAsync } from '@/store/cartSlice';
import toast from 'react-hot-toast';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const dispatch = useDispatch();
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);
  const isWishlisted = wishlistItems.includes(product._id);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isWishlisted) {
      await dispatch(removeFromWishlistAsync(product._id) as any);
      toast.success('Removed from wishlist');
    } else {
      await dispatch(addToWishlistAsync(product._id) as any);
      toast.success('Added to wishlist');
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    await dispatch(addToCartAsync({ productId: product._id }) as any);
    toast.success('Added to cart');
  };

  const discount = product.discountPercentage || 0;
  const finalPrice = product.discountPrice || product.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative"
    >
      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-black-lighter mb-4">
          {/* Image */}
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className={`object-cover transition-transform duration-700 ${
              isHovered ? 'scale-110' : 'scale-100'
            } ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImageLoaded(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />

          {!imageLoaded && (
            <div className="absolute inset-0 shimmer-bg" />
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.isBestSeller && (
              <span className="px-2 py-1 bg-gold text-black text-[10px] font-bold tracking-wider uppercase">
                Best Seller
              </span>
            )}
            {discount > 0 && (
              <span className="px-2 py-1 bg-red-500/90 text-white text-[10px] font-bold tracking-wider">
                -{discount}%
              </span>
            )}
            {product.stock < 10 && product.stock > 0 && (
              <span className="px-2 py-1 bg-orange-500/90 text-white text-[10px] font-bold tracking-wider">
                Low Stock
              </span>
            )}
          </div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 20 }}
            transition={{ duration: 0.3 }}
            className="absolute bottom-4 left-4 right-4 flex gap-2"
          >
            <button
              onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gold text-black font-medium text-sm tracking-wider uppercase hover:bg-gold-light transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </button>
            <button
              onClick={handleWishlist}
              className={`p-3 transition-colors ${
                isWishlisted
                  ? 'bg-red-500 text-white'
                  : 'bg-black/80 text-cream hover:bg-gold hover:text-black'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </motion.div>

          {/* Wishlist Button (always visible on mobile) */}
          <button
            onClick={handleWishlist}
            className={`absolute top-3 right-3 p-2 rounded-full transition-colors md:hidden ${
              isWishlisted
                ? 'bg-red-500 text-white'
                : 'bg-black/50 text-cream'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Product Info */}
        <div className="space-y-2">
          <p className="text-gold-muted text-xs tracking-wider uppercase">{product.brand}</p>
          <h3 className="font-[family-name:var(--font-playfair)] text-lg text-cream group-hover:text-gold transition-colors line-clamp-1">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.round(product.ratings?.average || 0)
                      ? 'text-gold fill-gold'
                      : 'text-cream/20'
                  }`}
                />
              ))}
            </div>
            <span className="text-cream/50 text-xs">({product.ratings?.count || 0})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3">
            <span className="text-gold font-bold text-lg">₹{finalPrice.toLocaleString()}</span>
            {discount > 0 && (
              <span className="text-cream/40 line-through text-sm">₹{product.price.toLocaleString()}</span>
            )}
          </div>

          {/* Fragrance Type */}
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] tracking-wider uppercase border border-gold/20 text-gold-muted rounded">
              {product.fragranceType}
            </span>
            <span className="px-2 py-0.5 text-[10px] tracking-wider uppercase border border-cream/10 text-cream/50 rounded">
              {product.concentration}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
