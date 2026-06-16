import React, { useState, useEffect } from 'react';
import { ArrowRight, BadgeCheck, CheckCircle2, CreditCard, Lock, Mail, Phone, QrCode, User, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, Voucher, AppSettings } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  appliedVoucher: Voucher | null;
  appSettings?: AppSettings;
  onPlaceOrder: (buyerInfo: { name: string; email: string; whatsapp: string; paymentMethod: string; buyerNote?: string }) => void;
}

const PAYMENT_METHODS = [
  { id: 'QRIS', name: 'QRIS (E-Wallet & M-Banking Universal)', logo: 'QRIS Code', detail: 'Instant verification' },
  { id: 'DANA', name: 'DANA Wallet', logo: 'DANA', detail: 'Settle in seconds' },
  { id: 'OVO', name: 'OVO Direct', logo: 'OVO', detail: 'Instant verification' },
  { id: 'GOPAY', name: 'GoPay Cashless', logo: 'GoPay', detail: 'Automated authorization' },
  { id: 'SHOPEEPAY', name: 'ShopeePay', logo: 'ShopeePay', detail: 'Instant checkout' },
  { id: 'TRANSFER_BANK', name: 'Transfer Bank Virtual Account', logo: 'VA Bank', detail: 'BCA, Mandiri, BNI, BRI' }
];

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  appliedVoucher,
  appSettings,
  onPlaceOrder
}: CheckoutModalProps) {
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerWhatsapp, setBuyerWhatsapp] = useState('');
  const [buyerNote, setBuyerNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  
  // States for payment simulation phases
  const [isPaying, setIsPaying] = useState(false);
  const [qrisTimer, setQrisTimer] = useState(180); // 3 minutes Countdown for simulated QRIS scan
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Form errors
  const [errors, setErrors] = useState<{ name?: string; email?: string; whatsapp?: string }>({});

  useEffect(() => {
    let interval: any;
    if (isPaying && paymentMethod === 'QRIS' && qrisTimer > 0) {
      interval = setInterval(() => {
        setQrisTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPaying, qrisTimer, paymentMethod]);

  if (!isOpen) return null;

  // Calculators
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

  // Form Validation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: typeof errors = {};

    if (!buyerName.trim()) newErrors.name = 'Nama lengkap wajib diisi.';
    if (!buyerEmail.trim() || !buyerEmail.includes('@')) newErrors.email = 'E-mail valid wajib diisi.';
    if (!buyerWhatsapp.trim() || buyerWhatsapp.length < 9) newErrors.whatsapp = 'No WhatsApp valid wajib diisi (min 9 digit).';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsPaying(true);

    // If payment is not QRIS, trigger quick auto payment completion in 2.5 seconds
    if (paymentMethod !== 'QRIS') {
      setTimeout(() => {
        setPaymentSuccess(true);
        setTimeout(() => {
          setIsPaying(false);
          setPaymentSuccess(false);
          onPlaceOrder({
            name: buyerName,
            email: buyerEmail,
            whatsapp: buyerWhatsapp,
            paymentMethod: paymentMethod as any,
            buyerNote: appSettings?.enableBuyerNotes !== false ? buyerNote : undefined
          });
        }, 1500);
      }, 2000);
    }
  };

  const forceQrisPaySuccess = () => {
    // Manually trigger QRIS Scan simulation success
    setPaymentSuccess(true);
    setTimeout(() => {
      setIsPaying(false);
      setPaymentSuccess(false);
      onPlaceOrder({
        name: buyerName,
        email: buyerEmail,
        whatsapp: buyerWhatsapp,
        paymentMethod: 'QRIS',
        buyerNote: appSettings?.enableBuyerNotes !== false ? buyerNote : undefined
      });
    }, 1500);
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div id="checkout-modal-root" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        id="checkout-backdrop"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" 
        onClick={() => { if (!isPaying) onClose(); }} 
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative bg-white rounded-[32px] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl border border-[#E5E5EA] flex flex-col z-10"
      >
        {/* Header bar */}
        <div className="p-5 border-b border-[#E5E5EA] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="p-1 px-3 bg-[#007AFF]/10 text-[#007AFF] text-[10px] font-bold rounded-full uppercase tracking-wider">
              Secure Checkout
            </span>
            <span className="text-xs text-[#6B7280] font-medium">• SSL Encrypted 256-bit</span>
          </div>
          {!isPaying && (
            <button
              id="btn-close-checkout-modal"
              onClick={onClose}
              className="p-1.5 hover:bg-[#F8FAFC] rounded-full text-[#6B7280] hover:text-[#111827] transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content body split layout */}
        <div className="flex-1 overflow-y-auto">
          {!isPaying ? (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-0">
              {/* Left Column: Form & Payment Selector */}
              <div className="md:col-span-7 p-6 space-y-6 md:border-r border-[#E5E5EA]">
                {/* Form header */}
                <div className="space-y-1 text-left">
                  <h3 className="font-bold text-[#111827] text-sm">Informasi Pengiriman Instan</h3>
                  <p className="text-[10px] text-[#6B7280] leading-normal font-medium">
                    Kredensial atau kode lisensi akan dikirim otomatis ke akun Anda, serta petunjuk klaim dikirim lewat Email & WhatsApp tercantum.
                  </p>
                </div>

                {/* Text inputs */}
                <div className="space-y-4 text-left">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                      Nama Pembeli
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 w-4 h-4 text-[#6B7280]" />
                      <input
                        id="input-co-name"
                        type="text"
                        placeholder="Masukkan nama lengkap Anda"
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827] ${
                          errors.name ? 'border-red-400' : 'border-[#E5E5EA]'
                        }`}
                      />
                    </div>
                    {errors.name && <p className="text-[10px] text-red-500 font-semibold">{errors.name}</p>}
                  </div>

                  {/* Mail */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                      E-Mail Aktif
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 w-4 h-4 text-[#6B7280]" />
                      <input
                        id="input-co-email"
                        type="email"
                        placeholder="e.g. contoh@gmail.com"
                        value={buyerEmail}
                        onChange={(e) => setBuyerEmail(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827] ${
                          errors.email ? 'border-red-400' : 'border-[#E5E5EA]'
                        }`}
                      />
                    </div>
                    {errors.email && <p className="text-[10px] text-red-500 font-semibold">{errors.email}</p>}
                  </div>

                  {/* WhatsApp */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                      Nomor WhatsApp
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3 w-4 h-4 text-[#6B7280]" />
                      <input
                        id="input-co-whatsapp"
                        type="tel"
                        placeholder="e.g. 08123456789"
                        value={buyerWhatsapp}
                        onChange={(e) => setBuyerWhatsapp(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827] ${
                          errors.whatsapp ? 'border-red-400' : 'border-[#E5E5EA]'
                        }`}
                      />
                    </div>
                    {errors.whatsapp && <p className="text-[10px] text-red-500 font-semibold">{errors.whatsapp}</p>}
                  </div>

                  {/* Catatan/Saran Kustomisasi Pembeli */}
                  {appSettings?.enableBuyerNotes !== false && (
                    <div className="space-y-1.5 transition duration-200">
                      <label htmlFor="input-co-buyer-note" className="text-[10px] font-extrabold text-[#007AFF] uppercase tracking-wider block flex items-center gap-1.5 font-sans">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#007AFF] animate-pulse shrink-0" />
                        Catatan Kustomisasi / Pertanyaan
                      </label>
                      <textarea
                        id="input-co-buyer-note"
                        rows={2}
                        maxLength={250}
                        placeholder={appSettings?.buyerNotesPlaceholder || "Isi mau yang kayak gimana kak"}
                        value={buyerNote}
                        onChange={(e) => setBuyerNote(e.target.value)}
                        className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E5E5EA] rounded-[18px] text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827] resize-none placeholder-[#A2A2A7] font-sans"
                      />
                    </div>
                  )}
                </div>

                {/* Payment selectors */}
                <div className="space-y-3 text-left">
                  <div className="space-y-1">
                    <h4 className="font-bold text-[#111827] text-xs">Pilih Metode Pembayaran</h4>
                    <p className="text-[10px] text-[#6B7280] font-medium">Verifikasi otomatis bebas biaya penanganan digital.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {PAYMENT_METHODS.map((method) => (
                      <div
                        key={method.id}
                        id={`payment-option-${method.id}`}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`p-3 border rounded-[16px] cursor-pointer flex items-center justify-between gap-1 transition ${
                          paymentMethod === method.id 
                            ? 'border-[#007AFF] bg-[#007AFF]/5 text-[#007AFF]' 
                            : 'border-[#E5E5EA] bg-white hover:border-[#D1D1D6]'
                        }`}
                      >
                        <div className="flex flex-col text-left">
                          <span className="font-bold text-[11px] text-[#111827] leading-tight">
                            {method.name}
                          </span>
                          <span className="text-[9px] text-[#6B7280] leading-none mt-0.5 font-medium">
                            {method.detail}
                          </span>
                        </div>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-[#F8FAFC] rounded text-[#6B7280] shrink-0 font-bold">
                          {method.logo}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Order Ringkasan Summary */}
              <div className="md:col-span-5 p-6 bg-[#F8FAFC]/50 flex flex-col justify-between text-left">
                <div className="space-y-4">
                  <h4 className="font-bold text-[#111827] text-xs uppercase tracking-wider border-b border-[#E5E5EA] pb-2">
                    Ringkasan Belanja Anda
                  </h4>

                  {/* Items miniature scroller */}
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {cartItems.map((item) => {
                      const itemPrice = item.product.discountPrice ?? item.product.price;
                      return (
                        <div key={item.product.id} className="flex gap-2.5 items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center text-[10px] font-extrabold rounded-full">
                              {item.quantity}x
                            </span>
                            <span className="text-[#111827] line-clamp-1 font-semibold max-w-[150px]">
                              {item.product.name}
                            </span>
                          </div>
                          <span className="text-[#111827] font-bold">
                            Rp {(itemPrice * item.quantity).toLocaleString('id-ID')}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Total pricing summaries */}
                  <div className="border-t border-[#E5E5EA] pt-3 space-y-2 text-xs">
                    <div className="flex justify-between text-[#6B7280]">
                      <span>Harga Subtotal</span>
                      <span className="text-[#111827] font-semibold">Rp {subtotal.toLocaleString('id-ID')}</span>
                    </div>

                    {appliedVoucher && (
                      <div className="flex justify-between text-green-600 font-semibold">
                        <span>Voucher ({appliedVoucher.code}) applied</span>
                        <span>-Rp {discountAmount.toLocaleString('id-ID')}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-[#6B7280]">
                      <span>Biaya Administrasi</span>
                      <span className="text-green-500 font-bold">Gratis</span>
                    </div>

                    <div className="flex justify-between text-[#6B7280]">
                      <span>Metode terpilih</span>
                      <span className="font-bold text-[#111827]">{paymentMethod}</span>
                    </div>

                    <div className="border-t border-[#E5E5EA] pt-3 flex justify-between items-center">
                      <span className="font-bold text-[#111827]">Total Akhir Bayar</span>
                      <span className="text-lg font-extrabold text-[#007AFF]">
                        Rp {finalAmount.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer security badge & Pay button */}
                <div className="space-y-3 pt-6 md:pt-0">
                  <div className="flex items-center justify-center gap-1 text-[10px] text-[#6B7280] font-medium">
                    <Lock className="w-3.5 h-3.5" /> Transaksi dilindungi enkripsi militer
                  </div>

                  <button
                    id="btn-co-pay-now"
                    type="submit"
                    className="w-full py-3 bg-[#007AFF] hover:bg-[#007AFF] text-white font-bold text-xs rounded-full transition duration-200 shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Bayar Sekarang Rp {finalAmount.toLocaleString('id-ID')} <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* Live simulations for payment process */
            <div className="p-8 md:p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
              <AnimatePresence mode="wait">
                {paymentSuccess ? (
                  <motion.div
                    key="success"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 1.1, opacity: 0 }}
                    className="space-y-3"
                  >
                    <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-md">
                      <CheckCircle2 className="w-10 h-10 animate-bounce" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">Pembayaran Berhasil!</h3>
                    <p className="text-xs text-gray-400 max-w-sm mx-auto">
                      Sistem sedang mendistribusikan akun dan lisensi digital Anda. Mengalihkan ke halaman pesanan Anda...
                    </p>
                  </motion.div>
                ) : (
                  <motion.div key="pending" className="space-y-6 max-w-sm">
                    {paymentMethod === 'QRIS' ? (
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h4 className="font-bold text-gray-800 text-sm">Pindai QRIS {appSettings?.appName || 'CreatorMart'}</h4>
                          <p className="text-[10px] text-gray-400">Gunakan GoPay, OVO, ShopeePay, LinkAja, atau Dana Anda.</p>
                        </div>

                        {/* Beautiful QRIS Box */}
                        <div className="p-4 bg-white border-2 border-dashed border-gray-200 rounded-2xl inline-block shadow-xs">
                          {appSettings?.paymentMethods?.qrisUrl ? (
                            <img src={appSettings.paymentMethods.qrisUrl} alt="QRIS" className="w-48 h-48 object-contain" />
                          ) : (
                            <>
                              {/* Simulated QR Code Canvas view using CSS visual styles */}
                              <div className="w-48 h-48 bg-slate-900 border-4 border-white flex flex-col items-center justify-between p-2 relative">
                                {/* Target squares of standard QR */}
                                <div className="absolute top-2 left-2 w-10 h-10 border-4 border-sky-400 bg-white" />
                                <div className="absolute top-2 right-2 w-10 h-10 border-4 border-sky-400 bg-white" />
                                <div className="absolute bottom-2 left-2 w-10 h-10 border-4 border-sky-400 bg-white" />
                                <div className="absolute top-18 left-18 w-12 h-12 border border-dashed border-sky-300" />
                                
                                {/* Abstract inner lines to simulate actual qr code pattern */}
                                <div className="w-full h-full flex flex-wrap gap-1 opacity-80 p-6 mix-blend-difference">
                                  {Array.from({ length: 120 }).map((_, idx) => (
                                    <div 
                                      key={idx} 
                                      className={`w-1.5 h-1.5 rounded-3xs ${
                                        (idx * 7) % 3 === 0 ? 'bg-sky-200' : 'bg-transparent'
                                      }`} 
                                    />
                                  ))}
                                </div>

                                {/* Center brand logo overlay */}
                                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-1.5 bg-white text-[#111827] rounded-lg text-[9px] font-extrabold tracking-wider border border-sky-100 uppercase">
                                  CM QR
                                </span>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Countdown elements */}
                        <div className="space-y-2">
                          <div className="text-red-500 font-mono text-sm font-semibold">
                            Sisa waktu: {formatTimer(qrisTimer)}
                          </div>
                          <span className="text-[10px] text-gray-400 block">*Kode QR ini unik hanya untuk transaksi ini</span>
                        </div>

                        <div className="space-y-1.5">
                          <button
                            id="btn-simulate-qris-success"
                            type="button"
                            onClick={forceQrisPaySuccess}
                            className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold text-xs rounded-xl transition duration-200 shadow-xs w-full"
                          >
                            Simulasi Pemindaian Sukses
                          </button>
                          <p className="text-[9px] text-[#6B7280] italic">
                            (Klik tombol simulasi di atas untuk menyelesaikan pembayaran QRIS Anda)
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 py-4 px-2">
                        <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                          <h4 className="font-bold text-gray-800 text-sm mb-2">Instruksi Pembayaran {paymentMethod}</h4>
                          <p className="text-xs text-gray-600 mb-4">Mohon selesaikan pembayaran ke salah satu tujuan berikut berdasarkan metode yang Anda pilih:</p>
                          
                          <div className="space-y-2 text-left bg-white p-3 rounded-lg text-xs border border-gray-100 shadow-sm font-medium">
                            <div className="flex justify-between border-b pb-1">
                              <span className="text-[#6B7280]">DANA:</span>
                              <span className="font-bold text-[#007AFF] cursor-pointer">{appSettings?.paymentMethods?.dana || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b pb-1">
                              <span className="text-[#6B7280]">GOPAY:</span>
                              <span className="font-bold text-[#007AFF] cursor-pointer">{appSettings?.paymentMethods?.gopay || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b pb-1">
                              <span className="text-[#6B7280]">OVO:</span>
                              <span className="font-bold text-[#007AFF] cursor-pointer">{appSettings?.paymentMethods?.ovo || '-'}</span>
                            </div>
                            <div className="flex flex-col pt-1">
                              <span className="text-[#6B7280] mb-0.5">Transfer Bank:</span>
                              <span className="font-bold text-[#007AFF] break-words">{appSettings?.paymentMethods?.bankTransfer || '-'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-2">
                          <button
                            id="btn-confirm-transfer"
                            type="button"
                            onClick={forceQrisPaySuccess}
                            className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold text-xs rounded-xl transition duration-200 shadow-xs w-full"
                          >
                            Saya Sudah Transfer
                          </button>
                          <p className="text-[9px] text-[#6B7280] italic">
                            (Klik tombol simulasi di atas untuk menyelesaikan pesanan)
                          </p>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
