import React, { useState, useEffect } from 'react';
import { 
  Search, ShoppingCart, Bell, User, LayoutDashboard, Sparkles, 
  HelpCircle, Home, ShoppingBag, ShieldCheck, Gamepad2, Compass, 
  ChevronRight, ArrowRight, Star, Heart, CheckCircle2, Globe, Laptop, Settings, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Types & Data
import { Product, CartItem, Voucher, Order, User as UserType, NotificationItem, ProductCategory, OrderStatus, BannerCarousel, AppSettings, AdminActionLog } from './types';
import { INITIAL_PRODUCTS, INITIAL_VOUCHERS, HERO_BANNERS, FAQ_ITEMS, TESTIMONIALS } from './data';

// Components
import LiveChat from './components/LiveChat';
import NotificationCenter from './components/NotificationCenter';
import Toaster, { ToastMessage } from './components/Toaster';
import ProductCard from './components/ProductCard';
import ProductDetail from './components/ProductDetail';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import Hero from './components/Hero';
import GroupChat from './components/GroupChat';
import PresetMarketplace from './components/PresetMarketplace';
import RequestEdit from './components/RequestEdit';


// Category Definitions
const CATEGORY_ITEMS: { id: ProductCategory; label: string; icon: string }[] = [
  { id: 'Aplikasi Premium', label: 'Apps Pro', icon: '💻' },
  { id: 'AI Premium', label: 'AI Premium', icon: '🤖' },
  { id: 'Akun Game', label: 'Akun Game', icon: '🎮' },
  { id: 'Top Up Game', label: 'Top Up Game', icon: '💎' },
  { id: 'Streaming Premium', label: 'Streaming', icon: '🍿' },
  { id: 'VPN Premium', label: 'VPN Premium', icon: '🛡️' },
  { id: 'Produk Digital Lainnya', label: 'Lainnya', icon: '🔥' }
];

export default function App() {
  // --- CORE APP STATES ---
  const [appSettings, setAppSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('cm_appSettings');
    const defaultSettings: AppSettings = {
      logoUrl: null, 
      appName: 'CreatorMart',
      paymentMethods: {
        dana: '081234567890',
        gopay: '081234567890',
        ovo: '081234567890',
        qrisUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=QRIS_DEMO',
        bankTransfer: 'BCA 1234567890 a.n. PT CreatorMart'
      },
      socialLinks: {
        tiktok: 'https://tiktok.com/@creatomart',
        instagram: 'https://instagram.com/creatomart',
        youtube: 'https://youtube.com/creatomart',
        telegram: 'https://t.me/creatomart_channel',
        whatsapp: '6281234567890',
        telegramSupport: 'https://t.me/creatomart_support'
      },
      customCategories: CATEGORY_ITEMS,
      enablePrankNotifications: true,
      enableBuyerNotes: true,
      buyerNotesPlaceholder: 'Isi mau yang kayak gimana kak'
    };
    
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...defaultSettings, ...parsed, paymentMethods: { ...defaultSettings.paymentMethods, ...(parsed.paymentMethods || {}) }, socialLinks: { ...defaultSettings.socialLinks, ...(parsed.socialLinks || {}) }, customCategories: parsed.customCategories || defaultSettings.customCategories };
      } catch (e) {
        return defaultSettings;
      }
    }
    return defaultSettings;
  });

  useEffect(() => {
    localStorage.setItem('cm_appSettings', JSON.stringify(appSettings));
  }, [appSettings]);

  // Dark/Light Mode state
  

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('cm_products');
    try {
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch (e) {
      return INITIAL_PRODUCTS;
    }
  });

  const [vouchers, setVouchers] = useState<Voucher[]>(() => {
    const saved = localStorage.getItem('cm_vouchers');
    try {
      return saved ? JSON.parse(saved) : INITIAL_VOUCHERS;
    } catch (e) {
      return INITIAL_VOUCHERS;
    }
  });

  const [banners, setBanners] = useState<BannerCarousel[]>(() => {
    const saved = localStorage.getItem('cm_banners');
    try {
      return saved ? JSON.parse(saved) : HERO_BANNERS;
    } catch (e) {
      return HERO_BANNERS;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cm_cart');
    try {
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);

  const [appliedVoucher, setAppliedVoucher] = useState<Voucher | null>(null);

  // Users registration store
  const DEFAULT_USERS: UserType[] = [
    {
      id: 'usr-default',
      username: 'Friiwangyy',
      password: 'bapakkau',
      email: 'owner@example.com',
      whatsapp: '081234567890',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80',
      isSuspended: false,
      isAdmin: true,
      isOwner: true,
      adminPermissions: {
        stats: true,
        products: true,
        orders: true,
        users: true,
        vouchers: true,
        banners: true
      }
    },
    {
      id: 'usr-owner-email',
      username: 'friiwangyy@gmail.com',
      password: 'emangbapakkau',
      email: 'friiwangyy@gmail.com',
      whatsapp: '081234567890',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
      isSuspended: false,
      isAdmin: true,
      isOwner: true,
      adminPermissions: {
        stats: true,
        products: true,
        orders: true,
        users: true,
        vouchers: true,
        banners: true
      }
    }
  ];

  const [users, setUsers] = useState<UserType[]>(() => {
    const saved = localStorage.getItem('cm_users');
    let loaded: UserType[] = saved ? JSON.parse(saved) : DEFAULT_USERS;
    
    // Guarantee that there is always at least one owner.
    // If no active owner exists at all, restore the default owners.
    const activeOwnersCount = loaded.filter(u => u && u.isOwner).length;
    if (activeOwnersCount === 0) {
      loaded = [
        ...DEFAULT_USERS, 
        ...loaded.filter(u => u && u.username && u.username.toLowerCase() !== 'friiwangyy' && u.username.toLowerCase() !== 'friiwangyy@gmail.com')
      ];
    } else {
      // Retain enforced credentials/roles for the respective owners if they exist
      loaded = loaded.map(u => {
        if (u && u.username && u.username.toLowerCase() === 'friiwangyy') {
          return {
            ...u,
            password: 'bapakkau', // guarantee bapakkau password always works
            isOwner: true,
            isAdmin: true,
            adminPermissions: {
              stats: true,
              products: true,
              orders: true,
              users: true,
              vouchers: true,
              banners: true
            }
          };
        }
        if (u && u.username && u.username.toLowerCase() === 'friiwangyy@gmail.com') {
          return {
            ...u,
            password: 'emangbapakkau', // guarantee emangbapakkau password always works
            isOwner: true,
            isAdmin: true,
            adminPermissions: {
              stats: true,
              products: true,
              orders: true,
              users: true,
              vouchers: true,
              banners: true
            }
          };
        }
        return u;
      });
    }

    // Permanently purge "fahriirazakk" account as explicitly requested
    loaded = loaded.filter(u => u && u.username && u.username.toLowerCase() !== 'fahriirazakk');

    return loaded;
  });

  const [currentUser, setCurrentUser] = useState<UserType | null>(() => {
    const saved = localStorage.getItem('cm_currentUser');
    let loadedUser: UserType | null = saved ? JSON.parse(saved) : null;
    
    if (loadedUser && loadedUser.username) {
      const normU = loadedUser.username.toLowerCase();
      if (normU === 'fahriirazakk') {
        loadedUser = null;
      } else if (normU === 'friiwangyy') {
        loadedUser.password = 'bapakkau';
        loadedUser.isOwner = true;
        loadedUser.isAdmin = true;
      } else if (normU === 'friiwangyy@gmail.com') {
        loadedUser.password = 'emangbapakkau';
        loadedUser.isOwner = true;
        loadedUser.isAdmin = true;
      }
    }
    return loadedUser;
  });

  // Admin Actions Audit log
  const [actionLogs, setActionLogs] = useState<AdminActionLog[]>(() => {
    const saved = localStorage.getItem('cm_actionLogs');
    return saved ? JSON.parse(saved) : [
      {
        id: 'log-initial',
        adminName: 'Sistem (Auto)',
        action: 'Inisialisasi Sistem',
        details: 'Basis data toko digital CreatorMart dan simulator aman TLS 1.3 diluncurkan.',
        timestamp: '15 Juni 2026, 06:00'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('cm_actionLogs', JSON.stringify(actionLogs));
  }, [actionLogs]);

  const addActionLog = (action: string, details: string) => {
    const newLog: AdminActionLog = {
      id: `log-${Date.now()}`,
      adminName: currentUser?.username || 'Owner (Sistem)',
      action,
      details,
      timestamp: new Date().toLocaleString('id-ID', { hour12: false }) + ' WIB'
    };
    setActionLogs((prev) => [newLog, ...prev]);
  };

  // Effect to persist users and currentUser
  useEffect(() => {
    localStorage.setItem('cm_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cm_currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('cm_currentUser');
    }
  }, [currentUser]);

  // Orders registry
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('cm_orders');
    try {
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // fallback
    }
    return [
      {
        id: 'ORD-2026-X992D',
        userId: 'usr-default',
        userName: 'Friiwangyy',
        userEmail: 'owner@example.com',
        userWhatsapp: '081234567890',
        items: [
          {
            productId: 'stream-netflix-4k',
            productName: 'Netflix Premium UHD 4K - 1 Bulan VIP Profile',
            productImage: 'linear-gradient(135deg, #e50914 0%, #560205 100%)',
            price: 42000,
            quantity: 1
          }
        ],
        discountAmount: 0,
        totalAmount: 42000,
        paymentMethod: 'QRIS',
        status: 'Berhasil',
        createdAt: '14 Juni 2026, 18:24',
        deliveryDetails: {
          credentials: 'net_sub_992@gmail.com | pass: netvips2026 | Profile: USER-4 | PIN: 9024',
          instructions: 'Silakan login di netflix.com, pastikan masuk ke profil USER-4 dan gunakan PIN sandi.'
        }
      }
    ];
  });

  // Sync additional states to localStorage
  useEffect(() => {
    localStorage.setItem('cm_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('cm_vouchers', JSON.stringify(vouchers));
  }, [vouchers]);

  useEffect(() => {
    localStorage.setItem('cm_banners', JSON.stringify(banners));
  }, [banners]);

  useEffect(() => {
    localStorage.setItem('cm_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('cm_orders', JSON.stringify(orders));
  }, [orders]);

  

  // Notifications push registry
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif-1',
      title: 'Pembayaran Validated',
      message: 'Transaksi pembelian Netflix Premium telah berhasil diverifikasi oleh bank.',
      timestamp: '14 Jun, 18:24',
      isRead: false,
      type: 'success'
    },
    {
      id: 'notif-2',
      title: 'Promo Kilat Juni',
      message: 'Gunakan kupon CREATOR2026 untuk menghemat langganan ChatGPT Plus Anda hari ini.',
      timestamp: '15 Jun, 08:00',
      isRead: true,
      type: 'promo'
    }
  ]);

  // Active stack of dynamic toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Page Routing State ('home' | 'shop' | 'ai' | 'topup' | 'help' | 'dashboard' | 'admin')
  const [activeTab, setActiveTab] = useState<'home' | 'shop' | 'ai' | 'topup' | 'help' | 'dashboard' | 'admin' | 'chat' | 'presets' | 'request-edit'>('home');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);


  // Viewing deep-linking detail of a specific product
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // --- CATALOG FILTER STATES ---
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Semua'>('Semua');
  const [sortOption, setSortOption] = useState<'terpopuler' | 'terlaris' | 'terbaru' | 'harga-rendah' | 'harga-tinggi'>('terpopuler');
  const [priceMax, setPriceMax] = useState<number>(2000000);
  const [priceMin, setPriceMin] = useState<number>(0);

  // --- DRAWER & DIALOG VISIBILITIES ---
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // --- DYNAMIC BACKGROUND SIMULATION ACTIONS ---
  // Periodically prompt fake purchase alerts from other shoppers to make the store alive!
  useEffect(() => {
    const fakeAlerts = [
      { name: 'Yudha', item: 'ChatGPT Plus Premium' },
      { name: 'Sonia', item: 'Canva Pro Lifetime' },
      { name: 'Irfan', item: 'Netflix Premium UHD' },
      { name: 'Denny', item: 'NordVPN Premium' },
      { name: 'Angga', item: 'Top Up MLBB 86 Diamonds' }
    ];

    const interval = setInterval(() => {
      if (appSettings.enablePrankNotifications === false) return;
      const idx = Math.floor(Math.random() * fakeAlerts.length);
      const randomAlert = fakeAlerts[idx];
      addToast(
        'Pembelian Kilat!',
        `${randomAlert.name} baru saja membeli ${randomAlert.item}.`,
        'info'
      );
    }, 45000); // 45 seconds

    return () => clearInterval(interval);
  }, [appSettings.enablePrankNotifications]);

  // --- APP HELPERS: TOASTS & NOTIFICATIONS ---
  const addToast = (title: string, message: string, type: 'success' | 'info' | 'warn' = 'success') => {
    const id = `toast-${Date.now()}`;
    const newToast: ToastMessage = { id, title, message, type };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addNotification = (title: string, message: string, type: 'success' | 'info' | 'promo') => {
    const now = new Date();
    const ts = `${now.getDate()} Jun, ${now.getHours()}:${now.getMinutes() < 10 ? '0' : ''}${now.getMinutes()}`;
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title,
      message,
      timestamp: ts,
      isRead: false,
      type
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // --- AUTH ACTIONS ---
  const isProhibitedUsername = (username: string, isActualOwnerLogin: boolean = false) => {
    const norm = username.toLowerCase().trim();
    if (norm === 'friiwangyy' || norm === 'friiwangyy@gmail.com') {
      if (isActualOwnerLogin) {
        return false; // allowed for owner
      }
      return true; // prohibited for others
    }
    return false;
  };

  const handleLogin = (username: string, pass: string): boolean => {
    const cleanUsername = username.trim();
    const isOwnerAttempt = 
      (cleanUsername.toLowerCase() === 'friiwangyy' && pass === 'bapakkau') ||
      (cleanUsername.toLowerCase() === 'friiwangyy@gmail.com' && pass === 'emangbapakkau');

    if (isProhibitedUsername(cleanUsername, isOwnerAttempt)) {
      addToast('Akses Ditolak', 'Nama dilarang karena merupakan akun pemilik utama!', 'warn');
      return false;
    }

    const userMatched = users.find(u => 
      u && u.username && (u.username.toLowerCase() === cleanUsername.toLowerCase() || (u.email && u.email.toLowerCase() === cleanUsername.toLowerCase())) && 
      (!u.password || u.password === pass)
    );

    if (userMatched) {
      if (userMatched.isSuspended) {
        addToast('Akun Dipecat/Suspend', 'Akses Anda ditolak oleh admin karena pelanggaran.', 'warn');
        return false;
      }
      setCurrentUser(userMatched);
      return true;
    }

    // Dynamic Safe On-boarding: If username does not exist at all, auto-register them seamlessly on the fly!
    const usernameExists = users.some(u => u && u.username && u.username.toLowerCase() === cleanUsername.toLowerCase());
    if (!usernameExists) {
      const newUserObj: UserType = {
        id: `usr-${Date.now()}`,
        username: cleanUsername,
        password: pass,
        avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80`,
        isSuspended: false,
        isAdmin: false
      };
      setUsers((prev) => [...prev, newUserObj]);
      setCurrentUser(newUserObj);
      addToast('Akun Otomatis Didirikan 🎉', `Selamat datang! Akun baru "${cleanUsername}" telah dibuat dan masuk secara instant.`, 'success');
      return true;
    }

    return false;
  };

  const handleGoogleLogin = (email: string, displayName: string, avatarUrl: string): boolean => {
    const cleanEmail = email.trim();
    const cleanName = displayName.trim();
    const isOwnerAttempt = cleanEmail.toLowerCase() === 'friiwangyy@gmail.com';
    const finalUsername = isOwnerAttempt ? 'friiwangyy@gmail.com' : cleanName;

    if (isProhibitedUsername(finalUsername, isOwnerAttempt)) {
      addToast('Akses Ditolak', 'Nama dilarang karena merupakan akun pemilik utama!', 'warn');
      return false;
    }

    // Match by email first, then username
    let matchedUser = users.find(u => 
      u && ((u.email && u.email.toLowerCase() === cleanEmail.toLowerCase()) ||
      (u.username && u.username.toLowerCase() === finalUsername.toLowerCase()))
    );

    if (matchedUser) {
      if (matchedUser.isSuspended) {
        addToast('Akun Suspended', 'Akses Anda ditolak oleh admin.', 'warn');
        return false;
      }
      setCurrentUser(matchedUser);
      addToast('Google Login Sukses 🎉', `Selamat datang kembali, ${matchedUser.username}!`, 'success');
      return true;
    }

    // Register dynamically
    const cleanUsername = cleanEmail.split('@')[0];
    const newUserObj: UserType = {
      id: `usr-g-${Date.now()}`,
      username: cleanUsername,
      email: cleanEmail,
      avatarUrl: avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
      isSuspended: false,
      isAdmin: false
    };

    setUsers((prev) => [...prev, newUserObj]);
    setCurrentUser(newUserObj);
    addToast('Google Register Sukses 🎉', `Akun baru Anda ${newUserObj.username} berhasil dibentuk.`, 'success');
    return true;
  };

  const handleRegister = (username: string, pass: string): boolean => {
    const cleanName = username.trim();
    if (isProhibitedUsername(cleanName, false)) {
      addToast('Registrasi Ditolak', 'Nama dilarang karena merupakan nama pemilik utama!', 'warn');
      return false;
    }

    const exists = users.some(u => u && u.username && u.username.toLowerCase() === cleanName.toLowerCase());
    if (exists) return false;

    const newUserObj: UserType = {
      id: `usr-${Date.now()}`,
      username: cleanName,
      password: pass,
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80`,
      isSuspended: false,
      isAdmin: false
    };

    setUsers((prev) => [...prev, newUserObj]);
    setCurrentUser(newUserObj);
    return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('home');
    addToast('Logged Out', 'Sesi login telah dibersihkan secara aman.', 'info');
  };

  const handleUpdateProfile = (updates: { username?: string; password?: string; avatarUrl?: string; wishlist?: string[]; points?: number; pointsHistory?: any[] }) => {
    if (!currentUser) return;

    const hasUsernameChange = typeof updates.username === 'string' && updates.username.toLowerCase() !== currentUser.username.toLowerCase();
    const hasPasswordChange = !!updates.password;

    if (hasUsernameChange && currentUser.lastCredentialChange) {
      const daysSinceChange = (Date.now() - currentUser.lastCredentialChange) / (1000 * 60 * 60 * 24);
      if (daysSinceChange < 7) {
        addToast('Pembaruan Ditolak', `Username/Password hanya dapat diubah 1x dalam 7 hari. (Sisa ${Math.ceil(7 - daysSinceChange)} hari)`, 'warn');
        return;
      }
    }
    
    if (hasUsernameChange && updates.username) {
      if (isProhibitedUsername(updates.username, currentUser.isOwner)) {
        addToast('Pembaruan Gagal', 'Nama telah dipakai atau dilarang menggunakan unsur nama Friiwangyy!', 'warn');
        return;
      }
      const exists = users.some(u => u.username.toLowerCase() === (updates.username || '').toLowerCase() && u.id !== currentUser.id);
      if (exists) {
        addToast('Gagal', 'Username sudah digunakan oleh orang lain.', 'warn');
        return;
      }
    }

    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        const hasCredentialChange = hasUsernameChange || updates.password;
        const newPassword = updates.password ? updates.password : u.password;
        const newLastChange = hasCredentialChange ? Date.now() : u.lastCredentialChange;
        
        const uObj = { 
          ...u, 
          username: updates.username !== undefined ? updates.username : u.username, 
          avatarUrl: updates.avatarUrl !== undefined ? updates.avatarUrl : u.avatarUrl,
          password: newPassword,
          lastCredentialChange: newLastChange,
          wishlist: updates.wishlist !== undefined ? updates.wishlist : u.wishlist,
          points: updates.points !== undefined ? updates.points : u.points,
          pointsHistory: updates.pointsHistory !== undefined ? updates.pointsHistory : u.pointsHistory
        };
        setCurrentUser(uObj);
        
        if (updates.username !== undefined || updates.password !== undefined || updates.avatarUrl !== undefined) {
          if (hasCredentialChange) {
             addToast('Profil Diperbarui', 'Pembaruan berhasil (Batas ganti berikutnya 7 hari lagi).', 'success');
          } else {
             addToast('Profil Diperbarui', 'Data profil diubah.', 'success');
          }
        }
        return uObj;
      }
      return u;
    });
    setUsers(updatedUsers);
  };

  const handleWishlistToggle = (productId: string) => {
    if (!currentUser) {
      addToast('Akses Dibatasi', 'Silakan login terlebih dahulu untuk menyimpan wishlist.', 'warn');
      return;
    }

    const currentWishlist = currentUser.wishlist || [];
    const isAlreadyAdded = currentWishlist.includes(productId);

    let nextWishlist: string[];
    if (isAlreadyAdded) {
      nextWishlist = currentWishlist.filter(id => id !== productId);
      addToast('Wishlist Diupdate', 'Item dihapus dari wishlist.', 'info');
    } else {
      nextWishlist = [...currentWishlist, productId];
      addToast('Wishlist Diupdate 🎉', 'Item sukses disimpan ke wishlist.', 'success');
    }

    handleUpdateProfile({ wishlist: nextWishlist });
  };

  const handleDeleteAccount = (userId: string) => {
    const targetUser = users.find(u => u.id === userId);
    
    if (targetUser && targetUser.isOwner) {
      const activeOwnersCount = users.filter(u => u && u.isOwner).length;
      if (activeOwnersCount <= 1) {
        addToast('Aksi Ditolak', 'Tidak dapat menghapus akun pemilik terakhir toko! Toko Anda butuh minimal 1 Owner.', 'warn');
        return;
      }
    }

    setUsers((prev) => prev.filter(u => u.id !== userId));
    addActionLog('Hapus Akun', `Menghapus akun ${targetUser?.isOwner ? 'Owner' : targetUser?.isAdmin ? 'Admin' : 'User'} secara permanen: "${targetUser?.username || userId}"`);
    
    if (currentUser && currentUser.id === userId) {
      setCurrentUser(null);
      addToast('Akun Dihapus', 'Akun Anda telah berhasil dieliminasi secara permanen.', 'success');
    } else {
      addToast('Akun Dihapus', 'Akun terpilih berhasil dihapus.', 'success');
    }
  };

  // --- CART & ORDER ACTIONS ---
  const handleAddToCart = (product: Product, quantity: number = 1) => {
    const exists = cart.find(item => item.product.id === product.id);
    if (exists) {
      setCart(cart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item));
    } else {
      setCart([...cart, { product, quantity }]);
    }
    addToast('Ditambah ke Keranjang', `${product.name} telah dimasukkan.`, 'success');
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart(cart.map(item => item.product.id === productId ? { ...item, quantity } : item));
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter(item => item.product.id !== productId));
    addToast('Item Dihapus', 'Produk digital dikeluarkan dari keranjang.', 'info');
  };

  const handleApplyVoucher = (voucherCode: string): boolean => {
    const found = vouchers.find(v => v.code.toUpperCase() === voucherCode.toUpperCase());
    if (found) {
      setAppliedVoucher(found);
      addToast('Diskon Diaktifkan!', `Kupon diskon ${found.code} sukses dipasang.`, 'success');
      return true;
    }
    return false;
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    addToast('Voucher Dihapus', 'Diskon dibatalkan dari pembayaran.', 'info');
  };

  const handleBuyNowDirectly = (product: Product, quantity: number = 1) => {
    // Clear existing cart, add this product, and immediately launch checkout modal
    setCart([{ product, quantity }]);
    setCheckoutOpen(true);
  };

  // Triggered when checkout payment succeeds!
  const handlePlaceOrderSuccess = (buyerInfo: { name: string; email: string; whatsapp: string; paymentMethod: string; buyerNote?: string }) => {
    if (cart.length === 0) return;

    // Calculate subtotal and final prices
    const subtotal = cart.reduce((acc, item) => {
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
    
    // Auto Delivery Credentials Simulation matching the active item!
    // Since we support multiple items in cart, we can concatenate their credential templates or pick the first
    const primaryCartItem = cart[0];
    const dispatchDetails = primaryCartItem.product.autoDeliveryValue;

    const orderId = `ORD-2026-X${Math.floor(Date.now() % 100000)}`;

    const newOrder: Order = {
      id: orderId,
      userId: currentUser?.id ?? 'usr-guest',
      userName: buyerInfo.name,
      userEmail: buyerInfo.email,
      userWhatsapp: buyerInfo.whatsapp,
      buyerNote: buyerInfo.buyerNote,
      items: cart.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        productImage: item.product.image,
        price: item.product.discountPrice ?? item.product.price,
        quantity: item.quantity
      })),
      voucherCodeUsed: appliedVoucher?.code,
      discountAmount,
      totalAmount: finalAmount,
      paymentMethod: buyerInfo.paymentMethod as any,
      status: 'Berhasil', // Instantly completed thanks to auto-delivery simulation!
      createdAt: new Date().toLocaleString('id-ID', { hour12: false }) + ' WIB',
      deliveryDetails: {
        credentials: dispatchDetails.credentials,
        link: dispatchDetails.link,
        instructions: dispatchDetails.instructions
      }
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Reward points logic for logged-in user
    if (currentUser && currentUser.id !== 'usr-guest') {
      const pointsEarned = Math.floor(finalAmount / 1000);
      if (pointsEarned > 0) {
        const nextPoints = (currentUser.points || 0) + pointsEarned;
        const newHistory = {
          id: `pts-${Date.now()}`,
          amount: pointsEarned,
          type: 'earn' as const,
          description: `Penerimaan Poin Belanja: ${primaryCartItem.product.name} (${primaryCartItem.quantity}x)`,
          date: new Date().toLocaleDateString('id-ID')
        };
        const nextHistoryList = [newHistory, ...(currentUser.pointsHistory || [])];

        handleUpdateProfile({
          points: nextPoints,
          pointsHistory: nextHistoryList
        });
        
        // Timeout to avoid clashing toast animations
        setTimeout(() => {
          addToast('Poin Mart Ditambah 🎉', `Selamat! Anda meraih +${pointsEarned.toLocaleString('id-ID')} Poin Reward tambahan!`, 'success');
        }, 800);
      }
    }
    
    // Empty Cart
    setCart([]);
    setAppliedVoucher(null);
    setCheckoutOpen(false);
    setCartOpen(false);

    // Push notification list
    addNotification(
      'Pembelian Sukses!',
      `Transaksi ${orderId} lunas. Lisensi digital otomatis terkirim untuk Anda.`,
      'success'
    );

    addToast('Pengiriman Instan Berhasil', 'Akun digital otomatis tercetak di tab Pesanan Saya.', 'success');

    // Route direct to user dashboard checkout list!
    setActiveTab('dashboard');
    setSelectedProduct(null);
  };

  const handleAddReview = (productId: string, rating: number, comment: string) => {
    if (!currentUser) return;

    const updatedProducts = products.map((prod) => {
      if (prod.id === productId) {
        const existingReviews = prod.reviews || [];
        const hasReviewed = existingReviews.some(r => r.userName.toLowerCase() === currentUser.username.toLowerCase());
        
        const newReview = {
          id: `rev-${Date.now()}`,
          userName: currentUser.username,
          avatar: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
          rating,
          date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
          comment,
          isApproved: true, // visible instantly, but editable/moderatable by admins
          userId: currentUser.id
        };

        const nextReviews = hasReviewed 
          ? existingReviews.map(r => r.userName.toLowerCase() === currentUser.username.toLowerCase() ? newReview : r)
          : [newReview, ...existingReviews];

        const approvedReviews = nextReviews.filter(r => r.isApproved !== false);
        const avgRating = approvedReviews.length > 0 
          ? Number((approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length).toFixed(1))
          : rating;

        return {
          ...prod,
          reviews: nextReviews,
          rating: avgRating
        };
      }
      return prod;
    });

    setProducts(updatedProducts);
    addToast('Ulasan Terkirim 🎉', 'Terima kasih atas ulasan murni Anda!', 'success');
  };

  // --- ADMIN FUNCTIONS ---
  const handleAdminAddProduct = (newProd: Product) => {
    setProducts((prev) => [newProd, ...prev]);
    addActionLog('Tambah Produk', `Menambahkan produk baru: "${newProd.name}" di kategori ${newProd.category}`);
  };

  const handleAdminUpdateProduct = (updatedProd: Product) => {
    setProducts(products.map(p => p.id === updatedProd.id ? updatedProd : p));
    addActionLog('Update Produk', `Memperbarui info produk: "${updatedProd.name}"`);
  };

  const handleAdminDeleteProduct = (productId: string) => {
    const deleted = products.find(p => p.id === productId);
    setProducts(products.filter(p => p.id !== productId));
    addActionLog('Hapus Produk', `Menghapus produk digital: "${deleted ? deleted.name : productId}"`);
  };

  const handleAdminUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders(orders.map(o => {
      if (o.id === orderId) {
        // If transitioning to Berhasil, inject the respective product autoDelivery value if missing
        let deliverySpec = o.deliveryDetails;
        if (status === 'Berhasil' && !deliverySpec) {
          const matchingProduct = products.find(p => p.id === o.items[0].productId);
          if (matchingProduct) {
            deliverySpec = {
              credentials: matchingProduct.autoDeliveryValue.credentials,
              link: matchingProduct.autoDeliveryValue.link,
              instructions: matchingProduct.autoDeliveryValue.instructions
            };
          }
        }
        return { ...o, status, deliveryDetails: deliverySpec };
      }
      return o;
    }));
    addActionLog('Update Pesanan', `Mengubah status transaksi ${orderId} menjadi "${status}"`);
  };

  const handleAdminToggleUserSuspend = (userId: string) => {
    const targetUser = users.find(u => u.id === userId);
    const newStatus = targetUser ? !targetUser.isSuspended : false;
    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        const payload = { ...u, isSuspended: !u.isSuspended };
        if (payload.id === currentUser?.id && payload.isSuspended) {
          // auto logout if active user gets suspended
          setTimeout(() => setCurrentUser(null), 100);
        }
        return payload;
      }
      return u;
    });
    setUsers(updatedUsers);
    addActionLog(newStatus ? 'Suspend User' : 'Buka Suspend', `Mengubah status suspend untuk akun "${targetUser?.username || userId}"`);
  };

  const handleAdminAddUser = (newUser: UserType) => {
    if (isProhibitedUsername(newUser.username, newUser.isOwner)) {
      addToast('Aksi Ditolak', 'Nama telah dipakai atau dilarang menggunakan unsur nama Friiwangyy!', 'warn');
      return;
    }
    setUsers((prev) => [...prev, newUser]);
    addActionLog('Tambah User/Admin', `Mendaftarkan staf/user baru: "${newUser.username}" (${newUser.isAdmin ? 'Admin' : 'User'})`);
  };

  const handleAdminUpdateUserPermissions = (userId: string, updates: Partial<UserType>) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;
    
    if (updates.username && isProhibitedUsername(updates.username, targetUser.isOwner || false)) {
      addToast('Aksi Ditolak', 'Nama telah dipakai atau dilarang menggunakan unsur nama Friiwangyy!', 'warn');
      return;
    }

    setUsers(users.map(u => u.id === userId ? { ...u, ...updates } : u));
    // If the updated user is the currently logged-in user, ensure state is updated
    if (currentUser && currentUser.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, ...updates } : null);
    }
    addActionLog('Update User/Hak Akses', `Mengubah rincian atau izin akses staf/user "${targetUser?.username || userId}"`);
  };

  const handleAdminAddVoucher = (newVoucher: Voucher) => {
    setVouchers((prev) => [newVoucher, ...prev]);
    addActionLog('Tambah Voucher', `Membuat kode voucher promo baru: "${newVoucher.code}" (-${newVoucher.discountValue}${newVoucher.discountType === 'percentage' ? '%' : ' IDR'})`);
  };

  const handleAdminDeleteVoucher = (code: string) => {
    setVouchers(vouchers.filter(v => v.code !== code));
    addActionLog('Hapus Voucher', `Menonaktifkan kode voucher: "${code}"`);
  };

  const handleAdminAddBanner = (newBanner: BannerCarousel) => {
    setBanners((prev) => [...prev, newBanner]);
    addActionLog('Tambah Banner', `Memasang banner promo baru di beranda: "${newBanner.title}"`);
  };

  const handleAdminDeleteBanner = (id: string) => {
    const banner = banners.find(b => b.id === id);
    setBanners(banners.filter(b => b.id !== id));
    addActionLog('Hapus Banner', `Mencabut banner promo dari beranda: "${banner ? banner.title : id}"`);
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    // If category IDs/labels have changed, we can check if they were edited and propagate it to products and banners
    const oldCats = appSettings.customCategories || [];
    const newCats = newSettings.customCategories || [];
    
    let updatedProducts = [...products];
    let productsChanged = false;
    
    let updatedBanners = [...banners];
    let bannersChanged = false;

    oldCats.forEach((oldCat, idx) => {
      const newCat = newCats[idx];
      // If the category at this index exists but has a different ID/label
      if (newCat && oldCat.id !== newCat.id) {
        // Renamed! Update all products belonging to the old category ID
        updatedProducts = updatedProducts.map(prod => {
          if (prod.category === oldCat.id) {
            productsChanged = true;
            return { ...prod, category: newCat.id };
          }
          return prod;
        });

        // Update all banners pointing to the old category
        updatedBanners = updatedBanners.map(b => {
          if (b.category === oldCat.id) {
            bannersChanged = true;
            return { ...b, category: newCat.id };
          }
          return b;
        });
      }
    });

    if (productsChanged) {
      setProducts(updatedProducts);
    }
    if (bannersChanged) {
      setBanners(updatedBanners);
    }

    setAppSettings(newSettings);
    addActionLog('Update Settings', 'Memperbarui konfigurasi utama website (Nama, logo, link sosial media, payment methods, atau kategori)');
  };

  const handleHardResetWeb = () => {
    setProducts([]);
    setBanners([]);
    setOrders([]);
    setAppSettings((prev) => ({
      ...prev,
      customCategories: []
    }));
    setActionLogs([]);
    setSelectedCategory('Semua');
    setSelectedProduct(null);
    setCart([]);
    setAppliedVoucher(null);
    addToast('Web Berhasil Ulang Semula', 'Semua item jualan (produk), banner, statistik, dan tab kategori telah dihilangkan total.', 'success');
  };

  // --- RENDERING FILTER LOGIC ---
  const filteredProducts = products.filter((prod) => {
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Semua' || prod.category === selectedCategory;
    const matchesPrice = (prod.discountPrice ?? prod.price) >= priceMin && (prod.discountPrice ?? prod.price) <= priceMax;
    return matchesSearch && matchesCategory && matchesPrice;
  }).sort((a, b) => {
    const priceA = a.discountPrice ?? a.price;
    const priceB = b.discountPrice ?? b.price;
    if (sortOption === 'harga-rendah') return priceA - priceB;
    if (sortOption === 'harga-tinggi') return priceB - priceA;
    if (sortOption === 'terlaris') return b.buyCount - a.buyCount;
    if (sortOption === 'terbaru') return a.id.localeCompare(b.id);
    return b.rating - a.rating; // default: terpopuler/rating rating
  });

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <UserDashboard
          currentUser={currentUser}
          orders={orders}
          products={products}
          onLogin={handleLogin}
          onRegister={handleRegister}
          onLogout={handleLogout}
          onUpdateProfile={handleUpdateProfile}
          onDeleteAccount={handleDeleteAccount}
          onAddToast={(t, m, type) => addToast(t, m, type)}
          onAddToCart={handleAddToCart}
          onGoogleLogin={handleGoogleLogin}
          onAddReview={handleAddReview}
        />
        <Toaster toasts={toasts} onRemove={removeToast} />
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      id="creator-mart-viewport" className="min-h-screen bg-[#F8FAFC]  text-gray-800  font-sans pb-24 md:pb-8 flex flex-col justify-between"
    >
      {/* 1. TOP STICKY FLOATING GLASS NAVBAR (iOS Blur Accent) */}
      <nav id="navbar-main" className="sticky top-0 z-30 glass-effect border-b border-[#D1D1D6]  transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Brand */}
            <div 
              id="brand-logo-clickable"
              onClick={() => { setSelectedProduct(null); setActiveTab('home'); }} 
              className="flex items-center gap-2.5 cursor-pointer"
            >
              {appSettings.logoUrl ? (
                <img src={appSettings.logoUrl} alt={appSettings.appName} className="w-8.5 h-8.5 rounded-lg object-contain" />
              ) : (
                <div className="w-8.5 h-8.5 bg-[#007AFF] rounded-lg flex items-center justify-center text-white font-extrabold shadow-md shadow-blue-500/30 text-xs tracking-tight">
                  {appSettings.appName.substring(0, 2).toUpperCase()}
                </div>
              )}
              <div className="text-left">
                <span className="text-[17px] font-bold tracking-tight text-[#111827] block leading-none">{appSettings.appName}</span>
                <span className="text-[8.5px] text-[#007AFF] font-extrabold leading-none block mt-0.5 tracking-wider uppercase">PREMIUM DIGITAL</span>
              </div>
            </div>

            {/* Desktop Center Menu Links */}
            <div className="hidden md:flex items-center gap-6 text-[13px] font-semibold text-[#6B7280]">
              <button 
                id="menu-nav-home"
                onClick={() => { setSelectedProduct(null); setActiveTab('home'); }} 
                className={`transition ${activeTab === 'home' ? 'text-[#007AFF]' : 'text-[#6B7280] hover:text-[#111827]'}`}
              >
                Beranda
              </button>
              <button 
                id="menu-nav-presets"
                onClick={() => { setSelectedProduct(null); setActiveTab('presets'); }} 
                className={`transition ${activeTab === 'presets' ? 'text-[#007AFF]' : 'text-[#6B7280] hover:text-[#111827]'}`}
              >
                Presets
              </button>
              <button 
                id="menu-nav-request-edit"
                onClick={() => { setSelectedProduct(null); setActiveTab('request-edit'); }} 
                className={`transition ${activeTab === 'request-edit' ? 'text-[#007AFF]' : 'text-[#6B7280] hover:text-[#111827]'}`}
              >
                Request Edit
              </button>
              <button 
                id="menu-nav-shop"
                onClick={() => { setSelectedProduct(null); setActiveTab('shop'); }} 
                className={`transition ${activeTab === 'shop' ? 'text-[#007AFF]' : 'text-[#6B7280] hover:text-[#111827]'}`}
              >
                Katalog Produk
              </button>
              <button 
                id="menu-nav-chat"
                onClick={() => { setSelectedProduct(null); setActiveTab('chat'); }} 
                className={`transition flex items-center gap-1 ${activeTab === 'chat' ? 'text-[#007AFF]' : 'text-[#6B7280] hover:text-[#111827]'}`}
              >
                Komunitas
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
              </button>
              <button 
                id="menu-nav-ai"
                onClick={() => { setSelectedProduct(null); setActiveTab('ai'); }} 
                className={`transition ${activeTab === 'ai' ? 'text-[#007AFF]' : 'text-[#6B7280] hover:text-[#111827]'}`}
              >
                AI Premium
              </button>
              <button 
                id="menu-nav-topup"
                onClick={() => { setSelectedProduct(null); setActiveTab('topup'); }} 
                className={`transition ${activeTab === 'topup' ? 'text-[#007AFF]' : 'text-[#6B7280] hover:text-[#111827]'}`}
              >
                Top Up Game
              </button>
              <button 
                id="menu-nav-help"
                onClick={() => { setSelectedProduct(null); setActiveTab('help'); }} 
                className={`transition ${activeTab === 'help' ? 'text-[#007AFF]' : 'text-[#6B7280] hover:text-[#111827]'}`}
              >
                Bantuan
              </button>
              {currentUser?.isAdmin && (
                <button 
                  id="menu-nav-admin"
                  onClick={() => { setSelectedProduct(null); setActiveTab('admin'); }} 
                  className={`px-2 py-1 bg-red-50 text-red-500 text-[10px] font-extrabold rounded-lg hover:bg-red-100 transition ${activeTab === 'admin' ? 'border border-red-500' : ''}`}
                >
                  Admin Panel
                </button>
              )}
            </div>

            {/* Right Quick Actions (Cart, Notifications, Profile) */}
            <div className="flex items-center gap-3">
              

              {/* Cart Toggle */}
              <button
                id="btn-nav-cart"
                onClick={() => setCartOpen(true)}
                className="p-2 text-[#6B7280] hover:text-gray-800 rounded-full hover:bg-gray-150 transition relative"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartItemsCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center animate-bounce">
                    {cartItemsCount}
                  </span>
                )}
              </button>

              {/* Push bell trigger */}
              <button
                id="btn-nav-bell"
                onClick={() => setNotifOpen(true)}
                className="p-2 text-[#6B7280] hover:text-gray-800 rounded-full hover:bg-gray-150 transition relative"
              >
                <Bell className="w-5 h-5" />
                {notifications.some(n => !n.isRead) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#007AFF] rounded-full"></span>
                )}
              </button>

              {/* Account profile menu link desktop */}
              <button
                id="btn-nav-profile"
                onClick={() => { setSelectedProduct(null); setActiveTab('dashboard'); }}
                className="p-1 px-2 border border-gray-100 bg-gray-50 hover:border-gray-250 rounded-xl transition flex items-center gap-1.5 font-semibold text-xs text-gray-700"
              >
                <User className="w-4 h-4 text-gray-400" />
                <span className="hidden sm:inline max-w-[80px] truncate">
                  {currentUser ? currentUser.username : 'Masuk'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 2. DYNAMIC MAIN AREA CONTENT (Body Canvas) */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        <AnimatePresence mode="wait">
          {/* Reroute to Single Product Details if deep link is active */}
          {selectedProduct ? (
            <div className="bg-white/50 backdrop-blur-md rounded-3xl p-6 border border-gray-100">
              <ProductDetail
                product={selectedProduct}
                relatedProducts={products.filter((p) => p.category === selectedProduct.category && p.id !== selectedProduct.id)}
                onBack={() => setSelectedProduct(null)}
                onAddToCart={(prod, qty) => handleAddToCart(prod, qty)}
                onBuyNow={(prod, qty) => handleBuyNowDirectly(prod, qty)}
                onProductClick={(p) => setSelectedProduct(p)}
                isWishlisted={currentUser ? (currentUser.wishlist || []).includes(selectedProduct.id) : false}
                onWishlistToggle={() => handleWishlistToggle(selectedProduct.id)}
              />
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {/* --- VIEW: HOME SCREEN --- */}
              {activeTab === 'home' && (
                <div id="view-home" className="space-y-8">
                  {/* Marketing Slide Sliders */}
                  <Hero 
                    banners={banners} 
                    appName={appSettings.appName}
                    onActionClick={(category) => {
                      if (category) {
                        setSelectedCategory(category as any);
                      }
                      setActiveTab('shop');
                    }} 
                  />

                  {/* Kategori Populer Row Selection */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-left">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight text-[#111827] ">Kategori Terpopuler</h3>
                        <p className="text-[10px] text-[#6B7280] ">Pilih spesialisasi produk digital rujukan Anda</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                      {(appSettings.customCategories || []).map((cat) => (
                        <div
                          key={cat.id}
                          id={`cat-badge-${cat.id}`}
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            setActiveTab('shop');
                          }}
                          className={`p-4 border rounded-[22px] cursor-pointer text-center space-y-1.5 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xs ${
                            selectedCategory === cat.id ? 'border-[#007AFF] bg-[#007AFF]/5 text-[#007AFF] font-semibold' : 'bg-white  border-slate-200  text-[#111827] '
                          }`}
                        >
                          <span className="text-xl inline-block" role="img" aria-label={cat.label}>
                            {cat.icon}
                          </span>
                          <span className="block text-[11px] font-bold truncate">
                            {cat.id}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Promo & Diskon Hari Ini */}
                  <div className="space-y-4">
                    <div className="text-left">
                      <h3 className="text-lg font-bold tracking-tight text-[#111827] ">Promo Kilat Hari Ini</h3>
                      <p className="text-[10px] text-red-500 font-bold animate-pulse uppercase">Diskon Terganas Terbatas & Garansi Aman</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {products.filter(p => p.isPromoToday).slice(0, 4).map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onClick={() => setSelectedProduct(product)}
                          onAddToCart={() => handleAddToCart(product)}
                          isWishlisted={currentUser ? (currentUser.wishlist || []).includes(product.id) : false}
                          onWishlistToggle={() => handleWishlistToggle(product.id)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Produk Terlaris Grid layout */}
                  <div className="space-y-4">
                    <div className="text-left flex justify-between items-end">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight text-[#111827] ">Produk Terlaris</h3>
                        <p className="text-[10px] text-[#6B7280] ">Software & voucher dengan volume tertinggi diunduh pembeli</p>
                      </div>
                      <button
                        id="btn-view-all-best"
                        onClick={() => { setSelectedCategory('Semua'); setSortOption('terlaris'); setActiveTab('shop'); }}
                        className="text-xs text-[#007AFF] font-bold hover:underline flex items-center gap-0.5"
                      >
                        Lihat Semua <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {products.filter(p => p.isBestSeller).slice(0, 4).map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onClick={() => setSelectedProduct(product)}
                          onAddToCart={() => handleAddToCart(product)}
                          isWishlisted={currentUser ? (currentUser.wishlist || []).includes(product.id) : false}
                          onWishlistToggle={() => handleWishlistToggle(product.id)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Keunggulan CreatorMart Bento Grid */}
                  <div className="space-y-4 pt-4 border-t border-[#D1D1D6] ">
                    <div className="text-center">
                      <h3 className="text-lg font-bold tracking-tight text-[#111827] ">Kenapa Harus CreatorMart?</h3>
                      <p className="text-xs text-[#6B7280] ">Jaminan standard pelayanan pasar digital modern premium teraman.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left pt-2">
                      <div className="bg-white  p-6 rounded-[24px] border border-slate-200  space-y-3 shadow-xs">
                        <div className="w-10 h-10 bg-[#007AFF]/10 text-[#007AFF] rounded-xl flex items-center justify-center text-base font-bold">
                          ⚡
                        </div>
                        <h4 className="font-bold text-sm text-[#111827] ">Sistem Auto Delivery</h4>
                        <p className="text-[11.5px] text-[#6B7280]  leading-relaxed">
                          Tidak perlu menunggu berjam-jam. Begitu proses validasi e-wallet QRIS selesai, akun atau serial key langsung tercetak detik itu juga.
                        </p>
                      </div>

                      <div className="bg-white  p-6 rounded-[24px] border border-slate-200  space-y-3 shadow-xs">
                        <div className="w-10 h-10 bg-green-500/10 text-green-600 rounded-xl flex items-center justify-center text-base font-bold">
                          🛡️
                        </div>
                        <h4 className="font-bold text-sm text-[#111827] ">Garansi Penuh 30 Hari</h4>
                        <p className="text-[11.5px] text-[#6B7280]  leading-relaxed">
                          Kehilangan premium sebelum masa habis? Admin kami akan mengganti / me-refund penuh dana tanpa berbelit-belit.
                        </p>
                      </div>

                      <div className="bg-white  p-6 rounded-[24px] border border-slate-200  space-y-3 shadow-xs">
                        <div className="w-10 h-10 bg-purple-500/10 text-purple-600 rounded-xl flex items-center justify-center text-base font-bold">
                          🤝
                        </div>
                        <h4 className="font-bold text-sm text-[#111827] ">Metode Bayar Fleksibel</h4>
                        <p className="text-[11.5px] text-[#6B7280]  leading-relaxed">
                          Mendukung pembayaran digital GoPay, DANA, OVO, ShopeePay hingga Virtual Account Bank utama di Indonesia.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Testimonial Slider Grid view */}
                  <div className="space-y-4 pt-4">
                    <div className="text-center">
                      <h3 className="text-lg font-bold tracking-tight text-[#111827] ">Apa Kata Pelanggan Kami?</h3>
                      <p className="text-xs text-[#6B7280] ">Lebih dari 40,000+ akun premium berhasil didistribusikan secara aman.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 text-left">
                      {TESTIMONIALS.map((test, idx) => (
                        <div key={idx} className="bg-white  p-5 rounded-[22px] border border-slate-200  flex flex-col justify-between space-y-3 shadow-xs">
                          <p className="text-[11.5px] italic text-[#111827]  leading-relaxed">
                            "{test.comment}"
                          </p>
                          <div className="flex items-center gap-2">
                            <img 
                              src={test.avatar} 
                              alt={test.name} 
                              className="w-8 h-8 rounded-full object-cover" 
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <h5 className="font-bold text-[11px] text-[#111827] ">{test.name}</h5>
                              <div className="flex gap-0.5">
                                {Array.from({ length: test.stars }).map((_, i) => (
                                  <Star key={i} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* FAQ Accordion list */}
                  <div className="space-y-4 pt-4 max-w-4xl mx-auto">
                    <div className="text-center">
                      <h3 className="text-lg font-bold tracking-tight text-[#111827] ">Informasi & Bantuan Umum</h3>
                      <p className="text-xs text-[#6B7280] ">Semua yang perlu Anda ketahui sebelum membeli barang digital.</p>
                    </div>

                    <div className="space-y-3 pt-2 text-left">
                      {FAQ_ITEMS.map((faq, index) => (
                        <details 
                          key={index} 
                          className="group bg-white  p-5 rounded-[22px] border border-slate-200  [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-xs"
                        >
                          <summary className="flex items-center justify-between text-xs font-bold text-[#111827] ">
                            <span>{faq.question}</span>
                            <span className="transition group-open:-rotate-180">
                              ▼
                            </span>
                          </summary>
                          <p className="text-[11px] text-[#6B7280]  mt-2 leading-relaxed">
                            {faq.answer}
                          </p>
                        </details>
                      ))}
                    </div>
                  </div>

                  {/* Modern aesthetic mini newsletter banner */}
                  <div className="p-8 bg-gradient-to-br from-[#007AFF] to-[#0056B3] rounded-[32px] text-left text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-sm">
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-sm sm:text-base">Mulai Berlangganan Instant Sekarang?</h4>
                      <p className="text-[11.5px] text-blue-50/90 font-medium">Dapatkan update software diskon kilat, promo top up, dan bot premium dari kami.</p>
                    </div>
                    <button
                      id="btn-news-shop"
                      onClick={() => { setSelectedCategory('Semua'); setActiveTab('shop'); }}
                      className="px-6 py-3 bg-white text-[#007AFF] font-bold text-xs rounded-2xl hover:bg-opacity-95 shrink-0 transition shadow-lg shrink-0"
                    >
                      Buka Katalog Belanja
                    </button>
                  </div>
                </div>
              )}

              {/* --- VIEW: CATALOG SHOP & PRODUCT FILTER --- */}
              {(activeTab === 'shop' || activeTab === 'ai' || activeTab === 'topup') && (
                <div id="view-shop" className="space-y-6 pb-32">
                  {/* Sync tab clicks to quick categories */}
                  {(() => {
                    if (activeTab === 'ai' && selectedCategory !== 'AI Premium') {
                      setSelectedCategory('AI Premium');
                    } else if (activeTab === 'topup' && selectedCategory !== 'Top Up Game') {
                      setSelectedCategory('Top Up Game');
                    }
                  })()}

                  <div className="text-left space-y-1">
                    <h2 className="text-xl font-bold tracking-tight text-[#111827] uppercase">Katalog Produk Premium</h2>
                    <p className="text-[11px] text-[#6B7280]">Temukan barang digital berlisensi original standard iOS.</p>
                  </div>

                  {/* Filter & Search Bar widgets card */}
                  <div className="bg-white  p-6 shadow-sm border border-slate-100  flex flex-col gap-5 text-[#111827] ">
                    <div className="flex flex-col md:flex-row gap-3">
                      {/* Search Input */}
                      <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400 " />
                        <input
                          id="search-input-box"
                          type="text"
                          placeholder="Ketik produk premium e.g. chatgpt, netflix, mlbb..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-100  border border-slate-200  rounded-full focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs font-semibold text-[#111827]  placeholder:text-slate-400 "
                        />
                      </div>

                      {/* Sorting filter options */}
                      <div className="w-full md:w-52">
                        <select
                          id="select-shop-sort"
                          value={sortOption}
                          onChange={(e) => setSortOption(e.target.value as any)}
                          className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-full focus:outline-none font-semibold text-xs text-[#111827]"
                        >
                          <option value="terpopuler">Terpopuler (Rating)</option>
                          <option value="terlaris">Terlaris (Sold)</option>
                          <option value="terbaru">Terbaru</option>
                          <option value="harga-rendah">Harga Terendah</option>
                          <option value="harga-tinggi">Harga Tertinggi</option>
                        </select>
                      </div>
                    </div>

                    {/* Filter categories segment */}
                    <div className="space-y-3">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Kategori:</span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          id="filter-cat-all"
                          onClick={() => setSelectedCategory('Semua')}
                          className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold transition-all duration-200 ${
                            selectedCategory === 'Semua' 
                              ? 'bg-[#007AFF] text-white shadow-lg shadow-blue-500/20' 
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          Semua Produk
                        </button>
                        {(appSettings.customCategories || []).map((cat) => (
                          <button
                            key={cat.id}
                            id={`filter-cat-${cat.id}`}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold transition-all duration-200 ${
                              selectedCategory === cat.id 
                                ? 'bg-[#007AFF] text-white shadow-lg shadow-blue-500/20' 
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {cat.id}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Price Range Slider & Options Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      <div className="space-y-3">
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>Rentang Batas:</span>
                          <span className="font-extrabold text-[#007AFF]">
                            Rp {priceMin.toLocaleString('id-ID')} - Rp {priceMax.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="2000000"
                          step="10000"
                          value={priceMax}
                          onChange={(e) => setPriceMax(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none accent-blue-600"
                        />
                      </div>
                      
                      <div className="space-y-3">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Pilih Rentang:</span>
                        <div className="space-y-2">
                          {[
                            { value: 'under-50k', label: 'Hemat Kantong (<50k)' },
                            { value: '50k-150k', label: 'Standar Hemat (50-150k)' },
                            { value: 'above-500k', label: 'Premium (>500k)' }
                          ].map((opt) => (
                            <label key={opt.value} className="flex items-center gap-3 cursor-pointer group">
                              <input 
                                type="radio" 
                                name="price-range" 
                                className="w-5 h-5 accent-blue-600 appearance-none border border-slate-300 rounded-full checked:bg-[#007AFF] checked:ring-2 checked:ring-blue-100 transition-all"
                                onChange={() => { /* Logic would go here if needed */ }}
                              />
                              <span className="text-[11px] text-slate-700 group-hover:text-[#007AFF] transition-colors">{opt.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Active filtered products view */}
                  {filteredProducts.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center text-gray-400 space-y-2 border border-gray-100 block">
                      <Compass className="w-8 h-8 mx-auto opacity-30" />
                      <p className="text-xs font-semibold">Produk digital yang Anda cari tidak ditemukan.</p>
                      <button
                        id="btn-reset-filters"
                        onClick={() => { setSearchQuery(''); setSelectedCategory('Semua'); setPriceMax(2000000); }}
                        className="mt-2 text-xs text-[#007AFF] font-bold hover:underline"
                      >
                        Reset Semua Filter
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {filteredProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onClick={() => setSelectedProduct(product)}
                          onAddToCart={() => handleAddToCart(product)}
                          isWishlisted={currentUser ? (currentUser.wishlist || []).includes(product.id) : false}
                          onWishlistToggle={() => handleWishlistToggle(product.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* --- VIEW: ACCOUNT DASHBOARD MY LOGS --- */}
              {activeTab === 'dashboard' && (
                <div id="view-dashboard" className="space-y-4">
                  <UserDashboard
                    currentUser={currentUser}
                    orders={orders}
                    products={products}
                    onLogin={handleLogin}
                    onRegister={handleRegister}
                    onLogout={handleLogout}
                    onUpdateProfile={handleUpdateProfile}
                    onDeleteAccount={handleDeleteAccount}
                    onAddToast={(t, m, type) => addToast(t, m, type)}
                    onAddToCart={handleAddToCart}
                    onGoogleLogin={handleGoogleLogin}
                    onAddReview={handleAddReview}
                  />
                </div>
              )}

              {/* --- VIEW: HELP ASSSISTANT --- */}
              {activeTab === 'help' && (
                <div id="view-help" className="max-w-3xl mx-auto bg-white rounded-3xl border border-gray-150 p-6 md:p-8 space-y-6 text-left shadow-xs">
                  <div className="border-b border-gray-100 pb-4 space-y-1.5">
                    <h3 className="text-xl font-bold text-[#111827] tracking-tight flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-[#007AFF]" /> Pusat Bantuan & Manual Refund
                    </h3>
                    <p className="text-xs text-gray-400">Temukan panduan praktis transaksi digital, lisensi kaitan e-mail, dan perlindungan garansi.</p>
                  </div>

                  {/* Faq Items list */}
                  <div className="space-y-4">
                    {FAQ_ITEMS.map((faq, index) => (
                      <div key={index} className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                        <h5 className="font-bold text-xs text-[#2C2C2E] mb-1.5 flex gap-1.5 items-center">
                          <CheckCircle2 className="w-4 h-4 text-[#007AFF] shrink-0" /> {faq.question}
                        </h5>
                        <p className="text-[11px] text-[#6B7280] leading-relaxed pl-5.5">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="p-5 bg-blue-50/50 rounded-3xl border border-blue-100/50 space-y-4">
                    <div className="space-y-0.5">
                      <h4 className="font-bold text-xs text-[#007AFF] block">Butuh Kontak Personal Bantuan Teknis?</h4>
                      <p className="text-[11px] text-[#A2A2A7]">Petugas CreatorMart V1.5 akan merespons langsung chat bantuan WhatsApp Anda.</p>
                    </div>

                    <div className="flex gap-3">
                      <a 
                        id="help-whatsapp-link"
                        href="https://wa.me/6281234567890" 
                        target="_blank" 
                        rel="noreferrer"
                        className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
                      >
                        WhatsApp Support Chat
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* --- VIEW: CHAT GROUP --- */}
              {activeTab === 'chat' && (
                <div id="view-chat" className="space-y-4">
                  <div className="text-left space-y-1 md:text-center md:pb-4">
                    <h2 className="text-2xl font-extrabold tracking-tight text-[#111827]">Komunitas & Ruang Diskusi</h2>
                    <p className="text-xs text-[#6B7280]">Berjejaring, minta rekomendasi produk, atau komunikasi tim eksklusif.</p>
                  </div>
                  <GroupChat currentUser={currentUser} onAddToast={addToast} />
                </div>
              )}

              {/* --- VIEW: PRESET MARKETPLACE --- */}
              {activeTab === 'presets' && (
                <div id="view-presets" className="space-y-4">
                  <PresetMarketplace />
                </div>
              )}

              {/* --- VIEW: REQUEST EDIT --- */}
              {activeTab === 'request-edit' && (
                <div id="view-request-edit" className="space-y-4">
                  <RequestEdit />
                </div>
              )}

              {/* --- VIEW: ADMIN DASHBOARD PANEL --- */}
              {activeTab === 'admin' && currentUser?.isAdmin && (
                <div id="view-admin" className="space-y-4">
                  <AdminDashboard
                    products={products}
                    orders={orders}
                    users={users}
                    vouchers={vouchers}
                    banners={banners}
                    appSettings={appSettings}
                    onUpdateSettings={handleUpdateSettings}
                    actionLogs={actionLogs}
                    onAddProduct={handleAdminAddProduct}
                    onUpdateProduct={handleAdminUpdateProduct}
                    onDeleteProduct={handleAdminDeleteProduct}
                    onUpdateOrderStatus={handleAdminUpdateOrderStatus}
                    onToggleUserSuspend={handleAdminToggleUserSuspend}
                    onAddVoucher={handleAdminAddVoucher}
                    onDeleteVoucher={handleAdminDeleteVoucher}
                    onAddBanner={handleAdminAddBanner}
                    onDeleteBanner={handleAdminDeleteBanner}
                    onAddToast={(t, m, type) => addToast(t, m, type)}
                    currentUser={currentUser}
                    onAddUser={handleAdminAddUser}
                    onUpdateUserPermissions={handleAdminUpdateUserPermissions}
                    onChangeCurrentUser={setCurrentUser}
                    onHardResetWeb={handleHardResetWeb}
                    onDeleteAccount={handleDeleteAccount}
                  />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. PERSISTENT FLOATING LIVE CHAT TRIGGERS */}
      <LiveChat appSettings={appSettings} />

      {/* 4. PERSISTENT SYSTEM OVERLAYS (Cart slider, Push center, Toasts) */}
      <AnimatePresence>
        {cartOpen && (
          <CartDrawer
            isOpen={cartOpen}
            onClose={() => setCartOpen(false)}
            cartItems={cart}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveFromCart}
            vouchers={vouchers}
            appliedVoucher={appliedVoucher}
            onApplyVoucher={handleApplyVoucher}
            onRemoveVoucher={handleRemoveVoucher}
            onCheckout={() => {
              setCartOpen(false);
              setCheckoutOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {checkoutOpen && (
          <CheckoutModal
            isOpen={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            cartItems={cart}
            appliedVoucher={appliedVoucher}
            appSettings={appSettings}
            onPlaceOrder={handlePlaceOrderSuccess}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notifOpen && (
          <NotificationCenter
            notifications={notifications}
            isOpen={notifOpen}
            onClose={() => setNotifOpen(false)}
            onMarkAsRead={(id) => {
              setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
            }}
            onClearAll={() => {
              setNotifications([]);
              addToast('Notifikasi Dihapus', 'Semua log pesan dibersihkan.', 'info');
            }}
          />
        )}
      </AnimatePresence>

      {/* Floater stack of alert toasts */}
      <Toaster toasts={toasts} onRemove={removeToast} />

      {/* 5. ACTIVE FLOATING TAB BAR FOR MOBILE COMPATIBILITY (iOS Bottom Bar Standard - Liquid Glass) */}
      <div id="mobile-tab-bar" className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white/80 backdrop-blur-xl border border-white/50 shadow-lg py-3 z-50 rounded-full flex justify-around items-center px-4">
        <button
          id="m-nav-home"
          onClick={() => { setSelectedProduct(null); setActiveTab('home'); }}
          className={`flex flex-col items-center justify-center transition-all duration-300 ${
            activeTab === 'home' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Home className="w-6 h-6" />
          <span className={`text-[10px] mt-1 font-bold ${activeTab === 'home' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''}`}>Beranda</span>
        </button>

        <button
          id="m-nav-presets"
          onClick={() => { setSelectedProduct(null); setActiveTab('presets'); }}
          className={`flex flex-col items-center justify-center transition-all duration-300 ${
            activeTab === 'presets' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Compass className="w-6 h-6" />
          <span className={`text-[10px] mt-1 font-bold ${activeTab === 'presets' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''}`}>Presets</span>
        </button>

        <button
          id="m-nav-request-edit"
          onClick={() => { setSelectedProduct(null); setActiveTab('request-edit'); }}
          className={`flex flex-col items-center justify-center transition-all duration-300 ${
            activeTab === 'request-edit' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Sparkles className="w-6 h-6" />
          <span className={`text-[10px] mt-1 font-bold ${activeTab === 'request-edit' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''}`}>Edit</span>
        </button>

        <button
          id="m-nav-shop"
          onClick={() => { setSelectedProduct(null); setActiveTab('shop'); }}
          className={`flex flex-col items-center justify-center transition-all duration-300 ${
            activeTab === 'shop' || activeTab === 'ai' || activeTab === 'topup' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <ShoppingBag className="w-6 h-6" />
          <span className={`text-[10px] mt-1 font-bold ${activeTab === 'shop' || activeTab === 'ai' || activeTab === 'topup' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''}`}>Katalog</span>
        </button>

        <button
          id="m-nav-chat"
          onClick={() => { setSelectedProduct(null); setActiveTab('chat'); }}
          className={`flex flex-col items-center justify-center transition-all duration-300 ${
            activeTab === 'chat' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <div className="relative">
            <MessageSquare className="w-6 h-6" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          </div>
          <span className={`text-[10px] mt-1 font-bold ${activeTab === 'chat' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''}`}>Komunitas</span>
        </button>

        {currentUser?.isAdmin && !(appSettings.hiddenMenus?.includes('admin')) && (
          <button
            id="m-nav-admin"
            onClick={() => { setSelectedProduct(null); setActiveTab('admin'); }}
            className={`flex flex-col items-center justify-center transition-all duration-300 ${
              activeTab === 'admin' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Settings className="w-6 h-6" />
            <span className={`text-[10px] mt-1 font-bold ${activeTab === 'admin' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''}`}>Admin</span>
          </button>
        )}

        {!(appSettings.hiddenMenus?.includes('help')) && (
        <button
          id="m-nav-help"
          onClick={() => { setSelectedProduct(null); setActiveTab('help'); }}
          className={`flex flex-col items-center justify-center transition-all duration-300 ${
            activeTab === 'help' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <HelpCircle className="w-6 h-6" />
          <span className={`text-[10px] mt-1 font-bold ${activeTab === 'help' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''}`}>Bantuan</span>
        </button>
        )}

        {!(appSettings.hiddenMenus?.includes('dashboard')) && (
        <button
          id="m-nav-dashboard"
          onClick={() => { setSelectedProduct(null); setActiveTab('dashboard'); }}
          className={`flex flex-col items-center justify-center transition-all duration-300 ${
            activeTab === 'dashboard' ? 'text-[#007AFF]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <User className="w-6 h-6" />
          <span className={`text-[10px] mt-1 font-bold ${activeTab === 'dashboard' ? 'bg-[#007AFF]/10 px-2 rounded-full' : ''}`}>Profil</span>
        </button>
        )}
      </div>

      {/* 6. SYSTEM FOOTER */}
      <footer id="footer-main" className="bg-white  text-gray-950  border-t border-gray-150  py-8 px-4 sm:px-6 lg:px-8 mt-12 text-left">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {appSettings.logoUrl ? (
                <img src={appSettings.logoUrl} alt={appSettings.appName} className="w-8 h-8 rounded-lg object-contain" />
              ) : (
                <div className="w-8 h-8 bg-[#007AFF] text-white flex items-center justify-center font-extrabold rounded-lg">
                  {appSettings.appName.substring(0, 2).toUpperCase()}
                </div>
              )}
              <h4 className="font-extrabold text-sm text-gray-950  uppercase">{appSettings.appName}</h4>
            </div>
            <p className="text-[11px] text-[#6B7280]  leading-relaxed max-w-xs">
              Platform marketplace digital premium terpercaya. Menyediakan lisensi orisinal, top up instant, akun premium shared legal bergaransi seumur sebulan penuh.
            </p>
          </div>

          <div className="space-y-2">
            <h5 className="font-bold text-xs text-gray-800  uppercase tracking-widest">Pusat Belanja</h5>
            <ul className="space-y-1.5 text-xs text-[#6B7280] ">
              {(appSettings.customCategories || []).slice(0, 4).map((cat) => (
                <li key={`foot-${cat.id}`} onClick={() => { setSelectedCategory(cat.id); setActiveTab('shop'); }} className="hover:text-[#007AFF]  cursor-pointer">{cat.label}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h5 className="font-bold text-xs text-gray-800  uppercase tracking-widest">Informasi Hukum</h5>
            <ul className="space-y-1.5 text-xs text-[#6B7280] ">
              <li onClick={() => addToast('Kebijakan Privasi', 'Kebijakan privasi disesuaikan dengan aturan PDP Indonesia.', 'info')} className="hover:text-[#007AFF]  cursor-pointer">Kebijakan Privasi</li>
              <li onClick={() => addToast('Syarat & Ketentuan', 'Persyaratan layanan rujukan lisensi.', 'info')} className="hover:text-[#007AFF]  cursor-pointer">Syarat & Ketentuan</li>
              <li onClick={() => addToast('Kebijakan Pengembalian', 'Dana kembali penuh 1x24 jam seandainya akun mati.', 'info')} className="hover:text-[#007AFF]  cursor-pointer">Kebijakan Pengembalian</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h5 className="font-bold text-xs text-gray-800  uppercase tracking-widest">Ikuti {appSettings.appName}</h5>
            <div className="flex gap-2 flex-wrap text-xs">
              {appSettings.socialLinks?.tiktok && (
                <a href={appSettings.socialLinks.tiktok} target="_blank" rel="noreferrer" className="px-2.5 py-1 bg-gray-50  border border-gray-150  rounded-lg hover:text-[#007AFF] ">TikTok</a>
              )}
              {appSettings.socialLinks?.instagram && (
                <a href={appSettings.socialLinks.instagram} target="_blank" rel="noreferrer" className="px-2.5 py-1 bg-gray-50  border border-gray-150  rounded-lg hover:text-[#007AFF] ">Instagram</a>
              )}
              {appSettings.socialLinks?.youtube && (
                <a href={appSettings.socialLinks.youtube} target="_blank" rel="noreferrer" className="px-2.5 py-1 bg-gray-50  border border-gray-150  rounded-lg hover:text-[#007AFF] ">YouTube</a>
              )}
              {appSettings.socialLinks?.telegram && (
                <a href={appSettings.socialLinks.telegram} target="_blank" rel="noreferrer" className="px-2.5 py-1 bg-gray-50  border border-gray-150  rounded-lg hover:text-[#007AFF] ">Telegram</a>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-gray-150  text-center text-[10.5px] text-[#A2A2A7] ">
          <p>© 2026 {appSettings.appName}. Hak Cipta Dilindungi Undang-Undang. Designed with iOS standards.</p>
        </div>
        <Toaster toasts={toasts} onRemove={removeToast} />
      </footer>
      </motion.div>
  );
}
