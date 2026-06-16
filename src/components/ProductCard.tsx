import React from 'react';
import { ShoppingCart, Star, Zap, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onClick: () => void;
  onAddToCart: (e: any) => void;
  isWishlisted?: boolean;
  onWishlistToggle?: (e: any) => void;
}

export default function ProductCard({ product, onClick, onAddToCart, isWishlisted, onWishlistToggle }: ProductCardProps) {
  const displayPrice = product.discountPrice ?? product.price;
  const originalPrice = product.discountPrice ? product.price : null;
  const hasDiscount = !!product.discountPrice;
  const discountPercent = originalPrice 
    ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100) 
    : 0;

  return (
    <motion.div
      id={`product-card-${product.id}`}
      whileHover={{ y: -8, scale: 1.04, boxShadow: "0px 15px 35px rgba(10, 132, 255, 0.15)" }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="cursor-pointer bg-white rounded-[24px] border border-[#E5E5EA] overflow-hidden shadow-sm flex flex-col h-full relative"
      transition={{ type: "spring", stiffness: 350, damping: 20 }}
    >
      {/* Wishlist Button Overlay */}
      {onWishlistToggle && (
        <button
          id={`btn-toggle-wishlist-${product.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onWishlistToggle(e);
          }}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/80  backdrop-blur-md flex items-center justify-center text-red-500 hover:scale-110 active:scale-95 transition-all shadow-sm"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
        </button>
      )}

      {/* Discount Badge */}
      {hasDiscount && (
        <span className="absolute top-3 left-3 z-10 px-2 py-1 bg-red-500 text-white font-bold text-[10px] rounded-lg tracking-wider shadow-sm animate-pulse">
          -{discountPercent}% OFF
        </span>
      )}

      {/* Best Seller or Promo Badge */}
      {product.isBestSeller && !onWishlistToggle && (
        <span className="absolute top-3 right-3 z-10 px-2 py-1 bg-amber-500 text-white font-bold text-[10px] rounded-lg tracking-wider shadow-sm flex items-center gap-1">
          <Zap className="w-3 h-3 fill-white" /> BEST
        </span>
      )}

      {/* Product Image Backdrop (Stunning iOS Gradient with Icon Overlays) */}
      <div 
        className="h-36 w-full flex items-center justify-center p-4 relative overflow-hidden"
        style={
          product.image && (product.image.startsWith('linear-gradient') || product.image.startsWith('radial-gradient') || product.image.startsWith('gradient'))
            ? { background: product.image }
            : { backgroundImage: `url(${product.image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
        }
      >
        {/* Subtle glass effect accent */}
        <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl" />
        
        {/* Abstract design elements indicating iOS visual style */}
        <div className="absolute -top-10 -left-10 w-24 h-24 bg-white/10 rounded-full blur-xl" />
        <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-black/10 rounded-full blur-xl" />

        {/* Dynamic Display title inside card backdrop */}
        <div className="relative text-center z-10 px-4">
          <span className="text-[10px] text-white/70 uppercase tracking-widest font-mono block mb-1">
            {product.category}
          </span>
          <h4 className="text-white font-bold text-sm line-clamp-2 leading-snug drop-shadow-sm font-sans tracking-tight">
            {product.name.replace(/(\(.*?\))/g, '')}
          </h4>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1">
          {/* Rating and Sold */}
          <div className="flex items-center gap-1.5 text-[#007AFF]">
            <div className="flex items-center">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-xs font-semibold text-[#111827] ml-1">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-[10px] text-[#6B7280]">•</span>
            <span className="text-[10px] text-[#6B7280] font-medium">{product.buyCount.toLocaleString('id-ID')} Terjual</span>
          </div>

          <h3 className="font-semibold text-sm text-[#111827] line-clamp-2 leading-tight tracking-tight pt-0.5">
            {product.name}
          </h3>
          <span className="text-[10px] text-[#6B7280] block font-medium">Dijual oleh: {product.sellerName}</span>
          
          <span className="inline-block text-[10px] px-2.5 py-0.5 bg-[#F8FAFC] rounded-full text-[#6B7280] font-bold border border-[#E5E5EA]">
            {product.stockStatus}
          </span>
        </div>

        {/* Pricing Layout & Cart CTA */}
        <div className="flex items-end justify-between pt-2">
          <div className="space-y-0.5">
            {originalPrice && (
              <span className="text-[10px] line-through text-gray-400 block font-medium">
                Rp {originalPrice.toLocaleString('id-ID')}
              </span>
            )}
            <span className="text-base font-bold text-[#007AFF] leading-none block font-sans">
              Rp {displayPrice.toLocaleString('id-ID')}
            </span>
          </div>

          {/* Add To Cart Micro Interaction */}
          <motion.button
            id={`btn-add-cart-${product.id}`}
            whileTap={{ scale: 0.85 }}
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(e);
            }}
            className="w-9 h-9 flex items-center justify-center bg-[#007AFF]/10 text-[#007AFF] hover:bg-[#007AFF]/20 rounded-full transition duration-200"
          >
            <ShoppingCart className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
