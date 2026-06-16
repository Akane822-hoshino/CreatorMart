import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, ShoppingBag, Users, Coins, Image, 
  Tag, BarChart3, Check, X, ShieldAlert, BadgeInfo, FileSpreadsheet, Settings, MessageSquare, Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Order, User as UserType, Voucher, BannerCarousel, ProductCategory, OrderStatus, AppSettings, AdminActionLog } from '../types';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  users: UserType[];
  vouchers: Voucher[];
  banners: BannerCarousel[];
  appSettings: AppSettings;
  actionLogs: AdminActionLog[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onToggleUserSuspend: (userId: string) => void;
  onAddVoucher: (voucher: Voucher) => void;
  onDeleteVoucher: (code: string) => void;
  onAddBanner: (banner: BannerCarousel) => void;
  onDeleteBanner: (id: string) => void;
  onAddToast: (title: string, message: string, type: 'success' | 'info' | 'warn') => void;
  currentUser: UserType | null;
  onAddUser: (user: UserType) => void;
  onUpdateUserPermissions: (userId: string, updates: Partial<UserType>) => void;
  onChangeCurrentUser?: (user: UserType) => void;
  onUpdateSettings: (settings: AppSettings) => void;
  onHardResetWeb?: () => void;
  onDeleteAccount?: (userId: string) => void;
}

export default function AdminDashboard({
  products,
  orders,
  users,
  vouchers,
  banners,
  appSettings,
  actionLogs,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onToggleUserSuspend,
  onAddVoucher,
  onDeleteVoucher,
  onAddBanner,
  onDeleteBanner,
  onAddToast,
  currentUser,
  onAddUser,
  onUpdateUserPermissions,
  onChangeCurrentUser,
  onUpdateSettings,
  onHardResetWeb,
  onDeleteAccount
}: AdminDashboardProps) {
  // Allowed tabs based on permissions
  const allowedTabs = [
    { id: 'stats' as const, label: 'Statistik', icon: <BarChart3 className="w-4 h-4" />, visible: currentUser?.isOwner || currentUser?.adminPermissions?.stats },
    { id: 'products' as const, label: 'Kelola Produk', icon: <ShoppingBag className="w-4 h-4" />, visible: currentUser?.isOwner || currentUser?.adminPermissions?.products },
    { id: 'orders' as const, label: `Kelola Pesanan (${orders.length})`, icon: <FileSpreadsheet className="w-4 h-4" />, visible: currentUser?.isOwner || currentUser?.adminPermissions?.orders },
    { id: 'users' as const, label: 'Kelola User & Admin', icon: <Users className="w-4 h-4" />, visible: currentUser?.isOwner || currentUser?.adminPermissions?.users },
    { id: 'reviews' as const, label: 'Moderasi Ulasan', icon: <MessageSquare className="w-4 h-4" />, visible: currentUser?.isOwner || currentUser?.adminPermissions?.products },
    { id: 'vouchers' as const, label: 'Kelola Voucher', icon: <Tag className="w-4 h-4" />, visible: currentUser?.isOwner || currentUser?.adminPermissions?.vouchers },
    { id: 'banners' as const, label: 'Kelola Banner', icon: <Image className="w-4 h-4" />, visible: currentUser?.isOwner || currentUser?.adminPermissions?.banners },
    { id: 'settings' as const, label: 'Pengaturan Web', icon: <Settings className="w-4 h-4" />, visible: currentUser?.isOwner },
    { id: 'logs' as const, label: 'Admin Action Log', icon: <ShieldAlert className="w-4 h-4" />, visible: currentUser?.isOwner }
  ].filter(tab => tab.visible);

  const initialTab = allowedTabs.length > 0 ? allowedTabs[0].id : 'stats';
  const [adminTab, setAdminTab] = useState<'stats' | 'products' | 'orders' | 'users' | 'vouchers' | 'banners' | 'settings' | 'logs' | 'reviews'>(initialTab);

  React.useEffect(() => {
    if (allowedTabs.length > 0 && !allowedTabs.some(t => t.id === adminTab)) {
      setAdminTab(allowedTabs[0].id);
    }
  }, [currentUser, adminTab]);

  // Visual Categories Form Fields
  const [categoriesList, setCategoriesList] = useState(appSettings.customCategories || []);
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('🔥');
  
  // Category Editing States
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatLabel, setEditingCatLabel] = useState('');
  const [editingCatIcon, setEditingCatIcon] = useState('🔥');

  // Web Setting States (Interactive Logo & QRIS)
  const [sLogo, setSLogo] = useState(appSettings.logoUrl || '');
  const [sQris, setSQris] = useState(appSettings.paymentMethods?.qrisUrl || '');
  const [sPrankNotif, setSPrankNotif] = useState(appSettings.enablePrankNotifications !== false);

  useEffect(() => {
    setCategoriesList(appSettings.customCategories || []);
    setSLogo(appSettings.logoUrl || '');
    setSQris(appSettings.paymentMethods?.qrisUrl || '');
    setSPrankNotif(appSettings.enablePrankNotifications !== false);
  }, [appSettings]);

  // Form Fields for Add Admin & Permission Configuration
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [newAdminPerms, setNewAdminPerms] = useState({
    stats: true,
    products: true,
    orders: true,
    users: false,
    vouchers: true,
    banners: true
  });

  const handleToggleApproveReview = (productId: string, reviewId: string) => {
    const parentProd = products.find(p => p.id === productId);
    if (!parentProd) return;
    const nextReviews = (parentProd.reviews || []).map(r => 
      r.id === reviewId ? { ...r, isApproved: r.isApproved === false ? true : false } : r
    );
    // Recalculate rating based on approved reviews
    const approvedReviews = nextReviews.filter(r => r.isApproved !== false);
    const avgRating = approvedReviews.length > 0
      ? Number((approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length).toFixed(1))
      : 5;
    
    onUpdateProduct({
      ...parentProd,
      reviews: nextReviews,
      rating: avgRating
    });
    onAddToast('Status Ulasan Diubah', 'Berhasil memperbarui status penayangan ulasan.', 'success');
  };

  const handleDeleteReview = (productId: string, reviewId: string) => {
    const parentProd = products.find(p => p.id === productId);
    if (!parentProd) return;
    const nextReviews = (parentProd.reviews || []).filter(r => r.id !== reviewId);
    
    // Recalculate rating based on approved reviews
    const approvedReviews = nextReviews.filter(r => r.isApproved !== false);
    const avgRating = approvedReviews.length > 0
      ? Number((approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length).toFixed(1))
      : 5;
    
    onUpdateProduct({
      ...parentProd,
      reviews: nextReviews,
      rating: avgRating
    });
    onAddToast('Ulasan Dihapus', 'Ulasan pembeli berhasil dihapus secara permanen.', 'success');
  };

  const [editingUserPermissionsId, setEditingUserPermissionsId] = useState<string | null>(null);

  // Verification states for Hard Reset
  const [resetUsername, setResetUsername] = useState('');
  const [resetPassword, setResetPassword] = useState('');

  // Product form state
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields for Product
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<ProductCategory>('Aplikasi Premium');
  const [pPrice, setPPrice] = useState(0);
  const [pDiscPrice, setPDiscPrice] = useState('');
  const [pStock, setPStock] = useState<'Ready Stock' | 'Stok Habis' | 'Pre-Order'>('Ready Stock');
  const [pDesc, setPDesc] = useState('');
  const [pGuide, setPGuide] = useState('');
  const [pCredType, setPCredType] = useState<'account' | 'code' | 'link' | 'credentials'>('credentials');
  const [pCredVal, setPCredVal] = useState('');
  const [pCredLink, setPCredLink] = useState('');
  const [pCredInst, setPCredInst] = useState('');
  const [pImage, setPImage] = useState('linear-gradient(135deg, #007AFF 0%, #0040DD 100%)');

  // Voucher form state
  const [vCode, setVCode] = useState('');
  const [vType, setVType] = useState<'percentage' | 'fixed'>('percentage');
  const [vVal, setVVal] = useState(0);
  const [vMin, setVMin] = useState(0);
  const [vDesc, setVDesc] = useState('');

  // Banner form state
  const [bTitle, setBTitle] = useState('');
  const [bSubtitle, setBSubtitle] = useState('');
  const [bGrad, setBGrad] = useState('linear-gradient(135deg, #007AFF 0%, #0040DD 100%)');
  const [bCategory, setBCategory] = useState<ProductCategory>('Aplikasi Premium');

  // Sales and Analytics helpers
  const totalRevenue = orders
    .filter(o => o.status === 'Berhasil')
    .reduce((acc, o) => acc + o.totalAmount, 0);

  const bestSellingProducts = [...products]
    .sort((a, b) => b.buyCount - a.buyCount)
    .slice(0, 5);

  // Handle product save submit
  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName || pPrice <= 0 || !pDesc) {
      onAddToast('Produk Gagal Disimpan', 'Nama, harga, dan deskripsi wajib valid.', 'warn');
      return;
    }

    const valDisc = pDiscPrice ? Number(pDiscPrice) : undefined;

    const prodObj: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      name: pName,
      category: pCategory,
      price: Number(pPrice),
      discountPrice: valDisc,
      rating: editingProduct ? editingProduct.rating : 4.8,
      buyCount: editingProduct ? editingProduct.buyCount : 0,
      stockStatus: pStock,
      image: pImage,
      description: pDesc,
      usageGuide: pGuide,
      faqs: editingProduct ? editingProduct.faqs : [
        { question: 'Apakah akun resmi?', answer: 'Ya, semua produk kami berlisensi resmi atau shared legally sesuai aturan developer.' }
      ],
      reviews: editingProduct ? editingProduct.reviews : [],
      autoDeliveryValue: {
        type: pCredType,
        credentials: pCredVal,
        link: pCredLink,
        instructions: pCredInst || 'Gunakan sesuai instruksi rujukan atau tanyakan support.'
      }
    };

    if (editingProduct) {
      onUpdateProduct(prodObj);
      onAddToast('Produk Diupdate', `Berhasil menyimpan perubahan ${pName}`, 'success');
      setEditingProduct(null);
    } else {
      onAddProduct(prodObj);
      onAddToast('Produk Baru Ditambahkan', `Produk ${pName} aktif dipajang seketika!`, 'success');
      setIsAddingProduct(false);
    }

    // Reset fields
    resetProductForm();
  };

  const resetProductForm = () => {
    setPName('');
    setPPrice(0);
    setPDiscPrice('');
    setPDesc('');
    setPGuide('');
    setPCredVal('');
    setPCredLink('');
    setPCredInst('');
    setPImage('linear-gradient(135deg, #007AFF 0%, #0040DD 100%)');
  };

  const handleEditClick = (prod: Product) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategory(prod.category);
    setPPrice(prod.price);
    setPDiscPrice(prod.discountPrice ? String(prod.discountPrice) : '');
    setPStock(prod.stockStatus);
    setPDesc(prod.description);
    setPGuide(prod.usageGuide);
    setPCredType(prod.autoDeliveryValue.type);
    setPCredVal(prod.autoDeliveryValue.credentials ?? '');
    setPCredLink(prod.autoDeliveryValue.link ?? '');
    setPCredInst(prod.autoDeliveryValue.instructions ?? '');
    setPImage(prod.image || 'linear-gradient(135deg, #007AFF 0%, #0040DD 100%)');
  };

  // Voucher submit handler
  const handleVoucherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vCode || vVal <= 0 || !vDesc) {
      onAddToast('Voucher Gagal Ditambahkan', 'Lengkapi kode voucher, value, beserta teks rincian.', 'warn');
      return;
    }

    const voucherObj: Voucher = {
      code: vCode.toUpperCase().trim(),
      discountType: vType,
      discountValue: Number(vVal),
      minPurchase: vMin > 0 ? Number(vMin) : undefined,
      description: vDesc
    };

    onAddVoucher(voucherObj);
    onAddToast('Voucher Baru Tersedia', `Kupon ${vCode} kini bisa diklaim pelanggan.`, 'success');
    setVCode('');
    setVVal(0);
    setVMin(0);
    setVDesc('');
  };

  // Banner submit handler
  const handleBannerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle || !bSubtitle) {
      onAddToast('Banner Gagal Ditambahkan', 'Isi judul dan sub-judul promosi.', 'warn');
      return;
    }

    const bannerObj: BannerCarousel = {
      id: `banner-${Date.now()}`,
      title: bTitle,
      subtitle: bSubtitle,
      image: bGrad,
      actionText: 'Lihat Promo',
      category: bCategory
    };

    onAddBanner(bannerObj);
    onAddToast('Banner Diupdate', 'Slide banner promo baru berhasil ditambahkan.', 'success');
    setBTitle('');
    setBSubtitle('');
  };

  return (
    <div id="admin-panel-root" className="space-y-6 text-left">
      {/* Admin Title Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 bg-[#111827] text-white rounded-[28px] gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" /> Terminal Admin CreatorMart
          </h2>
          <p className="text-[10px] text-[#6B7280] font-medium">Panel admin eksklusif (Simulasi kontrol otentik CreatorMart V1.5)</p>
        </div>

        {/* Quick action info */}
        <span className="px-3.5 py-1.5 bg-white/10 rounded-full text-[10px] font-mono font-bold tracking-wider">
          SYSTEM: ONLINE & AUTOMATED
        </span>
      </div>

      {/* Access Simulator Widget */}
      <div className="p-5 bg-amber-50/45 border border-amber-200/50 rounded-[28px] space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-amber-700 uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4 text-amber-600 animate-pulse" />
          <span>Simulasi Peran Admin & Hak Akses (Owner Control)</span>
        </div>
        <p className="text-[10px] text-[#6B7280] leading-relaxed font-medium">
          Sebagai <strong>Owner & CEO ({users.find(u => u.isOwner)?.username})</strong>, Anda bebas menambah katalog, mengubah spek produk, dan mendaftarkan admin baru dengan hak akses spesifik di tab <strong className="text-[#007AFF]">"Kelola User & Admin"</strong>. Klik tombol admin staf di bawah ini untuk mensimulasikan pembatasan hak mereka:
        </p>
        
        <div className="flex flex-wrap gap-2 pt-1">
          {users.filter(u => u.isAdmin).map((usr) => (
            <button
              key={usr.id}
              onClick={() => {
                if (currentUser && currentUser.id !== usr.id) {
                  onAddToast(
                    'Aksi Ditolak 🚫',
                    'Sebagai Admin atau Owner, Anda tidak diizinkan menukar akun sembarangan demi kedaulatan hak akses dan audit log sistem.',
                    'warn'
                  );
                  return;
                }
                if (onChangeCurrentUser) {
                  onChangeCurrentUser(usr);
                  onAddToast(
                    'Perubahan Peran Simulasi',
                    `Sesi simulasi diaktifkan untuk: ${usr.username} (${usr.isOwner ? 'Owner / Akses Penuh' : 'Admin Khusus'})`,
                    'info'
                  );
                }
              }}
              className={`p-2 px-4 rounded-full text-[10px] font-bold border transition flex items-center gap-2 cursor-pointer ${
                currentUser?.id === usr.id
                  ? 'bg-amber-600 text-white border-transparent shadow-sm'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <img 
                src={usr.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} 
                alt="" 
                className="w-4 h-4 rounded-full object-cover border border-gray-250" 
              />
              <span>{usr.username}</span>
              <span className={`text-[8px] font-black px-1.5 py-0.5 rounded leading-none ${
                usr.isOwner ? 'bg-amber-200 text-amber-900' : 'bg-blue-100 text-blue-900'
              }`}>
                {usr.isOwner ? 'OWNER / CEO' : 'ADMIN STAF'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Segmented control bar */}
      <div className="p-1 bg-[#F8FAFC] rounded-full flex overflow-x-auto scrollbar-none gap-1">
        {allowedTabs.map((tab) => (
          <button
            key={tab.id}
            id={`btn-admin-tab-${tab.id}`}
            onClick={() => setAdminTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 transition duration-200 whitespace-nowrap cursor-pointer ${
              adminTab === tab.id 
                ? 'bg-white text-[#111827] shadow-sm' 
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Output Content Panels */}
      <div className="bg-white rounded-[32px] border border-[#E5E5EA] p-6 shadow-xs min-h-[400px]">
        
        {/* TAB 1: STATISTICS & CHARTS */}
        {adminTab === 'stats' && (
          <div id="admin-tab-stats" className="space-y-6">
            <div className="pb-3 border-b border-[#E5E5EA] text-left">
              <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Statistik Penjualan</h3>
              <p className="text-[10px] text-[#6B7280] font-medium">Laporan ringkasan total pembelian, transaksi, dan akumulasi omset.</p>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-[22px] border border-[#E5E5EA] bg-[#F8FAFC]/40 text-left">
                <Coins className="text-[#007AFF] w-5 h-5 mb-1" />
                <span className="text-[9px] text-[#6B7280] font-extrabold uppercase tracking-wider block">Total Pendapatan</span>
                <span className="text-lg font-black text-[#007AFF] mt-1 block">
                  Rp {totalRevenue.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="p-4 rounded-[22px] border border-[#E5E5EA] bg-[#F8FAFC]/40 text-left">
                <ShoppingBag className="text-[#007AFF] w-5 h-5 mb-1" />
                <span className="text-[9px] text-[#6B7280] font-extrabold uppercase tracking-wider block">Total Pesanan</span>
                <span className="text-lg font-black text-[#111827] mt-1 block">
                  {orders.length} Transaksi
                </span>
              </div>

              <div className="p-4 rounded-[22px] border border-[#E5E5EA] bg-[#F8FAFC]/40 text-left">
                <Users className="text-teal-500 w-5 h-5 mb-1" />
                <span className="text-[9px] text-[#6B7280] font-extrabold uppercase tracking-wider block">Total Pelanggan</span>
                <span className="text-lg font-black text-[#111827] mt-1 block">
                  {users.length} Akun
                </span>
              </div>

              <div className="p-4 rounded-[22px] border border-[#E5E5EA] bg-[#F8FAFC]/40 text-left">
                <Coins className="text-purple-500 w-5 h-5 mb-1" />
                <span className="text-[9px] text-[#6B7280] font-extrabold uppercase tracking-wider block">Rerata Transaksi</span>
                <span className="text-lg font-black text-[#007AFF] mt-1 block">
                  Rp {(orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Custom Interactive SVG charts indicating growth */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Sales graph vectors */}
              <div className="p-5 border border-[#E5E5EA] rounded-[22px] space-y-3 bg-white text-left">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#111827]">Grafik Omset Keuntungan (7 Hari)</span>
                  <span className="text-[#007AFF] font-extrabold">+18.5% Week</span>
                </div>
                
                {/* SVG Visual graph */}
                <div className="h-32 w-full pt-1">
                  <svg className="w-full h-full" viewBox="0 0 400 120" preserveAspectRatio="none">
                    {/* Grid Lines */}
                    <line x1="0" y1="20" x2="400" y2="20" stroke="#F2F2F7" strokeWidth="1" />
                    <line x1="0" y1="60" x2="400" y2="60" stroke="#F2F2F7" strokeWidth="1" />
                    <line x1="0" y1="100" x2="400" y2="100" stroke="#F2F2F7" strokeWidth="1" />
                    {/* Area fill */}
                    <path
                      d="M 0 100 L 50 85 L 100 95 L 150 70 L 200 45 L 250 60 L 300 25 L 350 40 L 400 15 L 400 120 L 0 120 Z"
                      fill="url(#areaGrad)"
                      opacity="0.1"
                    />
                    {/* Graph line path */}
                    <path
                      d="M 0 100 L 50 85 L 100 95 L 150 70 L 200 45 L 250 60 L 300 25 L 350 40 L 400 15"
                      fill="none"
                      stroke="#007AFF"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    {/* Interactive nodes */}
                    <circle cx="300" cy="25" r="5" fill="#007AFF" className="animate-ping" />
                    <circle cx="300" cy="25" r="4.5" fill="#007AFF" />
                    
                    {/* Gradient defs */}
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#007AFF" />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="flex justify-between text-[9px] text-[#6B7280] font-mono pt-1">
                    <span>Sen</span>
                    <span>Sel</span>
                    <span>Rab</span>
                    <span>Kam</span>
                    <span>Jum</span>
                    <span>Sab</span>
                    <span>Ming</span>
                  </div>
                </div>
              </div>

              {/* Users signup graph */}
              <div className="p-5 border border-[#E5E5EA] rounded-[22px] space-y-3 bg-white text-left">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-[#111827]">Siklus Pendaftaran User Baru (Simulasi)</span>
                  <span className="text-[#007AFF] font-semibold">Total: {users.length} Akun</span>
                </div>
                
                {/* SVG Visual graph */}
                <div className="h-32 w-full pt-1">
                  <svg className="w-full h-full" viewBox="0 0 400 120" preserveAspectRatio="none">
                    {/* Grid Lines */}
                    <line x1="0" y1="20" x2="400" y2="20" stroke="#F2F2F7" strokeWidth="1" />
                    <line x1="0" y1="60" x2="400" y2="60" stroke="#F2F2F7" strokeWidth="1" />
                    <line x1="0" y1="100" x2="400" y2="100" stroke="#F2F2F7" strokeWidth="1" />
                    {/* Graph path bars representation */}
                    <g fill="#A2A2A7" opacity="0.4">
                      <rect x="25" y="80" width="16" height="40" rx="4" />
                      <rect x="75" y="65" width="16" height="55" rx="4" />
                      <rect x="125" y="75" width="16" height="45" rx="4" />
                      <rect x="175" y="45" width="16" height="75" rx="4" />
                      <rect x="225" y="30" width="16" height="90" rx="4" />
                      <rect x="275" y="15" width="16" height="105" rx="4" fill="#007AFF" opacity="1" />
                      <rect x="325" y="25" width="16" height="95" rx="4" />
                      <rect x="375" y="10" width="16" height="110" rx="4" />
                    </g>
                  </svg>
                  <div className="flex justify-between text-[9px] text-[#6B7280] font-mono pt-1">
                    <span>Okt '25</span>
                    <span>Nov '25</span>
                    <span>Des '25</span>
                    <span>Jan '26</span>
                    <span>Feb '26</span>
                    <span>Mar '26</span>
                    <span>Apr '26</span>
                    <span>Mei '26</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Best selling leaderboard */}
            <div className="p-5 border border-[#E5E5EA] rounded-[22px] text-left space-y-3 bg-white">
              <h4 className="font-bold text-xs text-[#111827] uppercase tracking-wider">5 Produk Digital Terlaris Bulan Ini</h4>
              <div className="space-y-2">
                {bestSellingProducts.map((prod, idx) => (
                  <div key={prod.id} className="flex justify-between items-center text-xs py-1 border-b border-[#F2F2F7] last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center text-[10px] font-bold rounded-full">
                        #{idx + 1}
                      </span>
                      <span className="text-[#111827] font-bold line-clamp-1 max-w-[250px]">{prod.name}</span>
                    </div>
                    <span className="text-[#6B7280] font-semibold">({prod.buyCount} Kali dipesan)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MANAGE PRODUCTS */}
        {adminTab === 'products' && (
          <div id="admin-tab-products" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5E5EA]">
              <div className="text-left">
                <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Katalog Produk</h3>
                <p className="text-[10px] text-[#6B7280] font-medium">Buat produk digital baru, tentukan harga promosi, dan atur serial delivery.</p>
              </div>
              {!isAddingProduct && !editingProduct && (
                <button
                  id="btn-admin-add-product-toggle"
                  onClick={() => setIsAddingProduct(true)}
                  className="px-4 py-2 bg-[#007AFF] hover:bg-[#007AFF] text-white font-bold text-xs rounded-full transition flex items-center gap-1.5 self-start cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Tambah Produk
                </button>
              )}
            </div>

            {/* Product form - adding or editing */}
            {(isAddingProduct || editingProduct) && (
              <form onSubmit={handleProductSubmit} className="p-5 border border-[#E5E5EA] bg-[#F8FAFC]/30 rounded-[24px] space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5E5EA] pb-3 text-left">
                  <h4 className="font-extrabold text-xs text-[#111827] uppercase">
                    {editingProduct ? 'Ubah Spek Produk' : 'Buat Item Produk Baru'}
                  </h4>
                  <button
                    type="button"
                    onClick={() => { setIsAddingProduct(false); setEditingProduct(null); resetProductForm(); }}
                    className="p-1 text-[#6B7280] hover:text-[#111827] rounded-full hover:bg-[#F8FAFC] transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name field */}
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Nama Produk</label>
                    <input
                      id="input-ap-name"
                      type="text"
                      required
                      placeholder="e.g. ChatGPT Plus Resmi (Shared Account)"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>

                  {/* Category select */}
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Kategori</label>
                    <select
                      id="select-ap-category"
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value as any)}
                      className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    >
                      <option value="Aplikasi Premium">Aplikasi Premium</option>
                      <option value="AI Premium">AI Premium</option>
                      <option value="Akun Game">Akun Game</option>
                      <option value="Top Up Game">Top Up Game</option>
                      <option value="Streaming Premium">Streaming Premium</option>
                      <option value="VPN Premium">VPN Premium</option>
                      <option value="Produk Digital Lainnya">Produk Digital Lainnya</option>
                    </select>
                  </div>

                  {/* Principal Price */}
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Harga Dasar (Rp)</label>
                    <input
                      id="input-ap-price"
                      type="number"
                      required
                      value={pPrice}
                      onChange={(e) => setPPrice(Number(e.target.value))}
                      className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>

                  {/* Promo Price */}
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Harga Coret / Diskon (Rp) - Opsional</label>
                    <input
                      id="input-ap-disc"
                      type="number"
                      placeholder="Kosongkan jika tidak mencoret harga"
                      value={pDiscPrice}
                      onChange={(e) => setPDiscPrice(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>

                  {/* Stock status */}
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Status Stok</label>
                    <select
                      id="select-ap-stock"
                      value={pStock}
                      onChange={(e) => setPStock(e.target.value as any)}
                      className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    >
                      <option value="Ready Stock">Ready Stock</option>
                      <option value="Stok Habis">Stok Habis</option>
                      <option value="Pre-Order">Pre-Order</option>
                    </select>
                  </div>
                </div>

                {/* Product Background Image or Color Uploader */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Foto / Background Item Produk</label>
                  
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 p-3.5 bg-[#F8FAFC]/50 border border-[#E5E5EA] rounded-[24px]">
                    {/* Visual preview */}
                    <div 
                      className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-white text-[8px] p-1.5 shrink-0 bg-gray-100 border border-gray-300 border-dashed relative overflow-hidden"
                      style={
                        pImage.startsWith('linear-gradient') || pImage.startsWith('radial-gradient') || pImage.startsWith('gradient')
                          ? { background: pImage }
                          : { backgroundImage: `url(${pImage})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
                      }
                    >
                      <span className="text-white drop-shadow-sm text-center tracking-wider bg-black/10 px-1 py-0.5 rounded">PREVIEW</span>
                    </div>
                    
                    <div className="flex-1 space-y-2 py-0.5">
                      {/* Choice 1: Upload Image File */}
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          id="input-product-file"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 2 * 1024 * 1024) {
                                onAddToast('File Terlalu Besar', 'Maksimal ukuran foto adalah 2MB.', 'warn');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setPImage(reader.result);
                                  onAddToast('Gambar Produk Dimuat', 'Foto produk telah tersinkronisasi.', 'success');
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="hidden"
                        />
                        <label
                          htmlFor="input-product-file"
                          className="px-4 py-1.5 bg-white hover:bg-[#F8FAFC] text-[#111827] border border-[#C7C7CC] rounded-full text-xs font-bold shadow-2xs transition cursor-pointer inline-block text-center"
                        >
                          Pilih dari File Perangkat 📁 (Maks 2MB)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Desc & guide fields */}
                <div className="space-y-1 text-left">
                  <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Deskripsi Singkat</label>
                  <textarea
                    id="input-ap-desc"
                    required
                    rows={2}
                    placeholder="Tuliskan spesifikasi, keuntungan, dan penawaran..."
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-[#E5E5EA] rounded-[18px] text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Panduan Penggunaan (Rincian nota pembeli)</label>
                  <textarea
                    id="input-ap-guide"
                    rows={2}
                    placeholder="Langkah 1: Login ke situs... Langkah 2: Ganti sandi..."
                    value={pGuide}
                    onChange={(e) => setPGuide(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-[#E5E5EA] rounded-[18px] text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                </div>

                {/* Auto delivery variables */}
                <div className="p-4 bg-[#007AFF]/5 border border-[#E5E5EA] rounded-[22px] space-y-3 text-left">
                  <span className="text-[10px] font-black text-[#007AFF] uppercase tracking-wider block">
                    Aturan Auto-Delivery (Pengiriman Otomatis Instan Pasca Bayar)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[9px] text-[#6B7280] font-semibold block mb-0.5">Jenis Output Kredensial</label>
                      <select
                        id="select-ap-cred-type"
                        value={pCredType}
                        onChange={(e) => setPCredType(e.target.value as any)}
                        className="w-full p-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none text-[#111827]"
                      >
                        <option value="credentials">Akun / Pass (email | pass)</option>
                        <option value="code">Lisensi Serial Key</option>
                        <option value="link">Tautan Klaim / Undangan</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[9px] text-[#6B7280] font-semibold block mb-0.5">Nilai Kredensial Akun / Lisensi Key</label>
                      <input
                        id="input-ap-cred-val"
                        type="text"
                        placeholder="e.g. netvip@gmail.com | pass: net1234 atau SH-928A-P918-LSQ9"
                        value={pCredVal}
                        onChange={(e) => setPCredVal(e.target.value)}
                        className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] text-[#6B7280] font-semibold block mb-0.5">Link Download / Link Gabung VIP (Jika ada)</label>
                      <input
                        id="input-ap-cred-link"
                        type="text"
                        placeholder="https://canva.com/brand/join?invite=xyz..."
                        value={pCredLink}
                        onChange={(e) => setPCredLink(e.target.value)}
                        className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                      />
                    </div>

                    <div>
                      <label className="text-[9px] text-[#6B7280] font-semibold block mb-0.5">Instruksi Tambahan Ringkas</label>
                      <input
                        id="input-ap-cred-inst"
                        type="text"
                        placeholder="e.g. Garansi aktif 30 hari penuh, pergunakan bijak."
                        value={pCredInst}
                        onChange={(e) => setPCredInst(e.target.value)}
                        className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                      />
                    </div>
                  </div>
                </div>

                {/* Form submit footer */}
                <div className="flex gap-2 text-left">
                  <button
                    id="btn-submit-ap"
                    type="submit"
                    className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-full transition shadow-xs cursor-pointer"
                  >
                    {editingProduct ? 'Simpan Hasil Edit' : 'Simpan & Publikasikan'}
                  </button>
                  <button
                    id="btn-cancel-ap"
                    type="button"
                    onClick={() => { setIsAddingProduct(false); setEditingProduct(null); resetProductForm(); }}
                    className="px-5 py-2.5 bg-gray-200 text-[#111827] hover:bg-gray-300 font-bold text-xs rounded-full transition cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

            {/* List products for deletion/edit */}
            <div className="space-y-3">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="p-4 border border-[#E5E5EA] rounded-[22px] flex items-center justify-between gap-3 bg-white hover:bg-[#F8FAFC]/30 hover:shadow-xs transition duration-200"
                >
                  <div className="flex items-center gap-3 text-left">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white text-[8px] p-0.5 shrink-0"
                      style={{ background: prod.image }}
                    >
                      {prod.category.substring(0, 8)}
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-[#111827] line-clamp-1">{prod.name}</h5>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-[#6B7280] font-semibold mt-0.5">
                        <span>{prod.category}</span>
                        <span>•</span>
                        <span className="text-[#007AFF] font-black">Rp {(prod.discountPrice ?? prod.price).toLocaleString('id-ID')}</span>
                        <span>•</span>
                        <span>Stok: {prod.stockStatus}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      id={`btn-edit-prod-${prod.id}`}
                      onClick={() => handleEditClick(prod)}
                      className="p-2 text-[#6B7280] hover:text-[#007AFF] hover:bg-[#007AFF]/10 rounded-full transition cursor-pointer"
                      title="Edit Produk"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={`btn-delete-prod-${prod.id}`}
                      onClick={() => { 
                        onDeleteProduct(prod.id); 
                        onAddToast('Produk Dihapus', `${prod.name} berhasil dihapus dari sistem.`, 'success'); 
                      }}
                      className="p-2 text-[#6B7280] hover:text-red-500 hover:bg-red-50 rounded-full transition cursor-pointer"
                      title="Hapus Produk"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: MANAGE ORDERS */}
        {adminTab === 'orders' && (
          <div id="admin-tab-orders" className="space-y-4">
            <div className="pb-3 border-b border-[#E5E5EA] text-left">
              <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Dashboard Log Transaksi & Dispatch</h3>
              <p className="text-[10px] text-[#6B7280] font-medium">Lacak status validasi, periksa verifikasi invoice, dan approval pengiriman.</p>
            </div>
            
            {orders.length === 0 ? (
              <p className="text-xs text-[#6B7280] text-center py-6 font-semibold">Belum ada transaksi pembelian masuk.</p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} className="p-4 border border-[#E5E5EA] rounded-[22px] space-y-3 text-left bg-white">
                  <div className="flex justify-between items-start gap-2 border-b border-[#F2F2F7] pb-2">
                    <div>
                      <span className="text-[10px] font-bold font-mono text-[#111827]">{ord.id}</span>
                      <p className="text-[10px] text-[#6B7280] font-semibold">{ord.createdAt} • Pelanggan: {ord.userEmail}</p>
                    </div>

                    <span className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full ${
                      ord.status === 'Berhasil' 
                        ? 'bg-[#34C759]/10 text-[#34C759]' 
                        : ord.status === 'Diproses'
                        ? 'bg-[#007AFF]/10 text-[#007AFF]'
                        : ord.status === 'Dibatalkan'
                        ? 'bg-[#FF3B30]/10 text-[#FF3B30]'
                        : 'bg-[#FF9500]/10 text-[#FF9500] animate-pulse'
                    }`}>
                      {ord.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#111827]">
                    {ord.items.map((i, idx) => (
                      <div key={idx} className="flex justify-between font-bold">
                        <span className="text-[#111827]">{i.productName} ({i.quantity}x)</span>
                        <span className="text-[#6B7280]">Rp {(i.price * i.quantity).toLocaleString('id-ID')}</span>
                      </div>
                    ))}
                    
                    <div className="flex justify-between text-xs font-black text-[#111827] pt-2 border-t border-[#F2F2F7]">
                      <span>Total Transaksi ({ord.paymentMethod})</span>
                      <span className="text-[#007AFF]">Rp {ord.totalAmount.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  {/* Admin State Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC]/50 p-2.5 rounded-[16px] mt-1.5">
                    <span className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider">
                      Simulasi Validasi Pembayaran Merchant:
                    </span>

                    <div className="flex gap-2">
                      {ord.status === 'Menunggu Pembayaran' && (
                        <button
                          id={`btn-approve-order-${ord.id}`}
                          onClick={() => {
                            onUpdateOrderStatus(ord.id, 'Berhasil');
                            onAddToast('Pembayaran Diterima!', `Pesanan ${ord.id} telah diproses & diserahkan ke Auto Delivery System.`, 'success');
                          }}
                          className="px-3.5 py-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-[10px] rounded-full transition cursor-pointer"
                        >
                          Kirim & Approve
                        </button>
                      )}

                      {ord.status === 'Diproses' && (
                        <button
                          id={`btn-complete-order-${ord.id}`}
                          onClick={() => {
                            onUpdateOrderStatus(ord.id, 'Berhasil');
                            onAddToast('Pesanan Selesai!', `Kredensial atau lisensi dikirim otomatis.`, 'success');
                          }}
                          className="px-3.5 py-1.5 bg-[#007AFF] text-white font-bold text-[10px] rounded-full cursor-pointer"
                        >
                          Sukseskan Delivery
                        </button>
                      )}

                      {ord.status !== 'Berhasil' && ord.status !== 'Dibatalkan' && (
                        <button
                          id={`btn-cancel-order-${ord.id}`}
                          onClick={() => {
                            onUpdateOrderStatus(ord.id, 'Dibatalkan');
                            onAddToast('Transaksi Dibatalkan', `Pesanan ${ord.id} diubah ke status Batal.`, 'info');
                          }}
                          className="px-3.5 py-1.5 bg-[#FF3B30]/10 text-[#FF3B30] font-bold text-[10px] rounded-full hover:bg-red-100 transition cursor-pointer"
                        >
                          Batalkan / Tolak
                        </button>
                      )}

                      {ord.status === 'Berhasil' && (
                        <span className="text-[10px] text-green-600 font-bold flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-green-600" /> Terkirim lewat Auto Delivery
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: MANAGE USERS */}
        {adminTab === 'users' && (
          <div id="admin-tab-users" className="space-y-6">
            <div className="pb-3 border-b border-[#E5E5EA] text-left">
              <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Kelola User, Admin & Hak Akses</h3>
              <p className="text-[10px] text-[#6B7280] font-medium">
                {currentUser?.isOwner 
                  ? "Sebagai Owner/CEO, Anda dapat menambah admin, memodifikasi peran, dan menyesuaikan izin akses modul secara instan."
                  : "Daftar pengguna terdaftar pada platform CreatorMart."}
              </p>
            </div>

            {/* SECTION 1: REGISTER NEW ADMIN (OWNER ONLY) */}
            {currentUser?.isOwner && (
              <div className="p-5 border border-[#E5E5EA] bg-blue-50/10 rounded-[28px] space-y-4 text-left">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 bg-[#007AFF] rounded-full" />
                  <span className="text-xs font-extrabold text-[#111827] uppercase tracking-wider">Registrasi Admin Baru & Otorisasi Akses</span>
                </div>
                <p className="text-[10px] text-[#6B7280] leading-relaxed">
                  Masukkan identitas admin baru lalu centang modul-modul yang boleh diakses sekaligus di bawah ini.
                </p>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!newAdminName || !newAdminPass) {
                    onAddToast('Gagal Mendaftarkan Admin', 'Nama dan Password wajib diisi.', 'warn');
                    return;
                  }
                  
                  // Check existing username to prevent duplicates
                  if (users.some(u => u.username.toLowerCase() === newAdminName.toLowerCase())) {
                    onAddToast('Username Sudah Terdaftar', 'Silakan gunakan username lain.', 'warn');
                    return;
                  }

                  const newUserObj: UserType = {
                    id: `usr-${Date.now()}`,
                    username: newAdminName.trim(),
                    password: newAdminPass,
                    avatarUrl: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 100000)}?w=110&auto=format&fit=crop&q=80`,
                    isSuspended: false,
                    isAdmin: true,
                    isOwner: false,
                    adminPermissions: { ...newAdminPerms }
                  };

                  onAddUser(newUserObj);
                  onAddToast('Admin Baru Berhasil Ditambahkan', `${newAdminName} didaftarkan dengan hak akses khusus.`, 'success');
                  
                  // Reset form fields
                  setNewAdminName('');
                  setNewAdminPass('');
                  setNewAdminPerms({
                    stats: true,
                    products: true,
                    orders: true,
                    users: false,
                    vouchers: true,
                    banners: true
                  });
                }} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Username Baru</label>
                      <input
                        type="text"
                        required
                        placeholder="Username Admin"
                        value={newAdminName}
                        onChange={(e) => setNewAdminName(e.target.value)}
                        className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider block">Password Akses</label>
                      <input
                        type="password"
                        required
                        placeholder="Min 6 karakter"
                        value={newAdminPass}
                        onChange={(e) => setNewAdminPass(e.target.value)}
                        className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                      />
                    </div>
                  </div>

                  {/* Checklist permission modules */}
                  <div className="bg-[#F8FAFC]/50 p-4 rounded-2xl border border-[#E5E5EA]/70">
                    <span className="text-[10px] text-[#111827] font-bold block mb-3 uppercase tracking-wider">Centang Otorisasi Akses Modul:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                      {[
                        { id: 'stats', label: 'Statistik Toko' },
                        { id: 'products', label: 'Kelola Produk' },
                        { id: 'orders', label: 'Kelola Pesanan' },
                        { id: 'users', label: 'Kelola User & Admin' },
                        { id: 'vouchers', label: 'Kelola Voucher' },
                        { id: 'banners', label: 'Kelola Banner' }
                      ].map((perm) => (
                        <label key={perm.id} className="flex items-center gap-2 p-2 bg-white rounded-xl border border-[#E5E5EA] hover:border-[#007AFF] cursor-pointer transition select-none">
                          <input
                            type="checkbox"
                            checked={(newAdminPerms as any)[perm.id]}
                            onChange={(e) => {
                              setNewAdminPerms({
                                ...newAdminPerms,
                                [perm.id]: e.target.checked
                              });
                            }}
                            className="w-4 h-4 text-[#007AFF] focus:ring-[#007AFF] border-[#E5E5EA] rounded"
                          />
                          <span className="text-[10px] font-bold text-[#111827] leading-none">{perm.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="text-right">
                    <button
                      type="submit"
                      className="px-6 py-2 bg-[#007AFF] text-white font-bold text-xs rounded-full hover:bg-[#0070E3] transition active:scale-95 cursor-pointer shadow-sm shadow-blue-500/20"
                    >
                      Daftarkan Admin Baru (Set Hak)
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* SECTION 2: DIRECTORY OF REGISTERED USERS */}
            <div className="space-y-3">
              <span className="text-[10px] text-[#6B7280] font-bold tracking-wider uppercase block text-left">Daftar Akun & Direktori Staf</span>
              
              {users.map((usr) => {
                const isUserEditing = editingUserPermissionsId === usr.id;
                
                return (
                  <div
                    key={usr.id}
                    className="p-5 border border-[#E5E5EA] rounded-[24px] bg-white hover:shadow-xs transition space-y-4"
                  >
                    {/* User info row */}
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div className="flex items-center gap-3 text-left">
                        <img 
                          src={usr.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} 
                          alt={usr.username} 
                          className="w-10 h-10 rounded-full object-cover border border-[#E5E5EA]" 
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <h5 className="font-bold text-xs text-[#111827] flex items-center flex-wrap gap-1.5">
                            {usr.username} 
                            {usr.isOwner && (
                              <span className="text-[8px] bg-[#FF9500] text-white rounded-full px-2 py-0.5 font-bold uppercase tracking-wider">
                                Owner / CEO
                              </span>
                            )}
                            {usr.isAdmin && !usr.isOwner && (
                              <span className="text-[8px] bg-[#007AFF] text-white rounded-full px-2 py-0.5 font-bold uppercase tracking-wider">
                                Admin Staf
                              </span>
                            )}
                            {!usr.isAdmin && (
                              <span className="text-[8px] bg-[#8E8E93] text-white rounded-full px-2 py-0.5 font-bold uppercase tracking-wider">
                                Pelanggan
                              </span>
                            )}
                          </h5>
                          <span className="text-[10px] text-[#6B7280] font-semibold block">{usr.email}</span>
                        </div>
                      </div>

                      {/* Display Admin's granted permission pills directly on their card */}
                      {usr.isAdmin && (
                        <div className="flex flex-wrap gap-1 max-w-sm">
                          {usr.isOwner ? (
                            <span className="text-[8px] text-orange-600 bg-orange-50 px-2 py-1 rounded-full font-bold uppercase">Akses Tak Terbatas</span>
                          ) : (
                            <>
                              {usr.adminPermissions?.stats && <span className="text-[8px] text-[#007AFF] bg-blue-50 px-1.5 py-0.5 rounded font-bold">Stats</span>}
                              {usr.adminPermissions?.products && <span className="text-[8px] text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-bold">Produk</span>}
                              {usr.adminPermissions?.orders && <span className="text-[8px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded font-bold">Pesanan</span>}
                              {usr.adminPermissions?.users && <span className="text-[8px] text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded font-bold">Users</span>}
                              {usr.adminPermissions?.vouchers && <span className="text-[8px] text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded font-bold">Kupon</span>}
                              {usr.adminPermissions?.banners && <span className="text-[8px] text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded font-bold">Banner</span>}
                              {!Object.values(usr.adminPermissions || {}).some(v => v) && (
                                <span className="text-[8px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded font-bold">Tanpa Akses</span>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <span className={`px-2.5 py-1 text-[9px] font-black rounded-full ${
                          usr.isSuspended ? 'bg-[#FF3B30]/10 text-[#FF3B30]' : 'bg-[#34C759]/10 text-[#34C759]'
                        }`}>
                          {usr.isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                        </span>

                        {currentUser?.isOwner && currentUser.id !== usr.id && (
                          <>
                            {/* Toggle Permission inline editor - only for non-owners */}
                            {!usr.isOwner && (
                              <button
                                onClick={() => {
                                  setEditingUserPermissionsId(isUserEditing ? null : usr.id);
                                }}
                                className={`px-3 py-1.5 font-bold text-[10px] rounded-full border transition cursor-pointer flex items-center gap-1 ${
                                  isUserEditing 
                                    ? 'bg-[#111827] text-white border-transparent' 
                                    : 'bg-white text-gray-700 border-gray-250 hover:bg-gray-50'
                                }`}
                              >
                                <Settings className="w-3.5 h-3.5" />
                                {isUserEditing ? 'Tutup Panel' : 'Edit Akses'}
                              </button>
                            )}

                            {!usr.isOwner && (
                              <button
                                id={`btn-suspend-user-${usr.id}`}
                                onClick={() => {
                                  onToggleUserSuspend(usr.id);
                                  onAddToast(
                                    usr.isSuspended ? 'Aktivasi Berhasil' : 'Akun Ditangguhkan',
                                    `Status keanggotaan ${usr.username} berhasil dirubah.`,
                                    'info'
                                  );
                                }}
                                className={`px-3.5 py-1.5 font-bold text-[10px] rounded-full border transition cursor-pointer ${
                                  usr.isSuspended 
                                    ? 'bg-[#34C759]/10 text-[#34C759] border-[#34C759]/20 hover:bg-[#34C759]/20' 
                                    : 'bg-[#FF3B30]/10 text-[#FF3B30] border-[#FF3B30]/20 hover:bg-[#FF3B30]/20'
                                }`}
                              >
                                {usr.isSuspended ? 'Lepas Suspend' : 'Suspend'}
                              </button>
                            )}

                            {onDeleteAccount && (!usr.isOwner || users.filter(u => u.isOwner).length >= 2) && (
                              <button
                                id={`btn-delete-user-admin-${usr.id}`}
                                onClick={() => {
                                  if (confirm(`Apakah Anda yakin ingin menghapus akun "${usr.username}" secara permanen? Seluruh data & riwayat milik user ini akan dieliminasi dari sistem.`)) {
                                    onDeleteAccount(usr.id);
                                  }
                                }}
                                className="px-3.5 py-1.5 font-bold text-[10px] rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 transition cursor-pointer"
                              >
                                Hapus
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Expandable permission customizer form */}
                    {isUserEditing && (
                      <div className="bg-[#F8FAFC]/50 p-4 rounded-[18px] border border-[#E5E5EA] space-y-3 mt-2 text-left">
                        <span className="text-[10px] font-bold text-[#111827] uppercase tracking-wider block">
                          Ubah Status Peran & Akses Modul: <span className="text-[#007AFF]">@{usr.username}</span>
                        </span>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Role togglers */}
                          <div className="space-y-2">
                            <label className="text-[9px] text-[#6B7280] font-bold uppercase tracking-wider block">Tingkatan Peran</label>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateUserPermissions(usr.id, { isAdmin: false, isOwner: false });
                                  onAddToast('Peran Dirubah', `@${usr.username} dicabut dari admin (Pelanggan biasa).`, 'info');
                                }}
                                className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold border transition ${
                                  !usr.isAdmin && !usr.isOwner ? 'bg-[#8E8E93] text-white border-transparent' : 'bg-white text-[#111827] border-[#E5E5EA]'
                                }`}
                              >
                                Pelanggan Biasa
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateUserPermissions(usr.id, { 
                                    isAdmin: true, 
                                    isOwner: false,
                                    adminPermissions: {
                                      stats: true,
                                      products: true,
                                      orders: true,
                                      users: false,
                                      vouchers: true,
                                      banners: true
                                    }
                                  });
                                  onAddToast('Peran Staf Diaktifkan', `@${usr.username} dipromosikan ke Admin Staf.`, 'success');
                                }}
                                className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold border transition ${
                                  usr.isAdmin && !usr.isOwner ? 'bg-[#007AFF] text-white border-transparent' : 'bg-white text-[#111827] border-[#E5E5EA]'
                                }`}
                              >
                                Jadikan Admin
                              </button>
                            </div>
                          </div>

                          {/* Individual permissions checkbox toggles */}
                          {usr.isAdmin && (
                            <div className="space-y-2">
                              <label className="text-[9px] text-[#6B7280] font-bold uppercase tracking-wider block">Otorisasi Modul Spesifik</label>
                              <div className="grid grid-cols-2 gap-2">
                                {[
                                  { id: 'stats', label: 'Statistik Toko' },
                                  { id: 'products', label: 'Kelola Produk' },
                                  { id: 'orders', label: 'Kelola Pesanan' },
                                  { id: 'users', label: 'User & Admin' },
                                  { id: 'vouchers', label: 'Kelola Voucher' },
                                  { id: 'banners', label: 'Kelola Banner' }
                                ].map((perm) => (
                                  <label key={perm.id} className="flex items-center gap-1.5 p-1 px-2 bg-white rounded-lg border border-[#E5E5EA] text-[10px] font-bold select-none cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={usr.adminPermissions?.[perm.id as keyof typeof usr.adminPermissions] ?? false}
                                      onChange={(e) => {
                                        const currentPerms = usr.adminPermissions || {
                                          stats: true,
                                          products: true,
                                          orders: true,
                                          users: false,
                                          vouchers: true,
                                          banners: true
                                        };
                                        onUpdateUserPermissions(usr.id, {
                                          adminPermissions: {
                                            ...currentPerms,
                                            [perm.id]: e.target.checked
                                          }
                                        });
                                      }}
                                      className="w-3.5 h-3.5 text-[#007AFF]"
                                    />
                                    <span>{perm.label}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: MANAGE VOUCHERS */}
        {adminTab === 'vouchers' && (
          <div id="admin-tab-vouchers" className="space-y-6">
            <div className="pb-3 border-b border-[#E5E5EA] text-left">
              <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Pengaturan Kupon & Voucher Diskon</h3>
              <p className="text-[10px] text-[#6B7280] font-medium">Buat kode promo baru, set batas minimum transaksi pembelian, dan kelola yang aktif.</p>
            </div>

            {/* Add Voucher form */}
            <form onSubmit={handleVoucherSubmit} className="p-5 border border-[#E5E5EA] bg-[#F8FAFC]/30 rounded-[24px] space-y-4">
              <span className="text-[10px] text-[#111827] font-extrabold uppercase tracking-wider block text-left">Registrasi Voucher Baru</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1 text-left">
                  <label className="text-[9px] text-[#6B7280] block font-bold mb-0.5">KODE (No Spasi)</label>
                  <input
                    id="input-av-code"
                    type="text"
                    required
                    placeholder="e.g. FLASH30"
                    value={vCode}
                    onChange={(e) => setVCode(e.target.value)}
                    className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] uppercase text-[#111827]"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[9px] text-[#6B7280] block font-bold mb-0.5">Jenis Potongan</label>
                  <select
                    id="select-av-type"
                    value={vType}
                    onChange={(e) => setVType(e.target.value as any)}
                    className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none text-[#111827]"
                  >
                    <option value="percentage">Persentase (%)</option>
                    <option value="fixed">Nominal Tetap (Rp)</option>
                  </select>
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[9px] text-[#6B7280] block font-bold mb-0.5">Nilai Diskon</label>
                  <input
                    id="input-av-val"
                    type="number"
                    required
                    placeholder="e.g. 15 atau 25000"
                    value={vVal}
                    onChange={(e) => setVVal(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[9px] text-[#6B7280] block font-bold mb-0.5">Min Belanja (Rp)</label>
                  <input
                    id="input-av-min"
                    type="number"
                    value={vMin}
                    onChange={(e) => setVMin(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[9px] text-[#6B7280] block font-bold mb-1 col-span-full">Keterangan / Deskripsi</label>
                <input
                  id="input-av-desc"
                  type="text"
                  required
                  placeholder="e.g. Potongan diskon 15% untuk software AI pro."
                  value={vDesc}
                  onChange={(e) => setVDesc(e.target.value)}
                  className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                />
              </div>

              <div className="text-left">
                <button
                  id="btn-submit-av"
                  type="submit"
                  className="px-5 py-2.5 bg-[#007AFF] font-bold text-xs text-white rounded-full hover:bg-[#007AFF] transition cursor-pointer"
                >
                  Tambahkan Voucher
                </button>
              </div>
            </form>

            {/* List current vouchers */}
            <div className="space-y-3">
              {vouchers.map((v) => (
                <div
                  key={v.code}
                  className="p-4 bg-white rounded-[22px] border border-[#E5E5EA] flex items-center justify-between gap-4"
                >
                  <div className="text-left space-y-1">
                    <span className="px-3 py-1 bg-[#007AFF]/10 text-[#007AFF] font-black text-[10px] rounded-full tracking-wider font-mono">
                      {v.code}
                    </span>
                    <p className="text-[11px] text-[#111827] font-bold pt-1">
                      {v.description}
                    </p>
                    {v.minPurchase && (
                      <span className="text-[9px] text-[#6B7280] font-semibold block">Min. Belanja: Rp {v.minPurchase.toLocaleString('id-ID')}</span>
                    )}
                  </div>

                  <button
                    id={`btn-delete-voucher-${v.code}`}
                    onClick={() => {
                      onDeleteVoucher(v.code);
                      onAddToast('Voucher Dihapus', `Kode kupon ${v.code} dinonaktifkan.`, 'success');
                    }}
                    className="p-2 px-4 bg-[#FF3B30]/10 text-[#FF3B30] hover:bg-[#FF3B30]/20 rounded-full text-xs font-bold transition cursor-pointer"
                    title="Hapus voucher"
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: MANAGE BANNERS */}
        {adminTab === 'banners' && (
          <div id="admin-tab-banners" className="space-y-6">
            <div className="pb-3 border-b border-[#E5E5EA] text-left">
              <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Dashboard Banner Carousel Utama</h3>
              <p className="text-[10px] text-[#6B7280] font-medium">Ubah cover iklan slideshow promosi berukuran besar yang muncul di etalase beranda marketplace.</p>
            </div>

            {/* Banner creation form */}
            <form onSubmit={handleBannerSubmit} className="p-5 border border-[#E5E5EA] bg-[#F8FAFC]/30 rounded-[24px] space-y-4">
              <span className="text-[10px] text-[#111827] font-extrabold uppercase tracking-wider block text-left">Tambah Cover Adv Banner Baru</span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="text-[9px] text-[#6B7280] block font-bold mb-0.5">Judul Promosi</label>
                  <input
                    id="input-ab-title"
                    type="text"
                    required
                    placeholder="e.g. Borong Netflix Hemat Premium"
                    value={bTitle}
                    onChange={(e) => setBTitle(e.target.value)}
                    className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[9px] text-[#6B7280] block font-bold mb-0.5">Desain Foto/Background Banner</label>
                  <div className="flex items-center gap-3 p-2 bg-[#F8FAFC]/40 border border-[#E5E5EA] rounded-2xl">
                    <div 
                      className="w-12 h-8 rounded-lg border border-dashed border-gray-300 shrink-0 relative overflow-hidden"
                      style={
                        bGrad.startsWith('linear-gradient') || bGrad.startsWith('radial-gradient') || bGrad.startsWith('gradient')
                          ? { background: bGrad }
                          : { backgroundImage: `url(${bGrad})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
                      }
                    />
                    <div className="flex-1 shrink-0">
                      <input
                        id="input-banner-file"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 2 * 1024 * 1024) {
                              onAddToast('File Terlalu Besar', 'Maksimal ukuran foto adalah 2MB.', 'warn');
                              return;
                            }
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              if (typeof reader.result === 'string') {
                                setBGrad(reader.result);
                                onAddToast('Banner Berhasil Dimuat', 'Foto banner berhasil dimuat.', 'success');
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                      />
                      <label 
                        htmlFor="input-banner-file"
                        className="px-3 py-1.5 bg-white hover:bg-[#F8FAFC] border border-[#CDCED2] text-[10px] font-bold rounded-full transition cursor-pointer text-center block shadow-2xs"
                      >
                        Pilih File Gambar 🖼️
                      </label>
                    </div>
                  </div>
                  {/* Manual input as alternative */}
                  <input
                    id="input-ab-grad"
                    type="text"
                    placeholder="Atau isi linear-gradient / URL gambar luar"
                    value={bGrad}
                    onChange={(e) => setBGrad(e.target.value)}
                    className="w-full mt-1.5 px-3 py-1.5 bg-white border border-[#E5E5EA] rounded-full text-[10px] font-mono focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                  />
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[9px] text-[#6B7280] block font-bold mb-0.5 col-span-full">Sub-Judul / Deskripsi Pendek</label>
                <input
                  id="input-ab-sub"
                  type="text"
                  required
                  placeholder="Dapatkan profil tontonan VIP tervalidasi diskon Rp 42k sebulan."
                  value={bSubtitle}
                  onChange={(e) => setBSubtitle(e.target.value)}
                  className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[9px] text-[#6B7280] block font-bold mb-0.5">Kategori Rujukan</label>
                <select
                  id="select-ab-cat"
                  value={bCategory}
                  onChange={(e) => setBCategory(e.target.value as any)}
                  className="w-full px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none text-[#111827]"
                >
                  <option value="Aplikasi Premium">Aplikasi Premium</option>
                  <option value="AI Premium">AI Premium</option>
                  <option value="Akun Game">Akun Game</option>
                  <option value="Top Up Game">Top Up Game</option>
                  <option value="Streaming Premium">Streaming Premium</option>
                  <option value="VPN Premium">VPN Premium</option>
                </select>
              </div>

              <div className="text-left">
                <button
                  id="btn-submit-ab"
                  type="submit"
                  className="px-5 py-2.5 bg-[#007AFF] text-white font-bold text-xs rounded-full hover:bg-[#007AFF] transition cursor-pointer"
                >
                  Gantung Banner Promo Hari Ini
                </button>
              </div>
            </form>

            {/* List active banners */}
            <div className="space-y-3">
              {banners.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-[22px] flex items-center justify-between gap-4 text-white hover:opacity-95 transition"
                  style={{ background: b.image }}
                >
                  <div className="text-left space-y-1">
                    <span className="px-2.5 py-0.5 bg-black/30 rounded-full text-[9px] font-extrabold uppercase">
                      Category: {b.category ?? 'CreatorMart Promo'}
                    </span>
                    <h5 className="font-extrabold text-[#FFF] text-xs leading-none pt-1">
                      {b.title}
                    </h5>
                    <p className="text-[10px] text-white/80 leading-tight">
                      {b.subtitle}
                    </p>
                  </div>

                  <button
                    id={`btn-delete-banner-${b.id}`}
                    onClick={() => {
                      onDeleteBanner(b.id);
                      onAddToast('Banner Diturunkan', 'Slide cover promosi telah dihapus.', 'success');
                    }}
                    className="p-2.5 px-4 bg-white/20 hover:bg-white/40 text-white rounded-full text-xs font-bold shrink-0 transition cursor-pointer"
                  >
                    Dismount
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === 'settings' && (
          <div id="admin-tab-settings" className="space-y-6 text-left">
            <div className="pb-3 border-b border-[#E5E5EA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Pengaturan Web & Keamanan</h3>
                <p className="text-[10px] text-[#6B7280] font-medium">Konfigurasi info pembayaran, jalur bantuan CS, katalog kategori, dan audit sistem.</p>
              </div>
              <div className="px-3 py-1 bg-red-50 text-red-600 rounded-full font-bold text-[9px] uppercase tracking-wider max-w-max">
                Akses Terbatas: Pemilik Toko
              </div>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              const appName = (document.getElementById('input-setting-name') as HTMLInputElement).value;
              
              const pDana = (document.getElementById('input-setting-dana') as HTMLInputElement).value;
              const pGopay = (document.getElementById('input-setting-gopay') as HTMLInputElement).value;
              const pOvo = (document.getElementById('input-setting-ovo') as HTMLInputElement).value;
              const pBank = (document.getElementById('input-setting-bank') as HTMLInputElement).value;

              const sTiktok = (document.getElementById('input-setting-tiktok') as HTMLInputElement).value;
              const sIg = (document.getElementById('input-setting-ig') as HTMLInputElement).value;
              const sYt = (document.getElementById('input-setting-yt') as HTMLInputElement).value;
              const sTg = (document.getElementById('input-setting-tg') as HTMLInputElement).value;
              const sWa = (document.getElementById('input-setting-wa') as HTMLInputElement).value;
              const sTgSupp = (document.getElementById('input-setting-tg-support') as HTMLInputElement).value;
              
              onUpdateSettings({ 
                logoUrl: sLogo || null, 
                appName: appName || 'CreatorMart',
                enablePrankNotifications: sPrankNotif,
                paymentMethods: {
                  qrisUrl: sQris,
                  dana: pDana,
                  gopay: pGopay,
                  ovo: pOvo,
                  bankTransfer: pBank
                },
                socialLinks: {
                  tiktok: sTiktok,
                  instagram: sIg,
                  youtube: sYt,
                  telegram: sTg,
                  whatsapp: sWa,
                  telegramSupport: sTgSupp
                },
                customCategories: categoriesList
              });
              onAddToast('Pengaturan Diperbarui', 'Pengaturan sistem website dan daftar kategori berhasil disimpan.', 'success');
            }} className="space-y-6">
              
              <div className="p-6 border border-[#E5E5EA] bg-white rounded-[24px] space-y-4 shadow-sm">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#111827] border-b pb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#007AFF]"></span> Identitas & Merk Website
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Nama Website / Aplikasi</label>
                    <input
                      id="input-setting-name"
                      type="text"
                      required
                      defaultValue={appSettings.appName}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider mb-1">Gambar Logo Web (URL / File)</label>
                    <div className="flex items-center gap-3 p-1.5 bg-[#F8FAFC]/50 border border-[#E5E5EA] rounded-2xl">
                      {sLogo ? (
                        <img 
                          src={sLogo} 
                          alt="Logo Preview" 
                          className="w-10 h-10 rounded-lg object-contain bg-white border border-[#D1D1D6] shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-200 text-gray-400 rounded-lg flex items-center justify-center font-bold text-[8px] tracking-tight shrink-0 text-center uppercase leading-none">NO LOGO</div>
                      )}
                      <div className="flex-1">
                        <input
                          id="input-setting-logo-file"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 1 * 1024 * 1024) {
                                onAddToast('Logo Terlalu Besar', 'Maksimal ukuran logo adalah 1MB.', 'warn');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setSLogo(reader.result);
                                  onAddToast('Logo Web Diunggah', 'Logo web terbaru berhasil dimuat.', 'success');
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="hidden"
                        />
                        <label 
                          htmlFor="input-setting-logo-file"
                          className="px-3.5 py-1 bg-white hover:bg-gray-150 border border-[#C7C7CC] text-[10px] font-bold rounded-full transition cursor-pointer inline-block shadow-2xs"
                        >
                          Pilih File Logo 🖼️
                        </label>
                      </div>
                    </div>
                    <input
                      id="input-setting-logo"
                      type="text"
                      placeholder="Atau masukkan URL gambar luar di sini"
                      value={sLogo}
                      onChange={(e) => setSLogo(e.target.value)}
                      className="w-full mt-1 px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none text-[#111827]"
                    />
                  </div>

                  {/* Toggle Prank Notifikasi Pembelian */}
                  <div className="space-y-1 md:col-span-2 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Prank Notifikasi Pembelian Aktif</label>
                      <p className="text-[9.5px] text-[#6B7280] font-medium max-w-sm">Jika dicentang, sistem memunculkan pop-up toast pembelian fiktif dari shopper lain setiap 45 detik untuk meramaikan interaksi toko.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input
                        id="checkbox-setting-prank-notif"
                        type="checkbox"
                        checked={sPrankNotif}
                        onChange={(e) => setSPrankNotif(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#007AFF]"></div>
                    </label>
                  </div>
                </div>
              </div>

              <div className="p-6 border border-[#E5E5EA] bg-white rounded-[24px] space-y-4 shadow-sm">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#111827] border-b pb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span> Hub Bantuan & CS Khusus Owner
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">
                      Nomor WhatsApp CS Support (Gunakan Kode Negara Tanpa '+', contoh: 6281234567890)
                    </label>
                    <input
                      id="input-setting-wa"
                      type="text"
                      required
                      placeholder="6281234567890"
                      defaultValue={appSettings.socialLinks?.whatsapp || '6281234567890'}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                    <p className="text-[9px] text-[#6B7280]">Tautan tombol chat meluncur otomatis ke nomor ini.</p>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">URL Grup/Akun Telegram CS Support</label>
                    <input
                      id="input-setting-tg-support"
                      type="url"
                      placeholder="https://t.me/creatomart_support"
                      defaultValue={appSettings.socialLinks?.telegramSupport || 'https://t.me/creatomart_support'}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border border-[#E5E5EA] bg-white rounded-[24px] space-y-4 shadow-sm">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#111827] border-b pb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FF9500]"></span> Konfigurasi Nomor Dana & Sistem Pembayaran
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider mb-1 font-extrabold text-[#19191B]">Gambar QRIS Toko (URL / File)</label>
                    <div className="flex items-center gap-3 p-1.5 bg-[#F8FAFC]/50 border border-[#E5E5EA] rounded-2xl">
                      {sQris ? (
                        <img 
                          src={sQris} 
                          alt="QRIS Preview" 
                          className="w-10 h-10 rounded-lg object-contain bg-white border border-[#D1D1D6] shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-200 text-gray-400 rounded-lg flex items-center justify-center font-bold text-[8px] tracking-tight shrink-0 text-center uppercase leading-none">NO QRIS</div>
                      )}
                      <div className="flex-1">
                        <input
                          id="input-setting-qris-file"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 2 * 1024 * 1024) {
                                onAddToast('QRIS Terlalu Besar', 'Maksimal ukuran QRIS adalah 2MB.', 'warn');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setSQris(reader.result);
                                  onAddToast('QRIS Toko Diunggah', 'QRIS penerimaan baru berhasil dimuat.', 'success');
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="hidden"
                        />
                        <label 
                          htmlFor="input-setting-qris-file"
                          className="px-3.5 py-1 bg-white hover:bg-gray-150 border border-[#C7C7CC] text-[10px] font-bold rounded-full transition cursor-pointer inline-block shadow-2xs"
                        >
                          Pilih File QRIS 🖼...
                        </label>
                      </div>
                    </div>
                    <input
                      id="input-setting-qris"
                      type="text"
                      placeholder="Atau isi link URL gambar QRIS luar"
                      value={sQris}
                      onChange={(e) => setSQris(e.target.value)}
                      className="w-full mt-1 px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none text-[#111827]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Nomor / Rekening Bank Transfer</label>
                    <input
                      id="input-setting-bank"
                      type="text"
                      defaultValue={appSettings.paymentMethods?.bankTransfer || ''}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Nomor DANA Penerimaan</label>
                    <input
                      id="input-setting-dana"
                      type="text"
                      defaultValue={appSettings.paymentMethods?.dana || ''}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Nomor GOPAY Penerimaan</label>
                    <input
                      id="input-setting-gopay"
                      type="text"
                      defaultValue={appSettings.paymentMethods?.gopay || ''}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                  <div className="space-y-1 col-span-full">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Nomor OVO Penerimaan</label>
                    <input
                      id="input-setting-ovo"
                      type="text"
                      defaultValue={appSettings.paymentMethods?.ovo || ''}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border border-[#E5E5EA] bg-white rounded-[24px] space-y-4 shadow-sm">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#111827] border-b pb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#AF52DE]"></span> Pranala Media Sosial
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Tiktok URL</label>
                    <input
                      id="input-setting-tiktok"
                      type="url"
                      defaultValue={appSettings.socialLinks?.tiktok || ''}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Instagram URL</label>
                    <input
                      id="input-setting-ig"
                      type="url"
                      defaultValue={appSettings.socialLinks?.instagram || ''}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">YouTube URL</label>
                    <input
                      id="input-setting-yt"
                      type="url"
                      defaultValue={appSettings.socialLinks?.youtube || ''}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Telegram Channel URL</label>
                    <input
                      id="input-setting-tg"
                      type="url"
                      defaultValue={appSettings.socialLinks?.telegram || ''}
                      className="w-full px-4 py-2 bg-[#F8FAFC] border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 border border-[#E5E5EA] bg-white rounded-[24px] space-y-4 shadow-sm">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#111827] border-b pb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FF2D55]"></span> Pengatur Kategori Katalog Produk
                </h4>
                
                {/* Visual Category List */}
                <div className="space-y-2">
                  <label className="text-[10px] text-[#6B7280] block font-bold uppercase tracking-wider">Daftar Kategori Aktif Secara Visual</label>
                  {categoriesList.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-gray-200 text-center text-xs text-gray-400">
                      Belum ada kategori katalog produk. Buat satu di bawah ini.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {categoriesList.map((cat, idx) => {
                        const isEditingThis = editingCatId === cat.id;
                        
                        if (isEditingThis) {
                          return (
                            <div key={`${cat.id}-${idx}`} className="flex items-center justify-between p-2 px-3 bg-[#E5E5EA] rounded-2xl transition duration-200 border border-blue-300">
                              <div className="flex items-center gap-1.5 overflow-hidden mr-1 flex-1">
                                <select
                                  value={editingCatIcon}
                                  onChange={(e) => setEditingCatIcon(e.target.value)}
                                  className="px-1.5 py-1 bg-white border border-[#D1D1D6] rounded-xl text-xs focus:outline-none text-[#111827] shrink-0"
                                >
                                  <option value="🔥">🔥</option>
                                  <option value="💻">💻</option>
                                  <option value="🕹️">🕹️</option>
                                  <option value="📡">📡</option>
                                  <option value="🛡️">🛡️</option>
                                  <option value="👑">👑</option>
                                  <option value="🍿">🍿</option>
                                  <option value="🎁">🎁</option>
                                  <option value="🤖">🤖</option>
                                  <option value="🔌">🔌</option>
                                  <option value="📚">📚</option>
                                  <option value="🔑">🔑</option>
                                  <option value="⚡">⚡</option>
                                  <option value="💡">💡</option>
                                  <option value="⚙️">⚙️</option>
                                  <option value="💎">💎</option>
                                  <option value="💵">💵</option>
                                </select>
                                <input
                                  type="text"
                                  value={editingCatLabel}
                                  onChange={(e) => setEditingCatLabel(e.target.value)}
                                  className="px-2 py-1 bg-white border border-[#D1D1D6] rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827] flex-1 max-w-[120px]"
                                />
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const trimLabel = editingCatLabel.trim();
                                    if (!trimLabel) {
                                      onAddToast('Label Kosong', 'Nama kategori tidak boleh kosong.', 'warn');
                                      return;
                                    }
                                    if (categoriesList.some((c, cIdx) => cIdx !== idx && c.label.toLowerCase() === trimLabel.toLowerCase())) {
                                      onAddToast('Duplikat', 'Kategori dengan nama tersebut sudah ada.', 'warn');
                                      return;
                                    }
                                    const updated = [...categoriesList];
                                    updated[idx] = { id: trimLabel, label: trimLabel, icon: editingCatIcon };
                                    setCategoriesList(updated);
                                    setEditingCatId(null);
                                    onAddToast('Kategori Diubah', `Kategori disesuaikan menjadi "${trimLabel}". Pastikan klik Simpan Semua Pengaturan di bawah!`, 'success');
                                  }}
                                  className="text-emerald-600 hover:text-emerald-800 p-1 rounded-full hover:bg-emerald-50 transition cursor-pointer"
                                  title="Terapkan"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCatId(null)}
                                  className="text-gray-505 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition cursor-pointer"
                                  title="Batal"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div key={`${cat.id}-${idx}`} className="flex items-center justify-between p-2.5 px-3 bg-[#F8FAFC] hover:bg-[#E5E5EA] rounded-2xl transition duration-200">
                            <div className="flex items-center gap-2 overflow-hidden mr-2">
                              <span className="text-sm shrink-0">{cat.icon || '🔥'}</span>
                              <span className="text-xs font-bold text-[#111827] truncate select-none">{cat.label}</span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCatId(cat.id);
                                  setEditingCatLabel(cat.label);
                                  setEditingCatIcon(cat.icon || '🔥');
                                }}
                                className="text-[#6B7280] hover:text-[#007AFF] p-1 rounded-full hover:bg-blue-50 transition shrink-0 cursor-pointer"
                                id={`btn-edit-cat-${cat.id}`}
                                title="Edit Kategori"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const updated = categoriesList.filter(c => c.id !== cat.id);
                                  setCategoriesList(updated);
                                  onAddToast('Kategori Dihapus', `Kategori "${cat.label}" dicabut. Klik simpan pengaturan di bawah untuk konfirmasi permanen.`, 'info');
                                }}
                                className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50 transition shrink-0 cursor-pointer"
                                id={`btn-del-cat-${cat.id}`}
                                title="Hapus Kategori"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Tiny Visual Add Form */}
                <div className="p-4 bg-[#F8FAFC] rounded-2xl space-y-3">
                  <label className="text-[10px] text-[#111827] block font-bold uppercase tracking-wider">Tambah Kategori Baru</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Contoh: Apps Premium"
                      value={newCatLabel}
                      onChange={(e) => setNewCatLabel(e.target.value)}
                      className="flex-1 px-4 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    />
                    <select
                      value={newCatIcon}
                      onChange={(e) => setNewCatIcon(e.target.value)}
                      className="px-3 py-2 bg-white border border-[#E5E5EA] rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
                    >
                      <option value="🔥">🔥 Hot</option>
                      <option value="💻">💻 Software</option>
                      <option value="🕹️">🕹️ Games</option>
                      <option value="📚">📚 Books</option>
                      <option value="🔑">🔑 License</option>
                      <option value="⚡">⚡ Instant</option>
                      <option value="💡">💡 Tools</option>
                      <option value="⚙️">⚙️ Service</option>
                      <option value="💎">💎 Diamond</option>
                      <option value="💵">💵 Wallet</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const labelTrim = newCatLabel.trim();
                        if (!labelTrim) {
                          onAddToast('Isian Kosong', 'Nama kategori tidak boleh kosong.', 'warn');
                          return;
                        }
                        if (categoriesList.some(c => c.label.toLowerCase() === labelTrim.toLowerCase())) {
                          onAddToast('Duplikat', 'Kategori dengan nama tersebut sudah ada.', 'warn');
                          return;
                        }
                        const newId = labelTrim;
                        const newCat = { id: newId, label: labelTrim, icon: newCatIcon };
                        setCategoriesList([...categoriesList, newCat]);
                        setNewCatLabel('');
                        onAddToast('Kategori Terbuat', `Kategori "${labelTrim}" tersisip. Jangan lupa klik tombol Simpan Pengaturan di bawah!`, 'success');
                      }}
                      className="px-4 py-2 bg-[#007AFF] hover:bg-blue-700 text-white rounded-full text-xs font-bold transition flex items-center justify-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Sisipkan
                    </button>
                  </div>
                </div>
              </div>

              {/* SAVE BUTTON FOR GENERAL SETTINGS */}
              <div className="pt-4 border-t border-[#E5E5EA] flex justify-end">
                <button
                  type="submit"
                  id="btn-save-settings"
                  className="px-8 py-3 bg-[#111827] hover:bg-[#000] text-white font-bold text-xs rounded-full transition w-full sm:w-auto shadow-md"
                >
                  Simpan Semua Pengaturan & Kategori
                </button>
              </div>
            </form>

            {/* ZONA MERAH: RESET TOTAL WEB (OWNER ONLY) */}
            <div id="owner-hard-reset-panel" className="p-6 border border-red-200 bg-red-50/10 rounded-[24px] space-y-4 shadow-xs mt-8">
              <div className="border-b border-red-100 pb-2 flex items-center justify-between gap-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-red-600 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5" /> ZONA MERAH: MULAILAH ULANG DARI AWAL (RESTART)
                </h4>
                <span className="px-2.5 py-0.5 bg-red-100 text-red-700 text-[9px] font-bold uppercase rounded-full tracking-wider">Owner Only</span>
              </div>
              
              <p className="text-xs text-[#6B7280] leading-relaxed font-medium">
                Gunakan fitur ini untuk membersihkan total seluruh katalog jualan (produk), banner di halaman beranda, statistik pendapatan/pesanan, serta tab kategori katalog. Logo dan Nama Web <span className="font-bold">tetap terlindungi</span> dan utuh.
              </p>

              <div className="bg-red-50/50 p-4 rounded-2xl border border-red-100 space-y-4">
                <p className="text-[11px] text-red-600 font-bold uppercase tracking-wider">Konfirmasi Identitas Pemilik Mutlak (Friiwangyy)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] text-[#6B7280] font-bold block uppercase tracking-wider">Username Owner</label>
                    <input
                      id="input-reset-owner-username"
                      type="text"
                      placeholder="Masukkan username: 'friiwangyy'"
                      value={resetUsername}
                      onChange={(e) => setResetUsername(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-red-200 rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-red-500 text-gray-850"
                    />
                  </div>
                  <div className="space-y-1 text-left">
                    <label className="text-[10px] text-[#6B7280] font-bold block uppercase tracking-wider">Password Owner</label>
                    <input
                      id="input-reset-owner-password"
                      type="password"
                      placeholder="Masukkan password Anda"
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-red-200 rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-red-500 text-gray-850"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    id="btn-owner-hard-reset"
                    onClick={() => {
                      if (!resetUsername || !resetPassword) {
                        onAddToast('Konfirmasi Kosong', 'Harap isi username dan password pemilik toko.', 'warn');
                        return;
                      }
                      if (resetUsername.toLowerCase() !== 'friiwangyy' || resetPassword !== 'bapakkau') {
                        onAddToast('Autentikasi Gagal', 'Username dan/atau password konfirmasi pemilik salah atau tidak diizinkan!', 'warn');
                        return;
                      }
                      
                      // Execute reset
                      if (onHardResetWeb) {
                        onHardResetWeb();
                        setResetUsername('');
                        setResetPassword('');
                      } else {
                        onAddToast('Kesalahan', 'Metode pengaturan ulang tidak tersedia di controller utama.', 'warn');
                      }
                    }}
                    className="px-6 py-2.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold text-xs rounded-full transition shadow-md shadow-red-500/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    Hapus Semua & Restart Semula 💀
                  </button>
                </div>
              </div>
            </div>

            {/* AUDIT SYSTEM LOG FOR OWNER */}
            <div className="p-6 border border-[#E5E5EA] bg-white rounded-[24px] space-y-4 shadow-sm mt-8">
              <div className="border-b pb-2 flex items-center justify-between gap-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#111827] flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span> Audit Log Aksi Admin & Owner
                </h4>
                <div className="text-[10px] text-[#6B7280] font-mono select-none">Sandi TLS 1.3 Aktif</div>
              </div>
              
              <p className="text-xs text-[#6B7280]">
                Histori waktu-nyata mencatat semua aktivitas vital yang dilakukan oleh fungsionaris admin/owner demi akuntabilitas mutasi sistem.
              </p>

              <div id="admin-action-logs-container" className="max-h-64 overflow-y-auto border border-gray-100 rounded-xl divide-y divide-gray-50 bg-gray-55/30">
                {actionLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-400">
                    Belum ada riwayat aktivitas admin yang tercatat.
                  </div>
                ) : (
                  actionLogs.map((log) => {
                    // Decide badge color based on action types
                    let badgeCol = 'bg-gray-100 text-gray-700';
                    const actLower = log.action.toLowerCase();
                    if (actLower.includes('tambah')) badgeCol = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                    else if (actLower.includes('hapus') || actLower.includes('suspend')) badgeCol = 'bg-rose-50 text-rose-700 border border-rose-100';
                    else if (actLower.includes('update') || actLower.includes('ubah')) badgeCol = 'bg-amber-50 text-amber-700 border border-amber-100';
                    else if (actLower.includes('settings')) badgeCol = 'bg-indigo-50 text-indigo-700 border border-indigo-100';

                    return (
                      <div key={log.id} className="p-3 hover:bg-gray-50 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs transition">
                        <div className="space-y-1">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="font-bold text-[#111827]">{log.adminName}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${badgeCol}`}>
                              {log.action}
                            </span>
                          </div>
                          <p className="text-gray-600 font-medium">{log.details}</p>
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono font-medium shrink-0 sm:text-right select-none">
                          {log.timestamp}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        )}

        {adminTab === 'reviews' && (
          <div id="admin-tab-reviews" className="space-y-6 text-left">
            <div className="pb-3 border-b border-[#E5E5EA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider font-sans tracking-tight">Moderasi Penilaian & Ulasan</h3>
                <p className="text-[10px] text-[#6B7280] font-medium font-sans">Pantau rating murni bintang pembeli, sembunyikan ulasan, atau hapus ulasan jika melanggar ketentuan server.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {(() => {
                const allReviews = products.flatMap(p => 
                  (p.reviews || []).map(r => ({ ...r, productId: p.id, productName: p.name }))
                ).sort((a, b) => b.id.localeCompare(a.id));

                if (allReviews.length === 0) {
                  return (
                    <div className="p-12 text-center border border-[#E5E5EA] bg-white rounded-[24px] text-xs text-gray-400 font-semibold shadow-xs">
                      Belum terdapat ulasan atau penilaian yang ditulis pengguna.
                    </div>
                  );
                }

                return allReviews.map((rev) => (
                  <div 
                    key={rev.id}
                    className="p-5 border border-[#E5E5EA] bg-white rounded-[24px] flex flex-col sm:flex-row sm:items-start justify-between gap-4 shadow-3xs"
                  >
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <img 
                        src={rev.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'} 
                        alt={rev.userName} 
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full border border-gray-100 object-cover shrink-0" 
                      />
                      <div className="space-y-1 flex-1 min-w-0 font-sans">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-xs text-[#111827]">{rev.userName}</span>
                          <span className="text-[9px] px-2 py-0.5 bg-gray-100 text-[#6B7280] rounded-full font-mono font-semibold truncate max-w-sm">
                            Produk: {rev.productName}
                          </span>
                        </div>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-current text-amber-400' : 'text-gray-200'}`} 
                            />
                          ))}
                          <span className="text-[10px] text-gray-400 font-bold ml-1">{rev.date}</span>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed font-medium break-words pt-1">{rev.comment}</p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-stretch gap-2 shrink-0 sm:w-36 font-sans">
                      <button
                        type="button"
                        onClick={() => handleToggleApproveReview(rev.productId, rev.id)}
                        className={`px-3 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer text-center border transition ${
                          rev.isApproved !== false 
                            ? 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100' 
                            : 'bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {rev.isApproved !== false ? 'Sembunyikan' : 'Tampilkan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.productId, rev.id)}
                        className="px-3 py-1.5 text-[10px] font-bold text-red-600 hover:bg-red-50 border border-red-100 rounded-lg cursor-pointer text-center transition flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        Hapus Permanen
                      </button>
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        )}

        {adminTab === 'logs' && (
          <div id="admin-tab-logs" className="space-y-6 text-left">
            <div className="pb-3 border-b border-[#E5E5EA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#111827] uppercase tracking-wider">Histori Aksi Administrator</h3>
                <p className="text-[10px] text-[#6B7280] font-medium">Melacak penambahan user/admin, penghapusan produk, modifikasi voucher, atau pengubahan setelan global.</p>
              </div>
            </div>

            <div className="p-6 border border-[#E5E5EA] bg-white rounded-[24px] space-y-4 shadow-sm">
              <div className="border-b pb-2 flex items-center justify-between gap-2">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#111827] flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span> Audit Log Aksi Admin & Owner
                </h4>
                <div className="text-[10px] text-[#6B7280] font-mono select-none">TLS Secured</div>
              </div>
              
              <p className="text-xs text-[#6B7280] font-medium">
                Sistem mengunci pencatatan riwayat secara mutlak untuk integritas audit kepemilikan.
              </p>

              <div id="admin-action-logs-list" className="max-h-128 overflow-y-auto border border-gray-150 rounded-2xl divide-y divide-gray-100 bg-gray-55/30">
                {actionLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-400">
                    Belum ada riwayat aktivitas admin yang tercatat.
                  </div>
                ) : (
                  actionLogs.map((log) => {
                    let badgeCol = 'bg-gray-100 text-gray-700';
                    const actLower = log.action.toLowerCase();
                    if (actLower.includes('tambah')) badgeCol = 'bg-emerald-50 text-emerald-700 border border-emerald-100';
                    else if (actLower.includes('hapus') || actLower.includes('suspend')) badgeCol = 'bg-rose-50 text-rose-700 border border-rose-100';
                    else if (actLower.includes('update') || actLower.includes('ubah')) badgeCol = 'bg-amber-50 text-amber-700 border border-amber-100';
                    else if (actLower.includes('settings')) badgeCol = 'bg-indigo-50 text-indigo-700 border border-indigo-100';

                    return (
                      <div key={log.id} className="p-3.5 hover:bg-gray-50 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs transition">
                        <div className="space-y-1">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="font-bold text-[#111827]">{log.adminName}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${badgeCol}`}>
                              {log.action}
                            </span>
                          </div>
                          <p className="text-gray-600 font-medium leading-relaxed">{log.details}</p>
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono font-medium shrink-0 sm:text-right select-none">
                          {log.timestamp}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
