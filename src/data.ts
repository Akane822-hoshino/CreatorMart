import { Product, ProductCategory, Voucher, BannerCarousel } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  // AI PREMIUM
  {
    id: 'ai-chatgpt-plus',
    name: 'ChatGPT Plus Premium 1 Bulan (Shared)',
    sellerName: 'Admin CreatorMart',
    category: 'AI Premium',
    price: 350000,
    discountPrice: 145000,
    rating: 4.9,
    buyCount: 1248,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #10a37f 0%, #056149 100%)',
    description: 'Dapatkan akses prioritas ke GPT-4o, GPT-4, serta fitur pembuatan gambar DALL-E, analisis data canggih, dan respon super cepat tanpa limitasi versi gratis. Berlangganan resmi via shared akun bergaransi penuh.',
    usageGuide: '1. Kami akan mengirimkan email dan password login di halaman Pesanan Saya.\n2. Buka situs chatgpt.com atau aplikasi resmi iOS/Android.\n3. Masukkan kredensial yang diberikan.\n4. Gunakan profil yang sudah disediakan secara bijak dan jangan mengubah password akun.',
    faqs: [
      { question: 'Apakah akun ini bergaransi?', answer: 'Ya, garansi penuh selama 30 hari. Jika terjadi logout atau premium mati sebelum sebulan, hubungi Customer Support kami untuk penukaran akun baru.' },
      { question: 'Apakah ini akun privat?', answer: 'Ini adalah akun Shared Akun yang digunakan bersama beberapa pengguna terpilih dengan profil terpisah agar hemat biaya.' }
    ],
    reviews: [
      { id: 'rev-1', userName: 'Andi Wijaya', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60', rating: 5, date: '12 Juni 2026', comment: 'Prosesnya instan! Setelah checkout langsung dapet email pass-nya. Langsung meluncur nyobain gpt-4o.' },
      { id: 'rev-2', userName: 'Devi Kartika', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60', rating: 4, date: '10 Juni 2026', comment: 'Sangat membantu buat ngetik artikel, lancar jaya no gpt-limit.' }
    ],
    isBestSeller: true,
    isPromoToday: true,
    autoDeliveryValue: {
      type: 'credentials',
      credentials: 'gpt_pro_acc_102@creatomart.my | CM_gptrulesv29',
      instructions: 'Silakan gunakan login ChatGPT. Harap patuhi aturan dengan tidak mengganti password.'
    }
  },
  {
    id: 'ai-midjourney-pro',
    name: 'Midjourney AI Standard Plan Berlangganan',
    sellerName: 'Admin CreatorMart',
    category: 'AI Premium',
    price: 480000,
    discountPrice: 220000,
    rating: 4.8,
    buyCount: 843,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #6366f1 0%, #312e81 100%)',
    description: 'Bebaskan daya imajinasi kreatifmu dengan generator gambar berbasis AI terbaik dunia sekarang. Dilengkapi mode Relax Generation tanpa limitasi dan mode Fast GPU 15 jam per bulan.',
    usageGuide: '1. Akun berupa akun Discord terintegrasi Midjourney Pro.\n2. Login ke Discord menggunakan web/aplikasi.\n3. Masuk ke server Midjourney atau ketik bot directly di sandbox chat pribadi.',
    faqs: [
      { question: 'Dapatkah saya menggunakan bot pribadi?', answer: 'Tentu saja! Anda bisa memasukkan bot Midjourney ke server Discord pribadi Anda dan generate karya sepuasnya secara terprivasi.' }
    ],
    reviews: [
      { id: 'rev-3', userName: 'Budi Santoso', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=60', rating: 5, date: '14 Juni 2026', comment: 'Gambar jadinya super realistis, detailnya mantap buat project 3D saya!' }
    ],
    isNewArrival: true,
    autoDeliveryValue: {
      type: 'credentials',
      credentials: 'mid_acc_dis_44@creatomart.my | CM_midjourneyStudio',
      instructions: 'Login Discord menggunakan kredensial tersebut, lalu buka DM bot Midjourney.'
    }
  },
  {
    id: 'ai-claude-pro',
    name: 'Claude 3.5 Sonnet Pro - Akses Akun 30 Hari',
    sellerName: 'Admin CreatorMart',
    category: 'AI Premium',
    price: 320000,
    discountPrice: 155000,
    rating: 4.9,
    buyCount: 520,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #d97706 0%, #7c2d12 100%)',
    description: 'Nikmati kemampuan analisis coding terhebat di dunia melalui Claude 3.5 Sonnet. Model ini jauh lebih cerdas, memahami konteks panjang hingga 200k token, dan dilengkapi Projects Features.',
    usageGuide: '1. Buka claude.ai/login.\n2. Masukkan email dan mintalah kode OTP rujukan kami (hubungi live chat secara instan atau gunakan OTP reader link di instruksi).\n3. Nikmati asisten virtual paling cerdas.',
    faqs: [
      { question: 'Bagaimana cara dapet kode OTP login Claude?', answer: 'Kredensial kami menyertakan link khusus bypass OTP generator yang memunculkan kode konfirmasi secara real-time saat Anda klik.' }
    ],
    reviews: [
      { id: 'rev-4', userName: 'Yuda Permana', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=60', rating: 5, date: '15 Juni 2026', comment: 'Asli Claude 3.5 Sonnet jago banget bikin coding React TypeScript. Worth it parah!' }
    ],
    autoDeliveryValue: {
      type: 'link',
      link: 'https://creatomart.my/otp-claim?key=claude-90291',
      instructions: 'Login claude.ai dengan email: claude_premium_99@outlook.com. Buka link tersebut untuk klaim OTP kapan saja saat login.'
    }
  },

  // STREAMING PREMIUM
  {
    id: 'stream-netflix-4k',
    name: 'Netflix Premium UHD 4K - 1 Bulan VIP Profile',
    sellerName: 'Admin CreatorMart',
    category: 'Streaming Premium',
    price: 186000,
    discountPrice: 42000,
    rating: 5.0,
    buyCount: 4509,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #e50914 0%, #560205 100%)',
    description: 'Nonton film, drama korea, & anime box-office bebas iklan kualitas paling jernih Ultra HD 4K. Kategori Shared Profile VIP dilengkapi PIN personal eksklusif agar histori tontonan tidak tercampur.',
    usageGuide: '1. Gunakan email: net_sub_992@gmail.com dan sandi.\n2. Klik profil bernama USER-4 dan masukkan PIN rujukan.\n3. Jangan mengutak-atik setting akun atau profil milik orang lain.',
    faqs: [
      { question: 'Apakah bisa digunakan di Android TV?', answer: 'Bisa, ganti koneksi perangkat sesuai aturan profile agar aman tanpa deteksi block sharing rumah.' }
    ],
    reviews: [
      { id: 'rev-5', userName: 'Siska Amelia', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=60', rating: 5, date: '13 Juni 2026', comment: 'Dapet PIN profil sendiri, nonton drakor jadi ga keganggu orang lain. Mantulll.' }
    ],
    isBestSeller: true,
    isPromoToday: true,
    autoDeliveryValue: {
      type: 'credentials',
      credentials: 'net_sub_992@gmail.com | pass: netvips2026 | Profile: USER-4 | PIN: 9024',
      instructions: 'Silakan login di netflix.com, pastikan masuk ke profil USER-4 dan gunakan PIN sandi.'
    }
  },
  {
    id: 'stream-spotify',
    name: 'Spotify Premium Individual - 3 Bulan Garansi',
    sellerName: 'Admin CreatorMart',
    category: 'Streaming Premium',
    price: 150000,
    discountPrice: 59000,
    rating: 4.8,
    buyCount: 3102,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #1db954 0%, #0d5225 100%)',
    description: 'Dengarkan lagu hits favoritmu secara offline tanpa jeda iklan. Kualitas audio paling tinggi 320kbps. Paket ini legal berupa aktivasi family plan ke akun pribadi Anda.',
    usageGuide: '1. Kami akan mengirimkan link undangan keluarga beserta alamat rujukan.\n2. Klik link tersebut saat login ke akun Spotify pribadi Anda.\n3. Masukkan alamat persis sesuai info instruksi.',
    faqs: [
      { question: 'Apakah data playlist saya akan hilang?', answer: 'Sama sekali tidak! Ini adalah upgrade status premium di akun Anda yang sudah ada, sehingga playlist, lagu favorit, dll tetap tersimpan aman.' }
    ],
    reviews: [
      { id: 'rev-6', userName: 'Reza Fahlevi', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60', rating: 5, date: '09 Juni 2026', comment: 'Aktivasi langsung masuk hitungan menit. Sekarang udah bisa dengerin lagu flac-quality di mobil.' }
    ],
    autoDeliveryValue: {
      type: 'link',
      link: 'https://spoti.fi/invite-creatomart-family-291',
      instructions: 'Gunakan Link Undangan tersebut. Alamat rujukan: Jl. Sudirman No 12, Jakarta Selatan, 10210.'
    }
  },

  // APLIKASI PREMIUM
  {
    id: 'app-canva-pro',
    name: 'Canva Pro Lifetime Creative Class Edu',
    category: 'Aplikasi Premium',
    price: 99000,
    discountPrice: 25000,
    rating: 4.9,
    buyCount: 5690,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #00c4cc 0%, #7d2ae8 100%)',
    description: 'Akses ratusan ribu template premium, stock photo premium, font eksklusif, background remover instan pintar, dan resize sekali klik untuk konten sosial media professional.',
    usageGuide: '1. Klik link bergabung tim yang kami kirimkan.\n2. Login ke akun Canva biasa Anda.\n3. Ganti switch menu tim ke "Creative Class" dan Anda langsung Premium!',
    faqs: [
      { question: 'Apakah aman untuk desain komersial?', answer: 'Sangat aman dan berlisensi komersial penuh langsung dari platform Canva.' }
    ],
    reviews: [
      { id: 'rev-7', userName: 'Amira Rahma', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=60', rating: 5, date: '12 Juni 2026', comment: 'Murah banget cuma Rp25k bisa dapet Canva Pro buat edit konten Instagram olshop saya!' }
    ],
    isBestSeller: true,
    autoDeliveryValue: {
      type: 'link',
      link: 'https://canva.com/brand/join?invite=creator-mart-premium-team-access',
      instructions: 'Gunakan link undangan resmi Canva ini untuk otomatis bergabung ke tim premium berlisensi kami.'
    }
  },
  {
    id: 'app-youtube-premium',
    name: 'YouTube Premium No-Ads 4 Bulan Resmi',
    category: 'Aplikasi Premium',
    price: 240000,
    discountPrice: 65000,
    rating: 4.8,
    buyCount: 2201,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #ff0000 0%, #800000 100%)',
    description: 'Nonton YouTube sepuasnya tanpa iklan, putar video di background HP, dengarkan YouTube Music premium secara penuh, offline unduh video resolusi tinggi.',
    usageGuide: '1. Kirim email Google Anda atau klik link gabung Premium Family Link yang tertera di detail pesanan.\n2. Aktivasi resmi tanpa root/mod app.',
    faqs: [],
    reviews: [],
    autoDeliveryValue: {
      type: 'link',
      link: 'https://g.co/youtube-family-invite-creatomart-039',
      instructions: 'Buka link undangan Google Family YouTube Premium ini dengan akun Gmail Anda.'
    }
  },

  // AKUN GAME
  {
    id: 'game-acc-mlbb-mythic',
    name: 'Akun Mobile Legends Mythical Glory Max Emblem',
    category: 'Akun Game',
    price: 1500000,
    discountPrice: 850000,
    rating: 4.7,
    buyCount: 142,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #f59e0b 0%, #1e3a8a 100%)',
    description: 'Spek Akun Sultan ID: Rank Mythical Glory, Hero Unlocked 110/124, Skin Collector Gusion, 3 Epic Limited, Lightborn Alucard, KOF Chou. Emblem Max Level 60 lengkap.',
    usageGuide: '1. Kami menyertakan Akun Moonton lengkap beserta email akses pemulihan.\n2. Login ke game MLBB -> Login Akun Moonton.\n3. Segera kaitkan ke Akun sosial media pribadi Anda dan ganti password sandi Moonton.',
    faqs: [
      { question: 'Apakah aman dari hackback?', answer: 'Kemungkinan hackback 0%. Kami menyediakan garansi keamanan akun seumur hidup dengan perjanjian tanda tangan digital bermaterai admin.' }
    ],
    reviews: [
      { id: 'rev-8', userName: 'Gamer Sejati', avatar: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=100&auto=format&fit=crop&q=60', rating: 5, date: '01 Juni 2026', comment: 'Beneran sesuai deskripsi, skin Gusion collector ada. Top markotop!' }
    ],
    isNewArrival: true,
    autoDeliveryValue: {
      type: 'credentials',
      credentials: 'MLMoonton_Sultan@outlook.com | pass: MoontonSultan2026 | Recovery Email: sul_rec@outlook.com',
      instructions: 'Kredensial login Moonton MLBB. Disarankan ganti email pemulihan langsung setelah login berhasil.'
    }
  },
  {
    id: 'game-acc-genshin-ar55',
    name: 'Genshin Impact AR 55 - Furina C2 + Sign, Naheeda',
    category: 'Akun Game',
    price: 850000,
    discountPrice: 420000,
    rating: 4.8,
    buyCount: 89,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #38bdf8 0%, #0369a1 100%)',
    description: 'Spesifikasi Akun HoYoverse: AR 55 Server Asia, B5 Karakter: Furina C2 + signature weapon Splendor of Tranquil Waters, Nahida, Zhongli, Raiden Shogun, Diluc C3. Primogems sisa 4,200.',
    usageGuide: '1. Gunakan Username HoYoverse yang diberikan.\n2. Masuk ke Genshin Impact -> Ganti email kaitan ke milik Anda melalui web account.hoyoverse.com.',
    faqs: [],
    reviews: [],
    autoDeliveryValue: {
      type: 'credentials',
      credentials: 'UserHoyoverse: furi_gardener_9 | Pass: genshinfuri224 | Linked Email: furi_99@gmail.com',
      instructions: 'Login melalui website account.hoyoverse.com untuk mengganti email utama yang berpindah tangan.'
    }
  },

  // TOP UP GAME
  {
    id: 'topup-mlbb-86',
    name: 'Top Up MLBB 86 Diamonds - Kirim Instan',
    category: 'Top Up Game',
    price: 25000,
    discountPrice: 19500,
    rating: 4.9,
    buyCount: 15403,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #4f46e5 0%, #1e1b4b 100%)',
    description: 'Top up diamond murah tercepat se-Indonesia. Proses pengiriman otomatis berjalan 1-3 detik setelah status pembayaran transfer divalidasi sistem bank kami.',
    usageGuide: '1. Masukkan User ID dan Zone ID Anda di kolom catatan/WhatsApp saat checkout pembelian.\n2. Contoh form: 12345678 (2014).\n3. Diamond akan otomatis bertambah langsung ke game MLBB Anda.',
    faqs: [
      { question: 'Berapa lama prosesnya?', answer: 'Proses isi ulang top-up game kami bersifat otomatis tanpa admin manual, berdurasi sekitar 1 - 5 detik setelah sistem menerima pembayaran Anda secara otomatis.' }
    ],
    reviews: [
      { id: 'rev-9', userName: 'Alucard Main', avatar: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&auto=format&fit=crop&q=60', rating: 5, date: '15 Juni 2026', comment: 'Beneran kilat bos, ga nyampe 5 detik diamond udah masuk game. Bisa gacha langsung.' }
    ],
    isPromoToday: true,
    autoDeliveryValue: {
      type: 'code',
      credentials: 'SISTEM_TOPUP_AUTO: MLBB-86-DIAMONDS-SUCCESS',
      instructions: 'Pesanan top up diproses langsung ke API Moonton. Silakan periksa Diamond game Anda.'
    }
  },

  // VPN PREMIUM
  {
    id: 'vpn-nordvpn-1yr',
    name: 'NordVPN Premium Unlimited Devices - 1 Tahun',
    category: 'VPN Premium',
    price: 360000,
    discountPrice: 89000,
    rating: 4.8,
    buyCount: 928,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #4682b4 0%, #141b29 100%)',
    description: 'Lindungi privasi internet berselancar Anda secara global. Server super cepat tersebar di 60 negara, cocok untuk membuka block streaming film luar, gaming minim lag.',
    usageGuide: '1. Buka aplikasi NordVPN di PC/Mac/iOS/Android.\n2. Gunakan Detail Login yang diberikan.\n3. Jangan mengaktifkan verifikasi tambahan apa pun di dalam profil.',
    faqs: [],
    reviews: [],
    isPromoToday: true,
    autoDeliveryValue: {
      type: 'credentials',
      credentials: 'nordvpn_pro112@outlook.com | pass: NordSecure2026',
      instructions: 'Gunakan login ini di aplikasi resmi NordVPN.'
    }
  },
  {
    id: 'vpn-express-30d',
    name: 'ExpressVPN Premium Ultra Speed - 30 Hari Full',
    category: 'VPN Premium',
    price: 180000,
    discountPrice: 39000,
    rating: 4.9,
    buyCount: 1540,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #dc2626 0%, #450a0a 100%)',
    description: 'VPN legendaris tercepat dengan enkripsi militer. Akses tak terbatas di setiap server premium di dunia. Garansi lancar bebas block / error connect.',
    usageGuide: '1. Masukkan kode aktivasi premium yang kami sediakan langsung di panel depan aplikasi ExpressVPN.\n2. Login instant tanpa email password.',
    faqs: [],
    reviews: [],
    autoDeliveryValue: {
      type: 'code',
      credentials: 'EH8X-GKYZ-MLPD-4R99-S2PQ',
      instructions: 'Masukkan Activation Code di atas pada aplikasi desktop atau mobile ExpressVPN.'
    }
  },

  // PRODUK DIGITAL LAINNYA
  {
    id: 'other-win11-key',
    name: 'Windows 11 Pro Retail License Key Original',
    category: 'Produk Digital Lainnya',
    price: 450000,
    discountPrice: 45000,
    rating: 4.9,
    buyCount: 4239,
    stockStatus: 'Ready Stock',
    image: 'linear-gradient(135deg, #0078d4 0%, #002c5c 100%)',
    description: 'Lisensi Key Lisensi Windows 11 Professional Retail Original bergaransi seumur hidup. Dapat didaftarkan langsung ke akun Microsoft pribadi, upgrade gratis dari Win 11 Home.',
    usageGuide: '1. Masuk ke Settings laptop -> System -> Activation -> Change Product Key.\n2. Ketik serial key berisikan 25 digit yang tertera di panel ini.\n3. Tekan Activate dan pastikan laptop terkoneksi WiFi saat proses aktivasi.',
    faqs: [
      { question: 'Apakah lisensi ini permanen?', answer: 'Ya, lisensi berjenis Retail KMS original permanen seumur hidup. Kunci bisa dipindahkan jika ganti motherboard PC.' }
    ],
    reviews: [
      { id: 'rev-10', userName: 'Agus Salim', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&auto=format&fit=crop&q=60', rating: 5, date: '11 Juni 2026', comment: 'Langsung aktif permanen di laptop baru asus saya. Ga perlu pake krack-krack lagi, murah meriah!' }
    ],
    isBestSeller: true,
    autoDeliveryValue: {
      type: 'code',
      credentials: 'W11P-RETAIL-K929B-H34XY-6XG89',
      instructions: 'Silakan gunakan serial key original ini untuk aktivasi Windows 11 Pro Anda.'
    }
  }
];

export const INITIAL_VOUCHERS: Voucher[] = [
  {
    code: 'CREATOR2026',
    discountType: 'percentage',
    discountValue: 15,
    minPurchase: 50000,
    description: 'Diskon 15% untuk semua jenis software & bot AI, minimal belanja Rp 50.000.'
  },
  {
    code: 'GAMESERU',
    discountType: 'percentage',
    discountValue: 10,
    minPurchase: 100000,
    description: 'Potongan 10% khusus kategori Game, Akun, dan Top Up Game.'
  },
  {
    code: 'HEMATMARTA',
    discountType: 'fixed',
    discountValue: 20000,
    minPurchase: 75000,
    description: 'Potongan langsung Rp 20.000 untuk minimal belanja Rp 75.000.'
  },
  {
    code: 'DISKONKILAT',
    discountType: 'fixed',
    discountValue: 10000,
    minPurchase: 20000,
    description: 'Gunakan voucher promo kilat untuk potongan Rp 10.000 tanpa syarat rumit!'
  }
];

export const HERO_BANNERS: BannerCarousel[] = [
  {
    id: 'banner-1',
    title: 'Marketplace Produk Digital Terpercaya',
    subtitle: 'Solusi lengkap langganan software AI premium, voucher game, VPN, dan akun digital original murah bergaransi penuh.',
    image: 'linear-gradient(135deg, #007AFF 0%, #0040DD 100%)',
    actionText: 'Belanja Aplikasi',
    category: 'Aplikasi Premium'
  },
  {
    id: 'banner-2',
    title: 'Tingkatkan Produktivitas bersama AI Pro',
    subtitle: 'Akses instan ChatGPT Plus resmi, Claude 3.5 Sonnet, & Midjourney Studio tanpa ribet daftar kartu kredit asing.',
    image: 'linear-gradient(135deg, #10a37f 0%, #1e3a8a 100%)',
    actionText: 'Akses AI Premium',
    category: 'AI Premium'
  },
  {
    id: 'banner-3',
    title: 'Top Up Game Ekstra Instan 3 Detik',
    subtitle: 'Isi ulang diamond, koin, kail, dan genesis crystal favorit Anda otomatis jam berapapun diskon hingga 25%!',
    image: 'linear-gradient(135deg, #7d2ae8 0%, #111827 100%)',
    actionText: 'Top Up Game Now',
    category: 'Top Up Game'
  }
];

export const FAQ_ITEMS = [
  {
    question: 'Bagaimana sistem pengiriman pesanan (Auto Delivery) berfungsi?',
    answer: 'Semua pesanan produk digital berupa akun, lisensi key, link join email, atau kode akses dikirimkan SECARA OTOMATIS setelah pembayaran Anda divalidasi sistem. Anda dapat melihat kredensial tersebut langsung di tab "Pesanan Saya" di halaman dashboard user.'
  },
  {
    question: 'Metode pembayaran apa saja yang didukung?',
    answer: 'Kami mendukung berbagai skema pembayaran otomatis instan: QRIS universal (bisa di-scan dengan GoPay, ShopeePay, Dana, OVO, LinkAja, dan mobile banking apa saja), dompet digital e-wallet langsung (DANA, OVO, GOPAY, ShopeePay), serta Transfer Virtual Account Bank terkemuka.'
  },
  {
    question: 'Bagaimana jika akun premium terkena masalah atau logout?',
    answer: 'Setiap produk digital dilindungi oleh Garansi Resmi sesuai jangka waktu paket (e.g. 30 hari penuh untuk paket sebulan). Jika ada gangguan login, Anda bisa menekan tombol Live Chat di pojok kanan bawah untuk dilayani agen kami secara real-time.'
  },
  {
    question: 'Apakah produk yang dijual legal?',
    answer: 'Ya, seluruh produk kami 100% didapatkan secara legal melalui program diskon agency, partner resmi developer, developer license, atau sistem sharing legal original yang ramah lingkungan.'
  },
  {
    question: 'Berapa lama proses refund jika produk bermasalah?',
    answer: 'Kami mengutamakan kepuasan Anda. Jika produk tidak dapat bekerja dikarenakan sistem developer kami & tim tidak dapat memberikan produk pengganti yang setara dalam 1x24 jam, dana Anda akan di-refund penuh 100% ke saldo e-wallet Anda.'
  }
];

export const TESTIMONIALS = [
  {
    name: 'Raffi Ahmad',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=60',
    stars: 5,
    comment: 'Luar biasa cepat! Habis transfer langsung muncul password Netflix & ChatGPT pro-nya. Ga cuma murah tapi pelayanannya mirip standar premium.'
  },
  {
    name: 'Nabila Syakieb',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=60',
    stars: 5,
    comment: 'Bantu banget buat materi video editing di Canva Pro dan asisten AI Midjourney. Gaperlu pusing nolak bayar pke credit card internasional lagi.'
  },
  {
    name: 'Kevin Sanjaya',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60',
    stars: 5,
    comment: 'Top up Diamond Mobile Legend cuma hitungan detik langsung dapet email pemberitahuan sukses. Emang toko top-up andalan mabar.'
  },
  {
    name: 'Citra Kirana',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=60',
    stars: 5,
    comment: 'Baru pertama kali beli VPN Express premium di sini, langsung dapet serial keynya dan dipake lancar. Support bantuannya ramah banget lewat WA.'
  }
];
