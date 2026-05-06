'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Heart, ShoppingBag, Star, Share2, Truck, Shield, RotateCcw,
  ChevronRight, Minus, Plus, Eye, AlertCircle
} from 'lucide-react';
import api from '@/lib/api';
import { RootState } from '@/store';
import { addToCartAsync } from '@/store/cartSlice';
import { addToWishlistAsync, removeFromWishlistAsync } from '@/store/wishlistSlice';
import toast from 'react-hot-toast';
import ProductCard from './ProductCard';
import ReviewSection from './ReviewSection';
import { Product } from '@/types';

export default function ProductDetail({ slug }: { slug: string }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [viewers] = useState(Math.floor(Math.random() * 15) + 3);
  const dispatch = useDispatch();
  const { items: wishlistItems } = useSelector((state: RootState) => state.wishlist);
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const { data, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const response = await api.get(`/products/${slug}`);
      return response.data.data;
    }
  });

  const product: Product | undefined = data?.product;
  const relatedProducts: Product[] = data?.relatedProducts || [];

  useEffect(() => {
    if (product && isAuthenticated) {
      api.post('/users/recently-viewed', { productId: product._id }).catch(() => {});
    }
  }, [product, isAuthenticated]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-square shimmer-bg rounded-lg" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 shimmer-bg rounded" />
            <div className="h-4 w-1/2 shimmer-bg rounded" />
            <div className="h-32 shimmer-bg rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-24">
        <AlertCircle className="w-16 h-16 text-cream/20 mx-auto mb-4" />
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl text-cream mb-2">Product not found</h2>
        <p className="text-cream/50">The product you are looking for does not exist.</p>
      </div>
    );
  }

  const isWishlisted = wishlistItems.includes(product._id);
  const finalPrice = product.discountPrice || product.price;
  const discount = product.discountPercentage || 0;

  const handleAddToCart = async () => {
    await dispatch(addToCartAsync({ 
      productId: product._id, 
      variant: selectedVariant,
      quantity 
    }) as any);
    toast.success('Added to cart');
  };

  const handleWishlist = async () => {
    if (isWishlisted) {
      await dispatch(removeFromWishlistAsync(product._id) as any);
      toast.success('Removed from wishlist');
    } else {
      await dispatch(addToWishlistAsync(product._id) as any);
      toast.success('Added to wishlist');
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-cream/50 mb-8">
        <Link href="/" className="hover:text-gold transition-colors">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/shop" className="hover:text-gold transition-colors">Shop</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-cream">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div 
            className="relative aspect-square rounded-lg overflow-hidden bg-black-lighter cursor-zoom-in"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            <Image
              src={product.images[selectedImage]}
              alt={product.name}
              fill
              className={`object-cover transition-transform duration-300 ${isZoomed ? 'scale-150' : 'scale-100'}`}
              style={isZoomed ? { transformOrigin: `${mousePosition.x}% ${mousePosition.y}%` } : {}}
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {product.isBestSeller && (
                <span className="px-3 py-1 bg-gold text-black text-xs font-bold tracking-wider uppercase">Best Seller</span>
              )}
              {discount > 0 && (
                <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold">-{discount}%</span>
              )}
            </div>
          </div>
          <div className="flex gap-3">
            {product.images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                  selectedImage === index ? 'border-gold' : 'border-transparent hover:border-gold/50'
                }`}
              >
                <Image src={image} alt={`${product.name} - ${index + 1}`} fill className="object-cover" sizes="80px" />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <p className="text-gold tracking-wider uppercase text-sm mb-2">{product.brand}</p>
            <h1 className="font-[family-name:var(--font-playfair)] text-3xl lg:text-4xl text-cream mb-4">{product.name}</h1>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.round(product.ratings?.average || 0) ? 'text-gold fill-gold' : 'text-cream/20'}`} />
                ))}
              </div>
              <span className="text-cream/70">{product.ratings?.average || 0} ({product.ratings?.count || 0} reviews)</span>
            </div>
          </div>

          <div className="flex items-baseline gap-4">
            <span className="text-3xl font-bold text-gold">₹{finalPrice.toLocaleString()}</span>
            {discount > 0 && (
              <>
                <span className="text-xl text-cream/40 line-through">₹{product.price.toLocaleString()}</span>
                <span className="text-sm text-green-400">Save ₹{(product.price - finalPrice).toLocaleString()}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-cream/50 text-sm">
            <Eye className="w-4 h-4" />
            <span>{viewers} people viewing this product right now</span>
          </div>

          <p className="text-cream/60 leading-relaxed">{product.description}</p>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div>
              <p className="text-cream/70 text-sm mb-3">Select Size</p>
              <div className="flex flex-wrap gap-3">
                {product.variants.map((variant) => (
                  <button
                    key={variant._id}
                    onClick={() => setSelectedVariant(variant.size)}
                    className={`px-4 py-2 border text-sm transition-all ${
                      selectedVariant === variant.size
                        ? 'border-gold bg-gold/10 text-gold'
                        : 'border-gold/20 text-cream/60 hover:border-gold/50'
                    }`}
                  >
                    {variant.size}
                    <span className="ml-2 text-cream/40">₹{variant.discountPrice || variant.price}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div>
            <p className="text-cream/70 text-sm mb-3">Quantity</p>
            <div className="flex items-center gap-4">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center border border-gold/20 text-cream hover:border-gold transition-colors">
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-cream font-medium">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="w-10 h-10 flex items-center justify-center border border-gold/20 text-cream hover:border-gold transition-colors">
                <Plus className="w-4 h-4" />
              </button>
              <span className="text-cream/40 text-sm">{product.stock} available</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button onClick={handleAddToCart} className="flex-1 flex items-center justify-center gap-3 py-4 bg-gold text-black font-medium tracking-wider uppercase hover:bg-gold-light transition-colors">
              <ShoppingBag className="w-5 h-5" /> Add to Cart
            </button>
            <button onClick={handleWishlist} className={`p-4 border transition-colors ${isWishlisted ? 'border-red-500 bg-red-500/10 text-red-500' : 'border-gold/20 text-cream hover:border-gold hover:text-gold'}`}>
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
            <button className="p-4 border border-gold/20 text-cream hover:border-gold hover:text-gold transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-4 py-6 border-y border-gold/10">
            <div className="text-center"><Truck className="w-6 h-6 text-gold mx-auto mb-2" /><p className="text-cream/60 text-xs">Free Shipping</p></div>
            <div className="text-center"><Shield className="w-6 h-6 text-gold mx-auto mb-2" /><p className="text-cream/60 text-xs">Authentic</p></div>
            <div className="text-center"><RotateCcw className="w-6 h-6 text-gold mx-auto mb-2" /><p className="text-cream/60 text-xs">Easy Returns</p></div>
          </div>

          {/* Fragrance Notes */}
          <div className="space-y-4">
            <h3 className="font-[family-name:var(--font-playfair)] text-xl text-cream">Fragrance Notes</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-black-light rounded-lg border border-gold/10">
                <p className="text-gold text-sm font-medium mb-2">Top Notes</p>
                <p className="text-cream/60 text-sm">{product.notes?.top?.join(', ') || 'N/A'}</p>
              </div>
              <div className="p-4 bg-black-light rounded-lg border border-gold/10">
                <p className="text-gold text-sm font-medium mb-2">Middle Notes</p>
                <p className="text-cream/60 text-sm">{product.notes?.middle?.join(', ') || 'N/A'}</p>
              </div>
              <div className="p-4 bg-black-light rounded-lg border border-gold/10">
                <p className="text-gold text-sm font-medium mb-2">Base Notes</p>
                <p className="text-cream/60 text-sm">{product.notes?.base?.join(', ') || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gold/10"><span className="text-cream/50">Concentration</span><span className="text-cream uppercase">{product.concentration}</span></div>
            <div className="flex justify-between py-2 border-b border-gold/10"><span className="text-cream/50">Gender</span><span className="text-cream capitalize">{product.gender}</span></div>
            <div className="flex justify-between py-2 border-b border-gold/10"><span className="text-cream/50">Country of Origin</span><span className="text-cream">{product.countryOfOrigin}</span></div>
            <div className="flex justify-between py-2 border-b border-gold/10"><span className="text-cream/50">SKU</span><span className="text-cream font-mono">{product.sku}</span></div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <ReviewSection productId={product._id} />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="py-16 border-t border-gold/10">
          <h2 className="font-[family-name:var(--font-playfair)] text-3xl text-cream mb-8">
            You May Also <span className="gold-text italic">Like</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p, index) => (
              <ProductCard key={p._id} product={p} index={index} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
