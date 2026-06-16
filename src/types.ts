export type ProductCategory = string;

export interface ProductReview {
  id: string;
  userName: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
  isApproved?: boolean;
  userId?: string;
}

export interface ProductFAQ {
  question: string;
  answer: string;
}

export interface Product {
  id: string;
  name: string;
  sellerName: string; // Added property
  category: ProductCategory;
  price: number;
  discountPrice?: number; // Price after discount, if any
  rating: number;
  buyCount: number;
  stockStatus: 'Ready Stock' | 'Stok Habis' | 'Pre-Order';
  image: string; // URL/SVG/Gradient representation
  description: string;
  usageGuide: string; // Markdown/text instructions
  faqs: ProductFAQ[];
  reviews: ProductReview[];
  isBestSeller?: boolean;
  isPromoToday?: boolean;
  isNewArrival?: boolean;
  // Delivery properties for automated digital dispatch
  autoDeliveryValue: {
    type: 'account' | 'code' | 'link' | 'credentials';
    credentials?: string; // e.g. "email:password" or "K7D2-X9P1-LK88"
    link?: string; // e.g. download or claim URL
    instructions?: string;
  };
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Voucher {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchase?: number;
  description: string;
}

export interface SocialLinks {
  tiktok: string;
  instagram: string;
  youtube: string;
  telegram: string;
  whatsapp?: string;
  telegramSupport?: string;
}

export interface PaymentMethods {
  dana: string;
  gopay: string;
  ovo: string;
  qrisUrl: string;
  bankTransfer: string;
}

export interface CustomCategory {
  id: string;
  label: string;
  icon: string;
}

export interface AppSettings {
  logoUrl: string | null;
  appName: string;
  paymentMethods: PaymentMethods;
  socialLinks: SocialLinks;
  customCategories: CustomCategory[];
  enablePrankNotifications?: boolean;
  enableBuyerNotes?: boolean;
  buyerNotesPlaceholder?: string;
  hiddenMenus?: string[];
}

export interface User {
  id: string;
  username: string;
  password?: string;
  email?: string;
  whatsapp?: string;
  avatarUrl: string;
  isSuspended: boolean;
  isAdmin: boolean;
  isOwner?: boolean;
  adminPermissions?: {
    stats?: boolean;
    products?: boolean;
    orders?: boolean;
    users?: boolean;
    vouchers?: boolean;
    banners?: boolean;
  };
  lastCredentialChange?: number;
  points?: number;
  pointsHistory?: { id: string; amount: number; type: 'earn' | 'redeem'; description: string; date: string }[];
  wishlist?: string[];
}

export type OrderStatus = 'Menunggu Pembayaran' | 'Diproses' | 'Berhasil' | 'Dibatalkan';

export interface Order {
  id: string; // e.g. ORD-2026-XXXXX
  userId: string;
  userName: string;
  userEmail: string;
  userWhatsapp: string;
  items: {
    productId: string;
    productName: string;
    productImage: string;
    price: number;
    quantity: number;
  }[];
  voucherCodeUsed?: string;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: 'QRIS' | 'DANA' | 'OVO' | 'GOPAY' | 'SHOPEEPAY' | 'TRANSFER_BANK';
  status: OrderStatus;
  createdAt: string;
  deliveryDetails?: {
    credentials?: string;
    link?: string;
    instructions?: string;
  };
  buyerNote?: string;
}

export interface BannerCarousel {
  id: string;
  title: string;
  subtitle: string;
  image: string; // background gradient or direct image
  actionText: string;
  category?: ProductCategory;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: 'success' | 'info' | 'promo';
}

export interface AdminActionLog {
  id: string;
  adminName: string;
  action: string;
  details: string;
  timestamp: string;
}
