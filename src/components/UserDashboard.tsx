import React, { useState, useEffect } from 'react';
import { 
  Key, LogOut, Mail, Phone, Settings, Shield, ShoppingBag, 
  Sparkles, User, Copy, Check, Eye, EyeOff, Lock, AlertCircle, LayoutDashboard,
  Heart, Gift, Trash2, Star, Store
} from 'lucide-react';
import OrderTracking from './OrderTracking';
import SellerRegistration from './SellerRegistration';
import SellerSubscriptionDashboard from './SellerSubscriptionDashboard';
import { getSupabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { Order, User as UserType, Product } from '../types';

interface UserDashboardProps {
  currentUser: UserType | null;
  orders: Order[];
  products: Product[];
  onLogin: (username: string, pass: string) => boolean;
  onRegister: (username: string, pass: string) => boolean;
  onLogout: () => void;
  onUpdateProfile: (updates: { username?: string; password?: string; avatarUrl?: string; wishlist?: string[]; points?: number; pointsHistory?: any[] }) => void;
  onDeleteAccount?: (userId: string) => void;
  onAddToast: (title: string, message: string, type: 'success' | 'info' | 'warn') => void;
  onAddToCart?: (product: Product, quantity: number) => void;
  onGoogleLogin?: (email: string, displayName: string, avatarUrl: string) => boolean;
  onAddReview?: (productId: string, rating: number, comment: string) => void;
}

export default function UserDashboard({
  currentUser,
  orders,
  products,
  onLogin,
  onRegister,
  onLogout,
  onUpdateProfile,
  onDeleteAccount,
  onAddToast,
  onAddToCart,
  onGoogleLogin,
  onAddReview
}: UserDashboardProps) {
  // Login State
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Google Login Simulator state
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  // Review Rating popup states
  const [ratingModalProduct, setRatingModalProduct] = useState<{
    productId: string;
    productName: string;
    existingRating: number;
    existingComment: string;
  } | null>(null);

  const [formRating, setFormRating] = useState(5);
  const [formComment, setFormComment] = useState('');

  // Sync state when ratingModalProduct triggers
  useEffect(() => {
    if (ratingModalProduct) {
      setFormRating(ratingModalProduct.existingRating);
      setFormComment(ratingModalProduct.existingComment);
    }
  }, [ratingModalProduct]);

  // Register State
  const [regUsername, setRegUsername] = useState('');
  const [regPass, setRegPass] = useState('');

  // Dashboard Active Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'products' | 'profile' | 'settings' | 'wishlist' | 'rewards' | 'seller' | 'subscription' | 'seller-dashboard'>('dashboard');

  // Copy helpers
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Profile Edit
  const [editUsername, setEditUsername] = useState(currentUser?.username ?? '');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatarUrl ?? '');
  const [editPass, setEditPass] = useState('');

  // Keep in sync when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setEditUsername(currentUser.username);
      setEditAvatar(currentUser.avatarUrl);
    }
  }, [currentUser]);

  // Safety settings config
  const [spamGuard, setSpamGuard] = useState(true);
  const [emailVerified, setEmailVerified] = useState(true);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    onAddToast('Disalin ke Clipboard!', 'Kredensial atau kode telah berhasil disalin.', 'success');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        onAddToast('Ukuran File Kebesaran', 'Maksimal ukuran foto adalah 2MB.', 'warn');
        return;
      }
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const supabase = getSupabase();
      let { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) {
        onAddToast('Gagal Upload', uploadError.message, 'warn');
        return;
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      callback(data.publicUrl);
      onAddToast('Foto Berhasil Diunggah', 'Gambar baru siap disimpan.', 'success');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPass) {
      onAddToast('Formulir Tidak Lengkap', 'Silakan isi username dan kata sandi Anda.', 'warn');
      return;
    }
    const success = onLogin(loginUsername, loginPass);
    if (success) {
      onAddToast('Login Berhasil', `Selamat datang kembali di CreatorMart!`, 'success');
    } else {
      onAddToast('Kredensial Salah', 'Username atau kata sandi tidak cocok.', 'warn');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername || !regPass) {
      onAddToast('Formulir Tidak Lengkap', 'Seluruh kolom pendaftaran harus diisi.', 'warn');
      return;
    }
    const success = onRegister(regUsername, regPass);
    if (success) {
      onAddToast('Akun Dibuat!', 'Pendaftaran berhasil. Silakan bertransaksi.', 'success');
    } else {
      onAddToast('Pendaftaran Gagal', 'Username sudah terdaftar. Silakan gunakan username lain yang direkomendasikan sistem.', 'warn');
      setRegUsername(regUsername + Math.floor(Math.random() * 1000));
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUsername) {
      onAddToast('Ubah Profil Gagal', 'Username tidak boleh kosong.', 'warn');
      return;
    }
    onUpdateProfile({ username: editUsername, password: editPass || undefined, avatarUrl: editAvatar });
    setEditPass('');
  };

  // Login/Register Screen
  if (!currentUser) {
    return (
      <div id="auth-canvas" className="max-w-md mx-auto my-8 bg-white rounded-[28px] border border-[#E5E5EA] p-6 md:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1.5 animate-fade-in">
          <span className="text-[10px] tracking-wider uppercase font-bold text-[#007AFF] px-3 py-1 bg-[#007AFF]/10 rounded-full">
            Sistem Akun iOS style
          </span>
          <h2 className="text-xl font-bold text-[#111827] tracking-tight">
            {isRegisterMode ? 'Gabung CreatorMart' : 'Masuk ke CreatorMart'}
          </h2>
          <p className="text-xs text-[#6B7280] font-medium">
            {isRegisterMode 
              ? 'Mulai akses auto delivery produk digital instan termurah.' 
              : 'Pantau riwayat pembayaran dan unduh lisensi pembelian Anda.'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!isRegisterMode ? (
            <motion.form
              key="login"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              onSubmit={handleLoginSubmit}
              className="space-y-4 text-left"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                  Username
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-[#6B7280]" />
                  <input
                    id="input-login-username"
                    type="text"
                    required
                    placeholder="Masukkan username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 w-4 h-4 text-[#6B7280]" />
                  <input
                    id="input-login-pass"
                    type={showPass ? 'text' : 'password'}
                    required
                    placeholder="Minimal 6 karakter"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                  <button
                    id="btn-toggle-login-pass"
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-3 text-[#6B7280] hover:text-[#111827] transition"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                id="btn-submit-login"
                type="submit"
                className="w-full py-3 bg-[#007AFF] hover:bg-[#007AFF] text-white font-bold text-xs rounded-full transition duration-200 shadow-sm cursor-pointer"
              >
                Masuk
              </button>

              <div className="flex items-center justify-between gap-2.5 my-3">
                <span className="h-[1px] bg-[#E5E5EA] flex-1"></span>
                <span className="text-[10px] uppercase font-bold text-[#6B7280] tracking-widest">Atau</span>
                <span className="h-[1px] bg-[#E5E5EA] flex-1"></span>
              </div>

              <button
                id="btn-login-google"
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full py-2.5 border border-[#CDCED2] hover:bg-gray-50 text-[#111827] font-bold text-xs rounded-full transition duration-200 shadow-3xs flex items-center justify-center gap-2.5 cursor-pointer bg-white"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.48 14.99 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99c.91-2.73 3.47-4.51 6.76-4.51z"/>
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.44c-.28 1.48-1.12 2.73-2.38 3.58l3.69 2.87c2.16-1.99 3.74-4.92 3.74-8.55z"/>
                  <path fill="#FBBC05" d="M5.24 14.54c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3L1.39 7.56C.5 9.35 0 11.42 0 13.6c0 2.18.5 4.25 1.39 6.04l3.85-3.1z"/>
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.69-2.87c-1.02.68-2.33 1.09-3.96 1.09-3.29 0-5.85-2.22-6.76-4.95l-3.85 3.1C3.37 20.33 7.35 23 12 23z"/>
                </svg>
                Masuk dengan Google
              </button>

              <div className="text-center text-xs text-[#6B7280] pt-2 font-medium">
                Belum punya akun?{' '}
                <span 
                  onClick={() => setIsRegisterMode(true)}
                  className="font-bold text-[#007AFF] hover:underline cursor-pointer"
                >
                  Daftar Sekarang
                </span>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="register"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              onSubmit={handleRegisterSubmit}
              className="space-y-4 text-left"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                  Username
                </label>
                <input
                  id="input-reg-name"
                  type="text"
                  required
                  placeholder="e.g. user123"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                  Sanditama (Password)
                </label>
                <input
                  id="input-reg-pass"
                  type="password"
                  required
                  placeholder="Maksimal keamanan enkripsi"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                />
              </div>

              <button
                id="btn-submit-register"
                type="submit"
                className="w-full py-3 bg-[#007AFF] hover:bg-[#007AFF] text-white font-bold text-xs rounded-full transition duration-200 shadow-sm cursor-pointer"
              >
                Daftar Akun Baru
              </button>

              <div className="flex items-center justify-between gap-2.5 my-3">
                <span className="h-[1px] bg-[#E5E5EA] flex-1"></span>
                <span className="text-[10px] uppercase font-bold text-[#6B7280] tracking-widest">Atau</span>
                <span className="h-[1px] bg-[#E5E5EA] flex-1"></span>
              </div>

              <button
                id="btn-register-google"
                type="button"
                onClick={() => setShowGoogleModal(true)}
                className="w-full py-2.5 border border-[#CDCED2] hover:bg-gray-50 text-[#111827] font-bold text-xs rounded-full transition duration-200 shadow-3xs flex items-center justify-center gap-2.5 cursor-pointer bg-white"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.48 14.99 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99c.91-2.73 3.47-4.51 6.76-4.51z"/>
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.44c-.28 1.48-1.12 2.73-2.38 3.58l3.69 2.87c2.16-1.99 3.74-4.92 3.74-8.55z"/>
                  <path fill="#FBBC05" d="M5.24 14.54c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3L1.39 7.56C.5 9.35 0 11.42 0 13.6c0 2.18.5 4.25 1.39 6.04l3.85-3.1z"/>
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.69-2.87c-1.02.68-2.33 1.09-3.96 1.09-3.29 0-5.85-2.22-6.76-4.95l-3.85 3.1C3.37 20.33 7.35 23 12 23z"/>
                </svg>
                Masuk dengan Google
              </button>

              <div className="text-center text-xs text-[#6B7280] pt-2 font-medium">
                Sudah memiliki akun?{' '}
                <span 
                  id="link-to-login"
                  onClick={() => setIsRegisterMode(false)}
                  className="font-bold text-[#007AFF] hover:underline cursor-pointer"
                >
                  Masuk Saja
                </span>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Dashboard calculation helpers
  const userOrders = orders.filter(o => o.userId === currentUser.id);
  const totalSpending = userOrders
    .filter(o => o.status === 'Berhasil')
    .reduce((acc, o) => acc + o.totalAmount, 0);
  const activeOrdersCount = userOrders.filter(o => o.status === 'Berhasil' || o.status === 'Diproses').length;
  const pendingOrdersCount = userOrders.filter(o => o.status === 'Menunggu Pembayaran').length;

  return (
    <div id="user-dashboard-root" className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
      {/* iOS Sidebar Navigation controls */}
      <div className="bg-white rounded-[24px] border border-[#E5E5EA] p-5 space-y-5 shadow-xs">
        {/* User Card */}
        <div className="text-center space-y-2 pb-4 border-b border-[#E5E5EA]">
          <div className="inline-block relative">
            <img 
              src={currentUser.avatarUrl} 
              alt={currentUser.username} 
              className="w-16 h-16 rounded-full mx-auto border-2 border-blue-100 object-cover" 
              referrerPolicy="no-referrer"
            />
            {currentUser.isAdmin && (
              <span className="absolute bottom-0 right-0 px-2 py-0.5 bg-red-500 text-white text-[8px] font-extrabold rounded-full shadow uppercase tracking-widest">
                Admin
              </span>
            )}
          </div>
          <div>
            <h4 className="font-bold text-[#111827] text-sm leading-tight">{currentUser.username}</h4>
            <span className="text-[10px] text-[#6B7280] font-semibold">{currentUser.email}</span>
          </div>
        </div>

        {/* Sidebar Nav Buttons */}
        <div className="space-y-1">
          {[
            { id: 'dashboard', label: 'Ringkasan Anda', icon: <LayoutDashboard className="w-4 h-4" /> },
            { id: 'orders', label: `Pesanan Saya (${userOrders.length})`, icon: <ShoppingBag className="w-4 h-4" /> },
            { id: 'products', label: 'Produk Digital Saya', icon: <Key className="w-4 h-4" /> },
            { id: 'wishlist', label: `Wishlist saya (${(currentUser.wishlist || []).length})`, icon: <Heart className="w-4 h-4 text-red-500 shrink-0" /> },
            { id: 'rewards', label: `Points & Rewards (${currentUser.points || 0} pts)`, icon: <Sparkles className="w-4 h-4 text-amber-500 fill-amber-300 shrink-0" /> },
            { id: 'seller', label: 'Daftar Seller', icon: <Store className="w-4 h-4" /> },
            { id: 'subscription', label: 'Langganan Seller', icon: <Shield className="w-4 h-4" /> },
            { id: 'seller-dashboard', label: 'Dashboard Seller', icon: <LayoutDashboard className="w-4 h-4" /> },
            { id: 'profile', label: 'Ubah Data Profil', icon: <User className="w-4 h-4" /> },
            { id: 'settings', label: 'Pengaturan', icon: <Settings className="w-4 h-4" /> }
          ].map((nav) => (
            <button
              key={nav.id}
              id={`btn-dash-nav-${nav.id}`}
              onClick={() => setActiveTab(nav.id as any)}
              className={`w-full py-2.5 px-4 rounded-full text-xs font-bold text-left flex items-center gap-2.5 transition duration-200 cursor-pointer ${
                activeTab === nav.id 
                  ? 'bg-[#007AFF]/10 text-[#007AFF]' 
                  : 'text-[#6B7280] hover:bg-[#F8FAFC] hover:text-[#111827]'
              }`}
            >
              {nav.icon}
              {nav.label}
            </button>
          ))}
          
          <button
            id="btn-dash-logout"
            onClick={onLogout}
            className="w-full py-2.5 px-4 rounded-full text-xs font-bold text-left flex items-center gap-2.5 text-red-500 hover:bg-red-50 transition duration-200 mt-4 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar Akun
          </button>
        </div>
      </div>

      {/* Main Tab content container */}
      <div className="md:col-span-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-[26px] border border-[#E5E5EA] p-6 shadow-xs min-h-[440px]"
          >
            {/* SUBTAB: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div id="subtab-dashboard" className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-[#E5E5EA] gap-2">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Ringkasan Aktivitas Belanja</h3>
                  <span className="text-[10px] text-[#6B7280] font-mono">Terakhir diperbarui: Hari ini</span>
                </div>

                {/* Dashboard grid metrics cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-[#007AFF]/5 rounded-[18px] border border-[#E5E5EA] text-left">
                    <span className="text-[10px] text-[#007AFF] font-bold uppercase tracking-wider block mb-0.5">Total Pengeluaran</span>
                    <span className="text-base font-extrabold text-[#111827]">
                      Rp {totalSpending.toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="p-4 bg-green-500/5 rounded-[18px] border border-[#E5E5EA] text-left">
                    <span className="text-[10px] text-green-600 font-bold uppercase tracking-wider block mb-0.5">Premium Aktif</span>
                    <span className="text-base font-extrabold text-green-600">
                      {activeOrdersCount} Lisensi
                    </span>
                  </div>

                  <div className="p-4 bg-amber-500/5 rounded-[18px] border border-[#E5E5EA] text-left">
                    <span className="text-[10px] text-amber-600 font-bold uppercase tracking-wider block mb-0.5">Menunggu Bayar</span>
                    <span className="text-base font-extrabold text-amber-600">
                      {pendingOrdersCount} Transaksi
                    </span>
                  </div>
                </div>

                {/* Account welcome card */}
                <div className="p-6 bg-gradient-to-br from-[#007AFF] to-[#0056B3] rounded-[22px] text-white text-left space-y-3 relative overflow-hidden shadow-sm">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
                  <div className="space-y-1 relative z-10">
                    <h4 className="font-extrabold text-xs sm:text-sm tracking-tight flex items-center gap-1.5 uppercase">
                      <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" /> Selamat datang, {currentUser.username}!
                    </h4>
                    <p className="text-[11px] text-blue-50/90 leading-relaxed max-w-lg font-medium">
                      Selamat berbelanja di platform digital premium kami. Nikmati fitur **Sistem Auto Delivery** yang otomatis memproses kebutuhan aplikasi Anda instan 1 detik pasca pembayaran QRIS.
                    </p>
                  </div>
                </div>

                {/* Quick Security info */}
                <div className="p-4 border border-dashed border-[#E5E5EA] rounded-[18px] flex gap-3 text-left">
                  <Shield className="w-5 h-5 text-[#007AFF] shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-[#111827] text-xs">Informasi Rekonsiliasi Otomatis</h5>
                    <p className="text-[10px] text-[#6B7280] mt-0.5 leading-relaxed font-medium">
                      CreatorMart dienkripsi menggunakan standard industri TLS 1.3. Semua info transaksi dan password shared account dijaga dengan hash algoritma argon2id di sisi cloud.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB: ORDERS */}
            {activeTab === 'orders' && (
              <div id="subtab-orders" className="space-y-4">
                <div className="pb-3 border-b border-[#E5E5EA] text-left">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Pesanan Saya</h3>
                  <p className="text-[10px] text-[#6B7280] font-medium">Daftar transaksi pembelian Anda lengkap beserta kode rujukan.</p>
                </div>

                {userOrders.length === 0 ? (
                  <div className="text-center py-12 text-[#6B7280] space-y-2">
                    <ShoppingBag className="w-8 h-8 mx-auto opacity-30" />
                    <p className="text-xs font-semibold">Anda belum memesan produk digital apapun.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userOrders.map((ord) => (
                      <div 
                        key={ord.id} 
                        id={`order-bill-${ord.id}`}
                        className="border border-[#E5E5EA] rounded-[22px] overflow-hidden text-left bg-white"
                      >
                        {/* Bill Header */}
                        <div className="bg-[#F8FAFC] p-3.5 border-b border-[#E5E5EA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-[#111827] font-mono tracking-tight">{ord.id}</span>
                            <span className="text-[10px] text-[#6B7280] block font-medium">{ord.createdAt}</span>
                          </div>

                          <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                            ord.status === 'Berhasil' 
                              ? 'bg-green-150 text-green-700' 
                              : ord.status === 'Diproses'
                              ? 'bg-blue-100 text-[#007AFF]'
                              : ord.status === 'Dibatalkan'
                              ? 'bg-red-100 text-red-600'
                              : 'bg-amber-100 text-amber-700 font-semibold animate-pulse'
                          }`}>
                            {ord.status}
                          </span>
                        </div>

                        {/* Bill details */}
                        <div className="p-4 space-y-4">
                          <OrderTracking status={ord.status} />
                          <div className="space-y-1.5">
                            {ord.items.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between text-xs">
                                <span className="text-[#111827] font-bold">
                                  {item.productName} <span className="text-[#6B7280] text-[10px] font-medium">({item.quantity}x)</span>
                                </span>
                                <span className="font-bold text-[#111827]">
                                  Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex justify-between items-center text-xs border-t border-[#E5E5EA] pt-2 font-black text-[#111827]">
                            <span>Total Bayar ({ord.paymentMethod})</span>
                            <span className="text-[#007AFF] text-sm">Rp {ord.totalAmount.toLocaleString('id-ID')}</span>
                          </div>

                          {/* Auto Delivery Dispatch details - Show credential info ONLY if order is 'Berhasil' */}
                          {ord.status === 'Berhasil' && ord.deliveryDetails && (
                            <div className="mt-3 p-4 bg-[#007AFF]/5 border border-[#E5E5EA] rounded-[18px] space-y-3">
                              <span className="text-[10px] font-bold text-[#007AFF] uppercase tracking-wider block font-sans">
                                ⚡ Hasil Auto-Delivery Instan:
                              </span>

                              {/* Credentials detail */}
                              {ord.deliveryDetails.credentials && (
                                <div className="space-y-1">
                                  <span className="text-[10px] text-[#6B7280] font-semibold block">
                                    Username & Password / Serial License Key:
                                  </span>
                                  <div className="flex items-center justify-between p-2.5 bg-white border border-[#E5E5EA] rounded-full px-4 text-xs font-mono select-all text-[#111827]">
                                    <span className="text-[#111827] break-all font-semibold">{ord.deliveryDetails.credentials}</span>
                                    <button
                                      id={`btn-copy-cred-${ord.id}`}
                                      onClick={() => handleCopy(ord.deliveryDetails?.credentials ?? '', `cred-${ord.id}`)}
                                      className="p-1 hover:bg-[#F8FAFC] text-[#6B7280] hover:text-[#111827] rounded-full transition cursor-pointer"
                                    >
                                      {copiedId === `cred-${ord.id}` ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* Redirection Link */}
                              {ord.deliveryDetails.link && (
                                <div className="space-y-1">
                                  <span className="text-[10px] text-[#6B7280] font-semibold block">Tautan Akses Cepat:</span>
                                  <a 
                                    id={`link-claim-prod-${ord.id}`}
                                    href={ord.deliveryDetails.link} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="text-xs text-[#007AFF] hover:underline font-bold block bg-white border border-[#E5E5EA] px-4 py-2 rounded-full text-left truncate"
                                  >
                                    {ord.deliveryDetails.link}
                                  </a>
                                </div>
                              )}

                              {/* Special Instruction */}
                              {ord.deliveryDetails.instructions && (
                                <div className="pt-1.5 text-[10px] text-[#6B7280] leading-normal flex gap-1 items-start font-medium">
                                  <AlertCircle className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
                                  <span>{ord.deliveryDetails.instructions}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}            {/* SUBTAB: PRODUCTS */}
            {activeTab === 'products' && (
              <div id="subtab-products" className="space-y-4">
                <div className="pb-3 border-b border-[#E5E5EA] text-left">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Produk Digital Saya</h3>
                  <p className="text-[10px] text-[#6B7280] font-medium">Akses cepat semua lisensi aktif dan sandi shared account Anda yang masih valid.</p>
                </div>

                {userOrders.filter(o => o.status === 'Berhasil').length === 0 ? (
                  <div className="text-center py-12 text-[#6B7280] space-y-2">
                    <Key className="w-8 h-8 mx-auto opacity-30" />
                    <p className="text-xs font-semibold">Belum memiliki produk digital aktif.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {userOrders.filter(o => o.status === 'Berhasil').map((ord) => {
                      return ord.items.map((item, index) => (
                        <div 
                          key={`${ord.id}-${index}`}
                          className="p-4 border border-[#E5E5EA] bg-[#007AFF]/5 rounded-[22px] text-left flex flex-col justify-between"
                        >
                          <div className="space-y-1">
                            <span className="text-[9px] uppercase font-bold text-[#007AFF] tracking-wider px-2.5 py-0.5 bg-[#007AFF]/10 rounded-full">
                              Berlangganan Aman
                            </span>
                            <h4 className="font-bold text-xs text-[#111827] pt-1.5 leading-snug">{item.productName}</h4>
                            <p className="text-[10px] text-[#6B7280] font-semibold">Dibeli: {ord.createdAt}</p>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-[#E5E5EA] space-y-2">
                            {ord.deliveryDetails?.credentials && (
                              <div className="text-[10.5px] font-mono p-2.5 bg-white rounded-full border border-[#E5E5EA] flex items-center justify-between text-[#111827] shadow-3xs truncate px-4">
                                <span className="truncate font-semibold">{ord.deliveryDetails.credentials}</span>
                                <button
                                  id={`btn-copy-cred-tab-${ord.id}`}
                                  onClick={() => handleCopy(ord.deliveryDetails?.credentials ?? '', `cred-tab-${ord.id}-${index}`)}
                                  className="text-[#007AFF] hover:bg-blue-50 p-1 rounded-full font-bold text-[10px] cursor-pointer"
                                >
                                  {copiedId === `cred-tab-${ord.id}-${index}` ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            )}

                            {ord.deliveryDetails?.link && (
                              <a
                                href={ord.deliveryDetails.link}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full text-center py-2 bg-[#007AFF] hover:bg-[#007AFF] text-white font-bold text-[10px] rounded-full block transition cursor-pointer"
                              >
                                Tautan Akses Link
                              </a>
                            )}

                            {/* Rating and review section trigger */}
                            {(() => {
                              const matchedProduct = products.find(p => p.id === item.productId);
                              const userReview = matchedProduct?.reviews?.find(r => r.userName.toLowerCase() === currentUser?.username.toLowerCase());
                              return (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRatingModalProduct({
                                      productId: item.productId,
                                      productName: item.productName,
                                      existingRating: userReview?.rating || 5,
                                      existingComment: userReview?.comment || ''
                                    });
                                  }}
                                  className="w-full text-center py-2 bg-white border border-[#E5E5EA] hover:bg-gray-50 text-[#111827] font-bold text-[10px] rounded-full flex items-center justify-center gap-1.5 transition cursor-pointer mt-1"
                                >
                                  <Star className={`w-3.5 h-3.5 ${userReview ? 'text-amber-400 fill-amber-400' : 'text-gray-400'}`} />
                                  {userReview ? `Ulasan Anda (${userReview.rating}★)` : 'Beri Rating & Ulasan'}
                                </button>
                              );
                            })()}
                          </div>
                        </div>
                      ));
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SUBTAB: SELLER */}
            {activeTab === 'seller' && (
              <div id="subtab-seller" className="space-y-4">
                <div className="pb-3 border-b border-[#E5E5EA] text-left">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Daftar Seller</h3>
                  <p className="text-[10px] text-[#6B7280] font-medium">Lengkapi data untuk menjadi mitra penjual.</p>
                </div>
                <SellerRegistration onSubmitSuccess={() => setActiveTab('dashboard')} />
              </div>
            )}

            {/* SUBTAB: SUBSCRIPTION */}
            {activeTab === 'subscription' && (
              <div id="subtab-subscription" className="space-y-4">
                <div className="pb-3 border-b border-[#E5E5EA] text-left">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Langganan Seller</h3>
                </div>
                <SellerSubscriptionDashboard />
              </div>
            )}

            {/* SUBTAB: SELLER DASHBOARD */}
            {activeTab === 'seller-dashboard' && (
              <div id="subtab-seller-dashboard" className="space-y-4">
                <div className="pb-3 border-b border-[#E5E5EA] text-left">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Dashboard Seller</h3>
                </div>
                <div className="text-center p-4">Dashboard Seller segera hadir.</div>
              </div>
            )}
            
            {/* SUBTAB: PROFILE */}
            {activeTab === 'profile' && (
              <div id="subtab-profile" className="space-y-4">
                <div className="pb-3 border-b border-[#E5E5EA] text-left">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Ubah Data Profil</h3>
                  <p className="text-[10px] text-[#6B7280] font-medium">Beralih foto profil dari file atau edit username dan password Anda secara instan.</p>
                </div>

                <form onSubmit={handleProfileSave} className="space-y-4 text-left max-w-md">
                  {/* Avatar Upload Panel (Direct Upload Support) */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                      Foto Profil Anda
                    </label>
                    <div className="flex items-center gap-4 p-3 bg-[#F8FAFC]/50 rounded-[20px] border border-[#E5E5EA]">
                      <img 
                        src={editAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} 
                        alt="Avatar Preview" 
                        className="w-14 h-14 rounded-full border border-[#D1D1D6] object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="space-y-1">
                        <input
                          id="input-file-avatar"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoUpload(e, setEditAvatar)}
                          className="hidden"
                        />
                        <label 
                          htmlFor="input-file-avatar"
                          className="px-3.5 py-1.5 bg-white hover:bg-gray-100 text-[#111827] border border-[#CDCED2] rounded-full text-[11px] font-bold transition cursor-pointer inline-block shadow-2xs"
                        >
                          Pilih Foto dari Perangkat 📁
                        </label>
                        <p className="text-[9px] text-[#6B7280] font-medium leading-tight">Konversi otomatis ke penyimpanan internal terenkripsi aman.</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                      Username Anda
                    </label>
                    <input
                      id="input-edit-username"
                      type="text"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                    <span className="text-[9px] text-[#6B7280] leading-none block font-medium">Batas ganti maks 1x per 7 hari.</span>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider block">
                      Ubah Password (Opsional)
                    </label>
                    <input
                      id="input-edit-pass"
                      type="password"
                      placeholder="Masukkan sandi baru jika ingin diubah"
                      value={editPass}
                      onChange={(e) => setEditPass(e.target.value)}
                      className="w-full px-4 py-2.5 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>

                  <button
                    id="btn-edit-profile-save"
                    type="submit"
                    className="py-2.5 px-6 bg-[#007AFF] text-white font-bold text-xs rounded-full hover:bg-[#007AFF] transition duration-200 shadow-sm cursor-pointer"
                  >
                    Simpan Perubahan
                  </button>
                </form>

                {/* Self Deletion Safety Zone */}
                {currentUser && !currentUser.isOwner && (
                  <div className="pt-6 border-t border-[#E5E5EA] mt-8 max-w-md">
                    <span className="text-[10px] font-black text-red-500 uppercase tracking-widest block mb-1">
                      ZONA BAHAYA / PENGAJUAN HAPUS AKUN
                    </span>
                    <p className="text-[10.5px] text-[#6B7280] leading-normal font-medium mb-3.5">
                      Menghapus akun Anda secara permanen dari database. Tindakan ini tidak dapat dibatalkan dan sisa saldo serta seluruh riwayat produk Anda akan terhapus seketika.
                    </p>
                    <button
                      id="btn-delete-self-account"
                      type="button"
                      onClick={() => {
                        if (confirm(`Apakah Anda yakin ingin menghapus akun "${currentUser.username}" secara permanen dari basis data? Tindakan ini mereset login Anda.`)) {
                          if (onDeleteAccount) {
                            onDeleteAccount(currentUser.id);
                          }
                        }
                      }}
                      className="py-2 px-4.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-extrabold text-[11px] rounded-full transition duration-200 cursor-pointer"
                    >
                      Hapus Akun Saya Selamanya ⚠️
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* SUBTAB: SETTINGS */}
            {activeTab === 'settings' && (
              <div id="subtab-settings" className="space-y-5 text-left">
                <div className="pb-3 border-b border-[#E5E5EA]">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Pengaturan Keamanan</h3>
                  <p className="text-[10px] text-[#6B7280] font-medium">Kelola setting session, verifikasi email, antispam, dan lisensi perangkat.</p>
                </div>

                <div className="space-y-4">
                  {/* Security items list */}
                  <div className="flex items-center justify-between p-4 bg-[#F8FAFC]/50 border border-[#E5E5EA] rounded-[22px]">
                    <div className="space-y-0.5 pr-4 text-left">
                      <span className="font-bold text-xs text-[#111827]">Verifikasi E-mail (Auto OTP)</span>
                      <p className="text-[10.5px] text-[#6B7280] leading-normal font-medium">Mencegah pembuatan bot akun spam massal.</p>
                    </div>
                    <button
                      id="btn-toggle-email-verify"
                      onClick={() => {
                        setEmailVerified(!emailVerified);
                        onAddToast('Keamanan Diupdate', 'Verifikasi login email telah diubah statusnya.', 'info');
                      }}
                      className={`px-3 py-1.5 text-[10px] font-extrabold rounded-full transition cursor-pointer shrink-0 ${
                        emailVerified ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {emailVerified ? 'AKTIF' : 'NON-AKTIF'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-[#F8FAFC]/50 border border-[#E5E5EA] rounded-[22px]">
                    <div className="space-y-0.5 pr-4 text-left">
                      <span className="font-bold text-xs text-[#111827]">Anti Spam & Rate Limit Akses</span>
                      <p className="text-[10.5px] text-[#6B7280] leading-normal font-medium">Membatasi request pembelian mencurigakan per detik.</p>
                    </div>
                    <button
                      id="btn-toggle-antispam"
                      onClick={() => {
                        setSpamGuard(!spamGuard);
                        onAddToast('Anti-Bot Diupdate', 'Aturan laju spam dan captcha diubah.', 'info');
                      }}
                      className={`px-3 py-1.5 text-[10px] font-extrabold rounded-full transition cursor-pointer shrink-0 ${
                        spamGuard ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {spamGuard ? 'AKTIF (Secure)' : 'NON-AKTIF'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-[#F8FAFC]/50 border border-[#E5E5EA] rounded-[22px]">
                    <div className="space-y-0.5 text-left">
                      <span className="font-bold text-xs text-[#111827]">Session Keamanan Token</span>
                      <p className="text-[10.5px] text-[#6B7280] font-medium leading-normal">JWT token kedaluwarsa otomatis setelah 12 jam.</p>
                    </div>
                    <span className="px-3 py-1 bg-[#007AFF]/10 text-[#007AFF] font-extrabold text-[9px] rounded-full font-mono shrink-0">
                      12 HOURS EXP
                    </span>
                  </div>
                </div>

                <div className="p-4 bg-amber-500/5 text-amber-800 border border-amber-500/10 rounded-[18px] flex gap-3 text-xs leading-normal">
                  <Shield className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span className="font-medium text-amber-700 text-[11px]">
                    <strong>Akun Premium Safety:</strong> Jangan pernah membagikan kredensial akses Netflix, Canva, ChatGPT, dll milik Anda kepada orang lain. Pelanggaran berat dapat berimbas pada penangguhan (<strong>Suspended</strong>) akun secara permanen dari sistem admin.
                  </span>
                </div>
              </div>
            )}

            {/* SUBTAB: WISHLIST */}
            {activeTab === 'wishlist' && (
              <div id="subtab-wishlist" className="space-y-5 text-left">
                <div className="pb-3 border-b border-[#E5E5EA]">
                  <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Wishlist Saya</h3>
                  <p className="text-[10px] text-[#6B7280] font-medium font-sans">Temukan item idaman Anda yang disimpan dan pindahkan langsung ke keranjang belanja.</p>
                </div>

                {/* Wishlist items list */}
                {(() => {
                  const wishlistItems = products.filter(p => (currentUser?.wishlist || []).includes(p.id));
                  if (wishlistItems.length === 0) {
                    return (
                      <div className="text-center py-12 text-[#6B7280] space-y-2">
                        <Heart className="w-8 h-8 mx-auto opacity-30 text-rose-400" />
                        <p className="text-xs font-semibold">Wishlist Anda masih kosong.</p>
                        <p className="text-[10px]">Tandai produk favorit di beranda toko dengan ikon hati.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {wishlistItems.map((prod) => {
                        const hasDiscount = !!prod.discountPrice;
                        const finalPrice = prod.discountPrice ?? prod.price;
                        return (
                          <div 
                            key={prod.id}
                            className="p-4 border border-[#E5E5EA] bg-white rounded-[22px] flex flex-col justify-between hover:shadow-xs transition duration-200"
                          >
                            <div className="flex gap-3">
                              <div 
                                className="w-12 h-12 rounded-xl shrink-0 flex items-center justify-center font-bold text-white text-[8px] p-1"
                                style={
                                  prod.image && (prod.image.startsWith('linear-gradient') || prod.image.startsWith('radial-gradient') || prod.image.startsWith('gradient'))
                                    ? { background: prod.image }
                                    : { backgroundImage: `url(${prod.image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
                                }
                              >
                                <span className="bg-black/10 px-1 rounded text-center">ITEM</span>
                              </div>
                              <div className="space-y-0.5 min-w-0">
                                <span className="text-[9px] uppercase font-bold text-[#007AFF] tracking-wider block">{prod.category}</span>
                                <h4 className="font-bold text-xs text-[#111827] truncate leading-tight">{prod.name}</h4>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-bold text-[#007AFF]">Rp {finalPrice.toLocaleString('id-ID')}</span>
                                  {hasDiscount && (
                                    <span className="text-[9px] line-through text-gray-400">Rp {prod.price.toLocaleString('id-ID')}</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="mt-4 pt-3 border-t border-[#E5E5EA] flex gap-2">
                              {/* Move to Cart */}
                              <button
                                type="button"
                                onClick={() => {
                                  if (onAddToCart) {
                                    onAddToCart(prod, 1);
                                    // Remove from wishlist
                                    const nextWishlist = (currentUser?.wishlist || []).filter(id => id !== prod.id);
                                    onUpdateProfile({ wishlist: nextWishlist });
                                    onAddToast('Pindah ke Keranjang', `${prod.name} sukses dipindahkan ke belanjaan! 🛒`, 'success');
                                  }
                                }}
                                className="flex-1 py-1.5 bg-[#007AFF] text-white rounded-full text-[10px] font-bold hover:bg-[#007AFF] transition tracking-tight shrink-0 text-center cursor-pointer"
                              >
                                Pindahkan ke Keranjang 🛒
                              </button>

                              {/* Remove button */}
                              <button
                                type="button"
                                onClick={() => {
                                  const nextWishlist = (currentUser?.wishlist || []).filter(id => id !== prod.id);
                                  onUpdateProfile({ wishlist: nextWishlist });
                                  onAddToast('Hapus Wishlist', 'Item dihapus dari wishlist.', 'info');
                                }}
                                className="p-1.5 border border-red-100 hover:bg-red-50 text-red-500 rounded-full transition cursor-pointer"
                                title="Hapus dari Wishlist"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* SUBTAB: POINTS & REWARDS */}
            {activeTab === 'rewards' && currentUser && (
              <div id="subtab-rewards" className="space-y-6 text-left">
                <div className="pb-3 border-b border-[#E5E5EA] flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Point & Rewards</h3>
                    <p className="text-[10px] text-[#6B7280] font-medium font-sans">Makin banyak transaksi, makin banyak raup keuntungan premium gratis!</p>
                  </div>
                  {/* points circle */}
                  <div className="p-2 py-3 px-4 bg-amber-500/10 rounded-full border border-amber-500/20 text-amber-600 font-extrabold text-xs flex items-center gap-1.5 shadow-3xs">
                    <Sparkles className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                    <span>Saldo: {currentUser?.points || 0} Points</span>
                  </div>
                </div>

                {/* Banner Point info */}
                <div className="p-4 bg-gradient-to-r from-amber-500 to-amber-600 rounded-[22px] text-white space-y-2 text-left relative overflow-hidden shadow-xs">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-lg pointer-events-none" />
                  <div className="relative z-10 space-y-0.5">
                    <h4 className="font-extrabold text-xs flex items-center gap-1.5 uppercase">
                      ⭐ Info Koleksi Poin Anda
                    </h4>
                    <p className="text-[10.5px] text-amber-50 font-medium leading-relaxed font-sans">
                      Dapatkan 1 Poin untuk setiap Rp 1.000 pembelanjaan produk digital sukses di CreatorMart! Poin dapat langsung ditukar dengan diskon saldo tunai atau claim akun premium gratis 100%!
                    </p>
                  </div>
                </div>

                {/* Grid redemption system */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                  {/* Left panel: Redeem Discount Vouchers */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-black text-[#111827] uppercase tracking-wider border-b border-[#E5E5EA] pb-1.5">A. Tukar Diskon Tunai (Voucher)</h4>
                    <div className="space-y-2.5">
                      {[
                        { points: 500, value: 5000, code: 'CM-5K', label: 'Diskon Rp 5.000' },
                        { points: 1000, value: 10000, code: 'CM-10K', label: 'Diskon Rp 10.000' },
                        { points: 5000, value: 50000, code: 'CM-50K', label: 'Diskon Rp 50.000' }
                      ].map((opt) => {
                        const canRedeem = (currentUser?.points || 0) >= opt.points;
                        return (
                          <div 
                            key={opt.code}
                            className="p-3.5 border border-[#E5E5EA] bg-white rounded-[20px] flex items-center justify-between gap-2 shadow-3xs"
                          >
                            <div className="space-y-0.5 text-left">
                              <span className="font-extrabold text-[12px] text-[#111827]">{opt.label}</span>
                              <p className="text-[9px] text-[#6B7280] leading-none">Biaya: {opt.points} Poin (Voucher: {opt.code})</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const curPts = currentUser?.points || 0;
                                if (curPts < opt.points) {
                                  onAddToast('Target Kurang', `Poin Anda tidak cukup. Belanja lagi untuk menambah poin!`, 'warn');
                                  return;
                                }
                                onUpdateProfile({
                                  points: curPts - opt.points,
                                  pointsHistory: [
                                    {
                                      id: `pts-${Date.now()}`,
                                      amount: opt.points,
                                      type: 'redeem' as const,
                                      description: `Tukar Diskon Voucher: ${opt.code}`,
                                      date: new Date().toLocaleDateString('id-ID')
                                    },
                                    ...(currentUser?.pointsHistory || [])
                                  ]
                                });
                                
                                // Register points-issued voucher in localStorage so user can actually type it in CheckoutModal
                                try {
                                  const savedVouchers = localStorage.getItem('cm_vouchers');
                                  let loadedVouchers = [];
                                  if (savedVouchers) { loadedVouchers = JSON.parse(savedVouchers); }
                                  
                                  const exists = loadedVouchers.some((v: any) => v.code === opt.code);
                                  if (!exists) {
                                    const newVoucher = {
                                      code: opt.code,
                                      discountType: 'fixed',
                                      discountValue: opt.value,
                                      usedCount: 0,
                                      maxUses: 9999,
                                      description: `Diskon redeem poin (${opt.points} pts)`
                                    };
                                    localStorage.setItem('cm_vouchers', JSON.stringify([newVoucher, ...loadedVouchers]));
                                  }
                                } catch(err){}

                                onAddToast('Penukaran Sukses 🎉', `Voucher ${opt.code} berhasil aktif! Silakan masukan kode voucher saat checkout.`, 'success');
                              }}
                              className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                canRedeem 
                                  ? 'bg-[#007AFF] text-white hover:bg-[#007AFF] transition duration-150'
                                  : 'bg-gray-150 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              Tukarkan
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right panel: Redeem for Free digital products */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-black text-[#111827] uppercase tracking-wider border-b border-[#E5E5EA] pb-1.5">B. Klaim Akun / Lisensi Gratis</h4>
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {products.map((p) => {
                        const price = p.discountPrice ?? p.price;
                        const pointsCost = Math.max(100, Math.round(price / 10)); // e.g. Rp 35.000 ChatGPT shared = 3.500 points
                        const canRedeem = (currentUser?.points || 0) >= pointsCost;
                        
                        return (
                          <div 
                            key={p.id}
                            className="p-3 border border-[#E5E5EA] bg-white rounded-[18px] flex items-center justify-between gap-3 shadow-4xs"
                          >
                            <div className="min-w-0 flex-1 space-y-0.5 text-left">
                              <h5 className="font-bold text-[11px] text-[#111827] truncate leading-tight">{p.name}</h5>
                              <p className="text-[9px] text-[#6B7280] leading-none">Biaya: {pointsCost.toLocaleString('id-ID')} Poin</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const curPts = currentUser?.points || 0;
                                if (curPts < pointsCost) {
                                  onAddToast('Poin Kurang', `Poin Anda tidak cukup. Anda kekurangan ${pointsCost - curPts} poin.`, 'warn');
                                  return;
                                }
                                
                                // Process direct free dispatch order in App
                                const orderId = `ORD-PTS-X${Math.floor(Date.now() % 100000)}`;
                                const freeOrder: Order = {
                                  id: orderId,
                                  userId: currentUser.id,
                                  userName: currentUser.username,
                                  userEmail: currentUser.email || 'pembeli@creatomart.my',
                                  userWhatsapp: currentUser.whatsapp || '081234567890',
                                  items: [
                                    {
                                      productId: p.id,
                                      productName: p.name,
                                      productImage: p.image,
                                      price: 0,
                                      quantity: 1
                                    }
                                  ],
                                  discountAmount: price,
                                  totalAmount: 0,
                                  paymentMethod: 'TRANSFER_BANK',
                                  status: 'Berhasil',
                                  createdAt: new Date().toLocaleString('id-ID', { hour12: false }) + ' WIB',
                                  deliveryDetails: {
                                    credentials: p.autoDeliveryValue?.credentials || 'Default-Member-K7D2',
                                    link: p.autoDeliveryValue?.link,
                                    instructions: p.autoDeliveryValue?.instructions || 'Panduan poin rewards gratis.'
                                  }
                                };

                                // Deduct points and create log
                                onUpdateProfile({
                                  points: curPts - pointsCost,
                                  pointsHistory: [
                                    {
                                      id: `pts-${Date.now()}`,
                                      amount: pointsCost,
                                      type: 'redeem' as const,
                                      description: `Klaim produk gratis: ${p.name}`,
                                      date: new Date().toLocaleDateString('id-ID')
                                    },
                                    ...(currentUser?.pointsHistory || [])
                                  ]
                                });

                                // Trigger order creation in main app logic via direct injection
                                // To make sure it triggers we can save to master orders state
                                try {
                                  const savedOrders = localStorage.getItem('cm_orders');
                                  let loadedOrders = [];
                                  if (savedOrders) { loadedOrders = JSON.parse(savedOrders); }
                                  localStorage.setItem('cm_orders', JSON.stringify([freeOrder, ...loadedOrders]));
                                } catch(ex){}

                                onAddToast('Produk Berhasil Diklaim 🎉', `Akun gratis ${p.name} kini siap diakses di tab 'Produk Digital Saya'.`, 'success');
                                
                                setTimeout(() => {
                                  window.location.reload();
                                }, 1200);
                              }}
                              className={`px-3 py-1 text-[9px] font-bold cursor-pointer ${
                                canRedeem 
                                  ? 'bg-[#007AFF] text-white hover:bg-[#007AFF] transition shadow-3xs'
                                  : 'bg-gray-150 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              Tukarkan
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Sub-panel: Points histories logs */}
                <div className="space-y-3 pt-3">
                  <h4 className="text-[11px] font-black text-[#111827] uppercase tracking-wider border-b border-[#E5E5EA] pb-1.5">Riwayat Mutasi Poin</h4>
                  {(!currentUser?.pointsHistory || currentUser?.pointsHistory.length === 0) ? (
                    <div className="p-4 bg-[#F8FAFC]/50 rounded-2xl text-center text-[11px] text-[#6B7280] font-medium">
                      Belum terdapat riwayat penerimaan atau pemotongan poin.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {currentUser?.pointsHistory.map((item) => (
                        <div 
                          key={item.id}
                          className="flex items-center justify-between p-3 border border-[#E5E5EA] rounded-xl text-xs bg-white"
                        >
                          <div className="space-y-0.5 text-left">
                            <span className="font-extrabold text-[#111827] text-[11px]">{item.description}</span>
                            <span className="text-[9px] text-[#6B7280] block font-semibold">{item.date}</span>
                          </div>
                          <span className={`font-black text-[11px] truncate ${item.type === 'earn' ? 'text-green-500' : 'text-red-500'}`}>
                            {item.type === 'earn' ? '+' : '-'}{item.amount.toLocaleString('id-ID')} pts
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 1. GOOGLE LOGIN SIMULATOR MODAL */}
      <AnimatePresence>
        {showGoogleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[28px] max-w-sm w-full p-6 text-center border border-gray-150 shadow-2xl space-y-5"
            >
              {/* Google Header Logo */}
              <div className="flex flex-col items-center space-y-2">
                <svg className="w-9 h-9" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.48 14.99 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99c.91-2.73 3.47-4.51 6.76-4.51z"/>
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.44c-.28 1.48-1.12 2.73-2.38 3.58l3.69 2.87c2.16-1.99 3.74-4.92 3.74-8.55z"/>
                  <path fill="#FBBC05" d="M5.24 14.54c-.24-.72-.38-1.5-.38-2.3s.14-1.58.38-2.3L1.39 7.56C.5 9.35 0 11.42 0 13.6c0 2.18.5 4.25 1.39 6.04l3.85-3.1z"/>
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.69-2.87c-1.02.68-2.33 1.09-3.96 1.09-3.29 0-5.85-2.22-6.76-4.95l-3.85 3.1C3.37 20.33 7.35 23 12 23z"/>
                </svg>
                <h3 className="font-bold text-base text-[#111827]">Pilih Akun Google</h3>
                <p className="text-[11px] text-[#6B7280] font-medium leading-relaxed">Pilih salah satu profil Google tersimpan di bawah ini atau input akun kustom untuk masuk ke CreatorMart.</p>
              </div>

              {/* Saved accounts options list */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {/* 1. Owner Account Option */}
                <button
                  type="button"
                  onClick={() => {
                    if (onGoogleLogin) {
                      const success = onGoogleLogin('friiwangyy@gmail.com', 'Friiwangyy', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80');
                      if (success) setShowGoogleModal(false);
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 border border-gray-150 hover:bg-gray-50 rounded-2xl text-left bg-white transition cursor-pointer"
                >
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"
                    alt="avatar"
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-gray-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-extrabold text-[#111827] flex items-center gap-1">
                      Friiwangyy
                      <span className="text-[9px] px-1.5 py-0.5 bg-amber-450 text-white rounded-full font-black uppercase tracking-wider">Owner</span>
                    </p>
                    <p className="text-[9px] text-[#6B7280] font-semibold truncate">friiwangyy@gmail.com</p>
                  </div>
                  <span className="text-[9px] font-bold text-gray-450 px-2 py-1 bg-gray-100 rounded-full font-mono">Simpan</span>
                </button>

                {/* 2. Client Account Option */}
                <button
                  type="button"
                  onClick={() => {
                    if (onGoogleLogin) {
                      const success = onGoogleLogin('fahrikumaha@gmail.com', 'Fahri Kumaha', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80');
                      if (success) setShowGoogleModal(false);
                    }
                  }}
                  className="w-full flex items-center gap-3 p-3 border border-gray-150 hover:bg-gray-50 rounded-2xl text-left bg-white transition cursor-pointer"
                >
                  <img
                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80"
                    alt="avatar"
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-gray-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-extrabold text-[#111827]">Fahri Kumaha</p>
                    <p className="text-[9px] text-[#6B7280] font-semibold truncate">fahrikumaha@gmail.com</p>
                  </div>
                  <span className="text-[9px] font-bold text-gray-450 px-2 py-1 bg-gray-100 rounded-full font-mono">Simpan</span>
                </button>
              </div>

              {/* Custom Google account inputs */}
              <div className="pt-3 border-t border-gray-100 space-y-2 text-left">
                <span className="text-[10px] font-extrabold text-[#6B7280] uppercase tracking-wider">Gunakan Akun Kustom</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Nama Anda"
                    value={customGoogleName}
                    onChange={(e) => setCustomGoogleName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-xl text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="alamat@gmail.com"
                    value={customGoogleEmail}
                    onChange={(e) => setCustomGoogleEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-xl text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!customGoogleEmail || !customGoogleName) {
                      onAddToast('Input Tidak Lengkap', 'Tolong masukkan Nama dan Alamat Email Anda!', 'warn');
                      return;
                    }
                    if (!customGoogleEmail.includes('@')) {
                      onAddToast('Email Tidak Valid', 'Gunakan format email Google yang absah.', 'warn');
                      return;
                    }
                    if (onGoogleLogin) {
                      const success = onGoogleLogin(customGoogleEmail, customGoogleName, 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80');
                      if (success) {
                        setShowGoogleModal(false);
                        setCustomGoogleEmail('');
                        setCustomGoogleName('');
                      }
                    }
                  }}
                  className="w-full py-2 bg-[#007AFF] hover:bg-[#007AFF] text-white font-extrabold text-[11px] rounded-full text-center transition cursor-pointer"
                >
                  Gunakan Akun Kustom
                </button>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                className="w-full py-2 text-xs font-bold text-[#6B7280] hover:text-[#111827] transition cursor-pointer"
              >
                Batal
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. RATING & REVIEW WRITING MODAL */}
      <AnimatePresence>
        {ratingModalProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[28px] max-w-sm w-full p-6 text-center border border-gray-150 shadow-2xl space-y-4"
            >
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-black text-[#007AFF] tracking-widest bg-[#007AFF]/10 px-3 py-1 rounded-full">
                  Ulasan Pembeli Murni
                </span>
                <h3 className="font-bold text-sm text-[#111827] pt-2">Beri Ulasan Produk</h3>
                <p className="text-[10.5px] text-[#6B7280] font-semibold leading-relaxed">Produk: "{ratingModalProduct.productName}"</p>
              </div>

              {/* Star controls */}
              <div className="flex items-center justify-center gap-1.5 py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFormRating(star)}
                    className="p-1 hover:scale-115 transition duration-155 cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        star <= formRating 
                          ? 'text-amber-400 fill-amber-400' 
                          : 'text-gray-200 hover:text-amber-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Text comment field */}
              <div className="text-left space-y-1.5">
                <label className="text-[9.5px] font-extrabold text-[#6B7280] uppercase tracking-wider">Isi Ulasan & Pengalaman</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tuliskan ulasan jujur Anda mengenai kualitas akun, kecepatan akses, atau kendala yang dihadapi..."
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value)}
                  className="w-full p-3 bg-[#F8FAFC] border border-[#E5E5EA] rounded-2xl text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                />
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRatingModalProduct(null)}
                  className="py-2.5 bg-[#F8FAFC] hover:bg-gray-200 text-[#111827] font-bold text-xs rounded-full transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!formComment.trim()) {
                      onAddToast('Ulasan Kosong', 'Ulasan wajib memiliki teks ulasan!', 'warn');
                      return;
                    }
                    if (onAddReview) {
                      onAddReview(ratingModalProduct.productId, formRating, formComment);
                    }
                    setRatingModalProduct(null);
                  }}
                  className="py-2.5 bg-[#007AFF] hover:bg-[#007AFF] text-white font-bold text-xs rounded-full transition cursor-pointer"
                >
                  Kirim Ulasan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
