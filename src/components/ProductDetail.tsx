import React, { useState } from 'react';
import { ArrowLeft, Check, Heart, HelpCircle, Info, MessageSquare, ShoppingBag, ShoppingCart, Star, Terminal } from 'lucide-react';
import { motion } from 'motion/react';
import { Product } from '../types';

interface ProductDetailProps {
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product, quantity: number) => void;
  onProductClick: (relatedProduct: Product) => void;
  isWishlisted?: boolean;
  onWishlistToggle?: () => void;
}

export default function ProductDetail({
  product,
  relatedProducts,
  onBack,
  onAddToCart,
  onBuyNow,
  onProductClick,
  isWishlisted,
  onWishlistToggle
}: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'deskripsi' | 'caraPakai' | 'faq' | 'reviews'>('deskripsi');
  const [isLiked, setIsLiked] = useState(false);

  const activeLiked = isWishlisted !== undefined ? isWishlisted : isLiked;
  const handleLikeToggle = () => {
    if (onWishlistToggle) {
      onWishlistToggle();
    } else {
      setIsLiked(!isLiked);
    }
  };

  const displayPrice = product.discountPrice ?? product.price;
  const originalPrice = product.discountPrice ? product.price : null;
  const hasDiscount = !!product.discountPrice;
  const discountPercent = originalPrice 
    ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100) 
    : 0;

  const handleDecrease = () => quantity > 1 && setQuantity(quantity - 1);
  const handleIncrease = () => quantity < 10 && setQuantity(quantity + 1);

  return (
    <div id={`product-detail-view-${product.id}`} className="space-y-8 animate-fadeIn pt-2 px-1">
      {/* iOS-Style Navigation / Breadcrumb Header */}
      <div className="flex items-center justify-between pb-2">
        <button
          id="btn-back-to-store"
          onClick={onBack}
          className="flex items-center gap-1 text-[#007AFF] font-medium hover:underline text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Belanja
        </button>
        <span className="text-xs text-gray-400 font-mono tracking-tight capitalize">
          ID: CM-{product.id.substring(0, 8)}
        </span>
      </div>

      {/* Primary Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Stunning Media Box */}
        <div className="lg:col-span-5 space-y-4">
          <div 
            className="w-full h-80 rounded-3xl flex items-center justify-center p-6 relative overflow-hidden shadow-sm"
            style={
              product.image && (product.image.startsWith('linear-gradient') || product.image.startsWith('radial-gradient') || product.image.startsWith('gradient'))
                ? { background: product.image }
                : { backgroundImage: `url(${product.image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
            }
          >
            {/* Gloss overlay */}
            <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl" />
            <div className="absolute -top-12 -left-12 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-black/10 rounded-full blur-2xl" />
            
            <div className="relative text-center z-10 space-y-3">
              <span className="px-3 py-1 bg-white/20 text-white backdrop-blur-md rounded-full text-xs font-semibold tracking-wider uppercase">
                {product.category}
              </span>
              <h2 className="text-white text-3xl font-extrabold tracking-tight drop-shadow-sm">
                {product.name}
              </h2>
            </div>
          </div>

          <div className="flex gap-2 justify-center p-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#007AFF]"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-200"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-100"></span>
          </div>
        </div>

        {/* Right Side: Primary Purchasing Control */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-[#007AFF] rounded-lg">
                Original Product
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 bg-green-50 text-green-600 rounded-lg">
                Auto Delivery Instan
              </span>
            </div>

            <h1 className="text-2xl font-bold text-[#111827] leading-tight tracking-tight">
              {product.name}
            </h1>

            {/* Social Proof Stats */}
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                    }`} 
                  />
                ))}
                <span className="text-gray-800 font-semibold ml-1">{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-gray-300">|</span>
              <span className="text-[#6B7280] font-medium">{product.buyCount.toLocaleString('id-ID')} Pembelian</span>
              <span className="text-gray-300">|</span>
              <span className={`font-semibold ${product.stockStatus === 'Ready Stock' ? 'text-green-500' : 'text-amber-500'}`}>
                {product.stockStatus}
              </span>
            </div>
          </div>

          {/* Pricing Banner */}
          <div className="bg-gray-55/65 backdrop-blur-md border border-gray-100 p-5 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              {originalPrice && (
                <div className="flex items-center gap-2">
                  <span className="text-sm line-through text-gray-400">
                    Rp {originalPrice.toLocaleString('id-ID')}
                  </span>
                  <span className="px-1.5 py-0.5 bg-red-100 text-red-500 text-[10px] font-bold rounded-md">
                    -{discountPercent}% OFF
                  </span>
                </div>
              )}
              <span className="text-3xl font-extrabold text-[#007AFF]">
                Rp {displayPrice.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="text-right text-[11px] text-gray-400">
              *PPN 11% sudah termasuk<br />
              *Biaya gerbang QRIS Rp 0
            </div>
          </div>

          {/* Quantity and Favorite Controls */}
          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-semibold text-[#6B7280] uppercase tracking-widest">
              Pilih Jumlah Lisensi / Akun:
            </h4>
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-gray-50 border border-gray-200 rounded-2xl p-1">
                <button
                  id="btn-qty-dec"
                  onClick={handleDecrease}
                  className="w-10 h-10 flex items-center justify-center text-lg font-bold text-[#6B7280] hover:bg-gray-150 rounded-xl transition"
                >
                  -
                </button>
                <span className="w-12 text-center text-sm font-bold text-gray-800">
                  {quantity}
                </span>
                <button
                  id="btn-qty-inc"
                  onClick={handleIncrease}
                  className="w-10 h-10 flex items-center justify-center text-lg font-bold text-[#6B7280] hover:bg-gray-150 rounded-xl transition"
                >
                  +
                </button>
              </div>

              <button
                id="btn-fav-toggle"
                onClick={handleLikeToggle}
                className={`p-3.5 border rounded-2xl transition duration-300 ${
                  activeLiked 
                    ? 'border-red-100 bg-red-50 text-red-500' 
                    : 'border-gray-200 hover:border-gray-300 text-gray-400 hover:text-gray-600'
                }`}
              >
                <Heart className={`w-5 h-5 ${activeLiked ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            </div>
          </div>

          {/* Checkout Direct Buying Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              id="btn-detail-add-cart"
              onClick={() => onAddToCart(product, quantity)}
              className="w-full py-4 px-6 bg-blue-50 text-[#007AFF] font-semibold text-xs rounded-2xl hover:bg-blue-100 transition duration-200 flex items-center justify-center gap-2 shadow-xs"
            >
              <ShoppingCart className="w-4 h-4" />
              Tambah ke Keranjang
            </button>

            <button
              id="btn-detail-buy-now"
              onClick={() => onBuyNow(product, quantity)}
              className="w-full py-4 px-6 bg-[#007AFF] text-white font-semibold text-xs rounded-2xl hover:bg-[#007AFF] transition duration-200 flex items-center justify-center gap-2 shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              Beli Sekarang (Instan)
            </button>
          </div>
        </div>
      </div>

      {/* Tabs & Full Detailed Info Section */}
      <div className="bg-white rounded-3xl border border-gray-100/80 p-6 md:p-8 space-y-6 shadow-xs">
        {/* iOS segmented tabs layout */}
        <div className="flex border-b border-gray-100 overflow-x-auto pb-1 scrollbar-none gap-4">
          {[
            { key: 'deskripsi', label: 'Deskripsi Lengkap', icon: <Info className="w-4 h-4" /> },
            { key: 'caraPakai', label: 'Cara Penggunaan', icon: <Terminal className="w-4 h-4" /> },
            { key: 'faq', label: 'FAQ Produk', icon: <HelpCircle className="w-4 h-4" /> },
            { key: 'reviews', label: 'Review Pembeli', icon: <MessageSquare className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.key}
              id={`tab-detail-${tab.key}`}
              onClick={() => setActiveTab(tab.key as any)}
              className={`pb-3 px-1 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition whitespace-nowrap ${
                activeTab === tab.key 
                  ? 'border-[#007AFF] text-[#007AFF]' 
                  : 'border-transparent text-[#6B7280] hover:text-[#2C2C2E]'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content Display Panels */}
        <div className="pt-2">
          {activeTab === 'deskripsi' && (
            <div className="text-gray-600 space-y-4 text-xs leading-relaxed max-w-3xl">
              <p className="font-medium text-gray-800 text-sm">Deskripsi Produk:</p>
              <p>{product.description}</p>
              
              <p className="font-semibold text-gray-800 pt-2 text-xs">Kenapa membeli di CreatorMart?</p>
              <ul className="list-disc pl-5 space-y-1 text-[#6B7280]">
                <li>Jaminan Akun Orisinal bergaransi penuh 100%.</li>
                <li>Pengiriman instan otomatis tanpa campur tangan admin manual.</li>
                <li>Pusat bantuan responsif yang online 24 jam siap menampung keluhan refund.</li>
                <li>Mendukung bayar sekali klik QRIS, e-wallet, dan Bank Virtual Account.</li>
              </ul>
            </div>
          )}

          {activeTab === 'caraPakai' && (
            <div className="bg-gray-50/60 p-5 rounded-2xl border border-gray-100 font-sans text-xs text-gray-600 whitespace-pre-line leading-relaxed">
              <div className="flex items-center gap-2 text-gray-800 font-semibold mb-3">
                <Terminal className="text-[#007AFF] w-4 h-4" /> Tutorial Langkah Demi Langkah:
              </div>
              {product.usageGuide || 'Buka instruksi rujukan atau silakan langsung gunakan kredensial yang dikiirmkan pada Pesanan Saya setelah proses pembayaran selesai.'}
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="space-y-3">
              {(!product.faqs || product.faqs.length === 0) ? (
                <div className="text-center p-6 text-gray-400 text-xs">
                  Tidak ada FAQ produk khusus. Silakan tanyakan CS di pojok chat jika ada hambatan.
                </div>
              ) : (
                product.faqs.map((faq, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-2xl">
                    <h5 className="font-semibold text-gray-800 text-xs flex items-center gap-2 mb-1">
                      <HelpCircle className="w-3.5 h-3.5 text-[#007AFF]" /> {faq.question}
                    </h5>
                    <p className="text-xs text-gray-600 pl-5.5">{faq.answer}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4 text-left">
              {(() => {
                const approvedReviews = (product.reviews || []).filter(rev => rev.isApproved !== false);
                if (approvedReviews.length === 0) {
                  return (
                    <div className="text-center p-6 text-gray-400 text-xs">
                      Belum ada ulasan untuk produk ini. Jadilah pembeli pertama yang memberikan testimoni bintang 5!
                    </div>
                  );
                }

                return approvedReviews.map((rev) => (
                  <div key={rev.id} className="p-4 border border-gray-150 rounded-2xl space-y-2 bg-white flex items-start gap-3">
                    <img 
                      src={rev.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} 
                      alt={rev.userName} 
                      className="w-9 h-9 rounded-full object-cover border border-gray-100 shrink-0 mt-0.5" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-gray-800">{rev.userName}</span>
                        <span className="text-[9.5px] text-gray-450 font-semibold">{rev.date}</span>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, rIdx) => (
                          <Star key={rIdx} className={`w-3 h-3 ${rIdx < rev.rating ? 'fill-current text-amber-400' : 'text-gray-200'}`} />
                        ))}
                      </div>
                      <p className="text-xs text-gray-650 leading-relaxed pt-1 select-none">
                        "{rev.comment}"
                      </p>
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      </div>

      {/* Rekomendasi Berdasarkan Pilihan Anda */}
      <div className="space-y-4 pt-4 border-t border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#007AFF] animate-pulse"></span>
          Rekomendasi Berdasarkan Pilihan Anda
        </h3>
        
        {relatedProducts.length === 0 ? (
          <p className="text-xs text-gray-400">Tidak ada produk rekomendasi dengan kategori sejenis saat ini.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {relatedProducts.slice(0, 4).map((relProd) => {
              const relDisplayPrice = relProd.discountPrice ?? relProd.price;
              const hasDiscount = !!relProd.discountPrice;
              return (
                <motion.div
                  key={relProd.id}
                  id={`related-product-${relProd.id}`}
                  whileHover={{ y: -8, scale: 1.04, boxShadow: "0px 12px 30px rgba(10, 132, 255, 0.12)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onProductClick(relProd)}
                  className="bg-white p-4 border border-[#E5E5EA] rounded-[24px] cursor-pointer shadow-sm hover:shadow-md transition duration-300 space-y-3 flex flex-col justify-between"
                >
                  <div 
                    className="h-28 rounded-xl flex items-center justify-center p-2 relative overflow-hidden"
                    style={
                      relProd.image && (relProd.image.startsWith('linear-gradient') || relProd.image.startsWith('radial-gradient') || relProd.image.startsWith('gradient'))
                        ? { background: relProd.image }
                        : { backgroundImage: `url(${relProd.image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
                    }
                  >
                    <div className="absolute inset-0 bg-black/10" />
                    <span className="text-white font-bold text-xs text-center drop-shadow-sm line-clamp-2 relative z-10 px-2">
                      {relProd.name.replace(/(\(.*?\))/g, '')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] bg-[#F8FAFC] px-2 py-0.5 rounded-full text-[#6B7280] font-bold">
                      {relProd.category}
                    </span>
                    <h4 className="text-xs font-semibold text-gray-800 line-clamp-2 leading-snug pt-1">{relProd.name}</h4>
                    <div className="flex items-baseline gap-1.5 pt-1">
                      <span className="text-sm font-extrabold text-[#007AFF]">
                        Rp {relDisplayPrice.toLocaleString('id-ID')}
                      </span>
                      {hasDiscount && (
                        <span className="text-[9px] line-through text-gray-400">
                          Rp {relProd.price.toLocaleString('id-ID')}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
