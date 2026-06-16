import React, { useState } from 'react';
import { Minus, Plus, ShoppingCart, Tag, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, Voucher } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  vouchers: Voucher[];
  appliedVoucher: Voucher | null;
  onApplyVoucher: (voucherCode: string) => boolean;
  onRemoveVoucher: () => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  vouchers,
  appliedVoucher,
  onApplyVoucher,
  onRemoveVoucher,
  onCheckout
}: CartDrawerProps) {
  const [voucherInput, setVoucherInput] = useState('');
  const [voucherError, setVoucherError] = useState('');

  if (!isOpen) return null;

  // Pricing calculations
  const totalItemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => {
    const itemPrice = item.product.discountPrice ?? item.product.price;
    return acc + (itemPrice * item.quantity);
  }, 0);

  let discountAmount = 0;
  if (appliedVoucher) {
    if (appliedVoucher.discountType === 'percentage') {
      discountAmount = Math.round((subtotal * appliedVoucher.discountValue) / 100);
    } else {
      discountAmount = appliedVoucher.discountValue;
    }
  }

  const finalAmount = Math.max(0, subtotal - discountAmount);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherError('');
    if (!voucherInput.trim()) return;

    const matched = vouchers.find(v => v.code.toLowerCase() === voucherInput.trim().toLowerCase());
    if (!matched) {
      setVoucherError('Kode voucher tidak valid.');
      return;
    }

    if (matched.minPurchase && subtotal < matched.minPurchase) {
      setVoucherError(`Minimal belanja Rp ${matched.minPurchase.toLocaleString('id-ID')} untuk voucher ini.`);
      return;
    }

    const success = onApplyVoucher(matched.code);
    if (success) {
      setVoucherInput('');
    } else {
      setVoucherError('Gagal mengaktifkan voucher.');
    }
  };

  return (
    <div id="cart-drawer-overlay" className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        id="cart-drawer-backdrop" 
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition" 
        onClick={onClose} 
      />

      {/* Drawer Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
        className="relative w-full max-w-md h-full shadow-2xl flex flex-col z-10 glass-effect"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#E5E5EA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-[#007AFF]/10 text-[#007AFF] rounded-full">
              <ShoppingCart className="w-4.5 h-4.5" />
            </span>
            <div>
              <h3 className="font-bold text-[#111827] text-sm">Keranjang Belanja</h3>
              <p className="text-[10px] text-[#6B7280] font-medium">{totalItemsCount} item terpilih</p>
            </div>
          </div>

          <button
            id="btn-close-cart-drawer"
            className="p-1.5 hover:bg-[#F8FAFC] rounded-full text-[#6B7280] hover:text-[#111827] transition"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contents list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#007AFF]/10 flex items-center justify-center text-[#007AFF]">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-[#111827] text-sm">Keranjangmu Kosong</h4>
              <p className="text-xs text-[#6B7280] max-w-[240px]">
                Jelajahi produk digital premium kami dan mulailah berbelanja sekarang!
              </p>
              <button
                id="btn-cart-start-shopping"
                onClick={onClose}
                className="mt-2 px-6 py-2.5 bg-[#007AFF] text-white text-xs font-bold rounded-full hover:bg-[#007AFF] transition shadow-md"
              >
                Mulai Belanja
              </button>
            </div>
          ) : (
            cartItems.map((item) => {
              const displayPrice = item.product.discountPrice ?? item.product.price;
              return (
                <div 
                  key={item.product.id}
                  id={`cart-item-${item.product.id}`}
                  className="flex gap-3 p-3.5 border border-[#E5E5EA] rounded-[18px] bg-white hover:shadow-xs transition duration-200"
                >
                  <div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-center text-white text-[9px] font-bold p-1 relative overflow-hidden shrink-0"
                    style={{ background: item.product.image }}
                  >
                    <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl" />
                    <span className="relative z-10 leading-tight">
                      {item.product.name.replace(/(\(.*?\))/g, '').substring(0, 15)}...
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-semibold text-xs text-[#111827] line-clamp-1 leading-tight">
                        {item.product.name}
                      </h4>
                      <span className="text-[10px] text-[#6B7280] capitalize">{item.product.category}</span>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-1">
                      <span className="font-bold text-xs text-[#007AFF]">
                        Rp {displayPrice.toLocaleString('id-ID')}
                      </span>

                      {/* Qty modifiers */}
                      <div className="flex items-center border border-[#E5E5EA] rounded-full p-0.5 bg-[#F8FAFC]">
                        <button
                          id={`btn-cart-dec-${item.product.id}`}
                          disabled={item.quantity <= 1}
                          onClick={() => onUpdateQty(item.product.id, item.quantity - 1)}
                          className="w-5.5 h-5.5 flex items-center justify-center text-[#6B7280] hover:bg-[#E5E5EA] rounded-full disabled:opacity-40"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-[11px] font-bold text-[#111827]">
                          {item.quantity}
                        </span>
                        <button
                          id={`btn-cart-inc-${item.product.id}`}
                          onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                          className="w-5.5 h-5.5 flex items-center justify-center text-[#6B7280] hover:bg-[#E5E5EA] rounded-full"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    id={`btn-cart-remove-${item.product.id}`}
                    onClick={() => onRemoveItem(item.product.id)}
                    className="p-1 px-2 text-[#6B7280] hover:text-red-500 hover:bg-red-50 rounded-lg shrink-0 self-center transition duration-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Voucher and summary footer */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-[#E5E5EA] bg-[#F8FAFC]/50 space-y-4">
            {/* Promo Code Input */}
            <div className="space-y-1.5 font-sans">
              <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                Kode Promo / Voucher:
              </label>
              
              {!appliedVoucher ? (
                <form onSubmit={handleApply} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[#6B7280]" />
                    <input
                      id="input-cart-voucher"
                      type="text"
                      placeholder="Masukkan kode, e.g. CREATOR2026"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value)}
                      className="w-full pl-9 pr-2 py-2 border border-[#E5E5EA] bg-white rounded-full text-xs font-semibold focus:outline-none focus:border-[#007AFF] uppercase text-[#111827]"
                    />
                  </div>
                  <button
                    id="btn-apply-voucher"
                    type="submit"
                    className="px-4 py-2 bg-[#007AFF] text-white text-xs font-bold rounded-full hover:bg-[#007AFF] transition uppercase shadow-sm"
                  >
                    Pakai
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between p-2.5 bg-green-500/5 border border-green-200 rounded-xl">
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-green-600" />
                    <div>
                      <span className="font-bold text-[11px] text-green-700 uppercase">
                        Voucher {appliedVoucher.code} Aktif
                      </span>
                      <p className="text-[9px] text-green-600 leading-none mt-0.5">
                        {appliedVoucher.description}
                      </p>
                    </div>
                  </div>
                  <button
                    id="btn-remove-applied-voucher"
                    onClick={onRemoveVoucher}
                    className="p-1 text-green-700 hover:bg-green-100 rounded-full text-xs"
                    title="Hapus voucher"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {voucherError && (
                <p className="text-[10px] font-semibold text-red-500 leading-none mt-1">
                  {voucherError}
                </p>
              )}
            </div>

            {/* Price Calculations */}
            <div className="space-y-2 pt-1 border-t border-[#E5E5EA]">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#6B7280] font-medium">Subtotal</span>
                <span className="text-[#111827] font-semibold">Rp {subtotal.toLocaleString('id-ID')}</span>
              </div>
              
              {appliedVoucher && (
                <div className="flex justify-between items-center text-xs text-green-600">
                  <span className="font-medium">Potongan Diskon</span>
                  <span className="font-bold">-Rp {discountAmount.toLocaleString('id-ID')}</span>
                </div>
              )}

              <div className="flex justify-between items-center pt-2 border-t border-[#E5E5EA]">
                <span className="text-xs font-bold text-[#111827]">Total Akhir</span>
                <span className="text-lg font-extrabold text-[#007AFF]">
                  Rp {finalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Checkout CTA */}
            <button
              id="btn-confirm-checkout"
              onClick={onCheckout}
              className="w-full py-3 bg-[#007AFF] text-white font-bold text-xs rounded-full hover:bg-[#007AFF] transition flex items-center justify-center gap-2 shadow-sm hover:shadow-md duration-200"
            >
              Lanjut ke Pembayaran
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
