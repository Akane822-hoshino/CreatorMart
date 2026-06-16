import React, { useState, useEffect, useRef } from 'react';
import { Send, Image as ImageIcon, Link as LinkIcon, ShieldCheck, Globe, Trash2, Camera } from 'lucide-react';
import { User } from '../types';

interface Message {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  imageUrl?: string;
  linkUrl?: string;
  timestamp: string;
}

interface GroupChatProps {
  currentUser: User | null;
  onAddToast: (title: string, message: string, type: 'success' | 'info' | 'warn') => void;
}

const PRANK_BOTS = [
  { name: 'Sultan_Kemayoran 👑', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80' },
  { name: 'Admin_Galak 🛠️', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80' },
  { name: 'Anak_Warkop_Pratama', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80' },
  { name: 'Mbak_Bungkus_Aja', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80' },
  { name: 'Kang_Bakso_Intel 📡', avatar: 'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=100&auto=format&fit=crop&q=80' },
  { name: 'Raja_Refund_69 🚫', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80' }
];

const PRANK_TEMPLATES = [
  "Mimin, ChatGPT Premium-nya kok bisa jawab soal fisika saya malah pakai resep opor ayam? Tapi hasil ujiannya dapet A sih! 😂",
  "BARU BELI MLBB DIAMONDS 10 LAKH LANGSUNG DAPAT SKIN EXCLUSIVE! SELLER TERBAIK SE-KEMAYORAN!",
  "⚠️ WARNING: User 'Raja_Refund_69' diblokir 99 tahun karena nekat bayar checkout pake koin Timezone.",
  "Mbak, Canva Pro lifetime-nya kok isinya template surat yasin sama undangan aqiqah semua ya??",
  "Siapa tadi yang beli Netflix UHD tapi dipake nonton di tv cembung?? Gambarnya jadi 3GP hitam putih!",
  "Mending beli NordVPN disini buat nonton film misteri luar negeri, atau buat ngebobol Wifi mikrotik tetangga?",
  "Beli Spotify Family, pas diputar lagunya malah sholawatan semua. Kuping langsung adem!",
  "Apakah software Windows 11 disini dijamin halal bro? Kuatir antivirusnya malah baca doa tolak bala pas kena trojan.",
  "Mimin kok respon orderan secepat flash sih? Jangan-jangan mimin robot dari masa depan?? 🤖"
];

const PRELOADED_PRANKS: Message[] = [
  {
    id: 'msg-pre-1',
    roomId: 'global',
    senderId: 'prank-bot-1',
    senderName: 'Sultan_Kemayoran 👑',
    senderAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    text: 'Guys, gua baru borong 50 akun Netflix Premium di CreatorMart buat dibagiin ke RT sebelah. Legit abis!',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString()
  },
  {
    id: 'msg-pre-2',
    roomId: 'global',
    senderId: 'prank-bot-2',
    senderName: 'Admin_Galak 🛠️',
    senderAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    text: 'Makasih Sultan! Kurangi borong berlebihan ya, stok hosting Canva Pro hampir ludes disapu reseller.',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString()
  },
  {
    id: 'msg-pre-3',
    roomId: 'global',
    senderId: 'prank-bot-3',
    senderName: 'Anak_Warkop_Pratama',
    senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    text: 'Canva Pro-nya mantap bet dah! Baru bikin pamflet jualan es teh poci, langsung kliatan kayak aesthetic Starbucks.',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString()
  }
];

export default function GroupChat({ currentUser, onAddToast }: GroupChatProps) {
  const [activeRoom, setActiveRoom] = useState<'global' | 'admin'>('global');
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [inputImage, setInputImage] = useState('');
  const [inputLink, setInputLink] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [prankEnabled, setPrankEnabled] = useState(true);
  
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('cm_chats');
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      setMessages(PRELOADED_PRANKS);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cm_chats', JSON.stringify(messages));
    if (messagesContainerRef.current) {
      // Direct local scroll assignment ensures only the message container scrolls down
      // and prevents the root window viewport from bouncing/glitching downwards.
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, activeRoom]);

  useEffect(() => {
    if (!prankEnabled || activeRoom !== 'global') return;

    const interval = setInterval(() => {
      const randomBot = PRANK_BOTS[Math.floor(Math.random() * PRANK_BOTS.length)];
      const randomMsg = PRANK_TEMPLATES[Math.floor(Math.random() * PRANK_TEMPLATES.length)];
      
      const newMsg: Message = {
        id: `msg-prank-${Date.now()}`,
        roomId: 'global',
        senderId: `prank-${randomBot.name}`,
        senderName: randomBot.name,
        senderAvatar: randomBot.avatar,
        text: randomMsg,
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => {
        const updated = [...prev, newMsg];
        if (updated.length > 50) return updated.slice(updated.length - 50);
        return updated;
      });

      onAddToast('Prank Global Chat 🎭', `${randomBot.name}: "${randomMsg.substring(0, 30)}..."`, 'info');
    }, 15000);

    return () => clearInterval(interval);
  }, [prankEnabled, activeRoom]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) {
        onAddToast('File Terlalu Besar', 'Maksimal ukuran foto adalah 1MB.', 'warn');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setInputImage(reader.result);
          onAddToast('Lampiran Dimuat 🎉', 'Foto siap meluncur bersama pesan.', 'success');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onAddToast('Akses Ditolak', 'Silakan login terlebih dahulu untuk mengirim pesan.', 'warn');
      return;
    }

    if (!inputText.trim() && !inputImage && !inputLink) return;

    if (activeRoom === 'admin' && !(currentUser.isAdmin || currentUser.isOwner)) {
      onAddToast('Akses Ditolak', 'Grup ini khusus Owner & Admin.', 'warn');
      return;
    }

    const isGlobal = activeRoom === 'global';

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      roomId: activeRoom,
      senderId: currentUser.id,
      senderName: currentUser.username,
      senderAvatar: currentUser.avatarUrl,
      text: inputText.trim(),
      // Securely purge any media/link urls for global room posts to maintain text/emoji-only constraints
      imageUrl: isGlobal ? undefined : (inputImage.trim() || undefined),
      linkUrl: isGlobal ? undefined : (inputLink.trim() || undefined),
      timestamp: new Date().toISOString()
    };

    setMessages([...messages, newMsg]);
    setInputText('');
    setInputImage('');
    setInputLink('');
    setShowAttachMenu(false);
  };

  const currentRoomMsgs = messages.filter(m => m.roomId === activeRoom);

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-[#D1D1D6] shadow-sm overflow-hidden flex flex-col h-[75vh]">
      {/* Header Room Selection */}
      <div className="flex border-b border-[#E5E5EA]">
        <button
          onClick={() => setActiveRoom('global')}
          className={`flex-1 py-4 flex items-center justify-center gap-2 font-bold text-sm transition ${
            activeRoom === 'global' ? 'bg-[#007AFF]/10 text-[#007AFF] border-b-2 border-[#007AFF]' : 'bg-[#F8FAFC] text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Globe className="w-4 h-4" /> Global Lounge
        </button>
        <button
          onClick={() => {
            if (!currentUser?.isAdmin && !currentUser?.isOwner) {
              onAddToast('Dilarang Membuka', 'Hanya Admin & Owner yang bisa membuka ruang privat ini.', 'warn');
              return;
            }
            setActiveRoom('admin');
          }}
          className={`flex-1 py-4 flex items-center justify-center gap-2 font-bold text-sm transition ${
            activeRoom === 'admin' ? 'bg-[#007AFF]/10 text-[#007AFF] border-b-2 border-[#007AFF]' : 'bg-[#F8FAFC] text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" /> Admin HQ
        </button>
      </div>

      <div className="p-4 bg-[#F8FAFC] text-center border-b border-[#E5E5EA]">
        <p className="text-[11px] text-[#6B7280] font-medium">
          {activeRoom === 'global' 
            ? 'Grup terbuka untuk semua member saling berdiskusi dan berbagi info.'
            : 'Ruang rahasia (End-to-End Encrypted) khusus kolaborasi Owner dan Tim Admin.'}
        </p>
      </div>

      {activeRoom === 'global' && (
        <div className="bg-amber-100/60 border-b border-amber-200 px-4 py-2.5 flex flex-wrap gap-2 items-center justify-between">
          <div className="flex items-center gap-1.5 text-amber-900 text-xs font-semibold">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${prankEnabled ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${prankEnabled ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
            </span>
            <span>Simulasi Prank Global Chat:</span>
            <span className={prankEnabled ? 'text-emerald-700 font-bold' : 'text-red-600 font-bold'}>
              {prankEnabled ? 'Aktif (Berjalan)' : 'Mati'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-toggle-prank-chat"
              type="button"
              onClick={() => {
                setPrankEnabled(!prankEnabled);
                onAddToast(
                  prankEnabled ? 'Prank Chat Dihentikan' : 'Prank Chat Diaktifkan',
                  prankEnabled ? 'Simulasi pesan otomatis para bot dinonaktifkan.' : 'Para bot global lounge mulai berdiskusi gokil kembali!',
                  'info'
                );
              }}
              className={`px-3 py-1 rounded-full text-[10px] font-bold transition cursor-pointer ${
                prankEnabled ? 'bg-amber-600 text-white hover:bg-amber-700 shadow-xs' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {prankEnabled ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
            <button
              id="btn-trigger-instant-prank"
              type="button"
              onClick={() => {
                const templatesKejutan = [
                  { bot: PRANK_BOTS[0], text: "Woi guys ada promo flash buy 1 gratis 10 gak sih?? Pengen beli netflix sekalian buat tetangga sekampung!" },
                  { bot: PRANK_BOTS[1], text: "Gak ada Sultan! Jangan serakah bro, entar database tagihan e-wallet kita overload! 😂" },
                  { bot: PRANK_BOTS[4], text: "Hati-hati pak sultan, tadi saya cek laporannya ada yang beli voucher game tapi dipake buat bayar utang mendoan." }
                ];
                
                templatesKejutan.forEach((item, index) => {
                  setTimeout(() => {
                    const newMsg: Message = {
                      id: `msg-prank-kejutan-${Date.now()}-${index}`,
                      roomId: 'global',
                      senderId: `prank-kejutan-${item.bot.name}`,
                      senderName: item.bot.name,
                      senderAvatar: item.bot.avatar,
                      text: item.text,
                      timestamp: new Date().toISOString()
                    };
                    setMessages(prev => {
                      const updated = [...prev, newMsg];
                      if (updated.length > 50) return updated.slice(updated.length - 50);
                      return updated;
                    });
                  }, index * 1200);
                });
                onAddToast('Prank Kejutan Diminta 🎭', 'Simulasi serunya saling sahut obrolan bot bergulir!', 'success');
              }}
              className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-full text-[10px] font-bold transition flex items-center gap-1 cursor-pointer shadow-sm"
            >
              🎭 Triger Dialog Gila!
            </button>
          </div>
        </div>
      )}

      {/* Messages View */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-white">
        {currentRoomMsgs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#6B7280]">
            <Globe className="w-12 h-12 mb-3 opacity-20" />
            <p className="text-xs font-semibold">Belum ada percakapan disini.</p>
            <p className="text-[10px]">Jadilah yang pertama menyapa!</p>
          </div>
        ) : (
          currentRoomMsgs.map((msg) => {
            const isMe = currentUser?.id === msg.senderId;
            return (
              <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                <img src={msg.senderAvatar} alt="avatar" className="w-8 h-8 rounded-full border border-[#E5E5EA] object-cover shrink-0" />
                <div className={`max-w-[75%] space-y-1 ${isMe ? 'text-right' : 'text-left'}`}>
                  <div className="flex items-center gap-1.5 justify-end" style={{ flexDirection: isMe ? 'row' : 'row-reverse' }}>
                    <span className="text-[9px] text-[#A2A2A7]">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-[10px] font-extrabold text-[#111827]">
                      {msg.senderName} 
                      {messages.find(m => m.senderName === msg.senderName) && ' '}
                    </span>
                  </div>
                  
                  <div className={`p-3 rounded-2xl text-[13px] inline-block shadow-xs border ${
                    isMe 
                      ? 'bg-[#007AFF] text-white border-[#007AFF] rounded-tr-sm' 
                      : 'bg-[#F8FAFC] text-[#111827] border-[#E5E5EA] rounded-tl-sm'
                  }`}>
                    {msg.text && <p className="mb-2 last:mb-0 leading-relaxed whitespace-pre-wrap">{msg.text}</p>}
                    
                    {msg.imageUrl && (
                      <div className="mt-2 text-left">
                        <img src={msg.imageUrl} alt="attachment" className="max-w-[200px] sm:max-w-xs max-h-48 rounded-xl object-contain cursor-pointer border border-[#E5E5EA]" />
                      </div>
                    )}

                    {msg.linkUrl && (
                      <a href={msg.linkUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-black/10 rounded-lg text-xs font-bold hover:bg-black/20 transition break-all max-w-[200px] sm:max-w-xs">
                        <LinkIcon className="w-3.5 h-3.5 shrink-0" /> Buka Tautan
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

      </div>

      {/* Input Area */}
      <div className="p-4 bg-[#F8FAFC] border-t border-[#D1D1D6]">
        {/* Attachment preview for Admin HQ */}
        {activeRoom === 'admin' && inputImage && (
          <div className="mb-3 p-2.5 bg-white border border-[#E5E5EA] rounded-2xl flex items-center justify-between shadow-xs animate-fade-in">
            <div className="flex items-center gap-2">
              <img src={inputImage} alt="preview" className="w-10 h-10 rounded-lg object-cover border border-[#E5E5EA]" />
              <div className="text-left">
                <span className="block text-[10px] font-extrabold text-[#111827]">Berkas Foto Dimuat</span>
                <span className="block text-[8px] text-[#6B7280] font-semibold">Terkirim instan bersama pesan Anda</span>
              </div>
            </div>
            <button 
              type="button" 
              onClick={() => setInputImage('')}
              className="text-xs text-red-500 font-extrabold hover:underline px-2.5 py-1"
            >
              Batal
            </button>
          </div>
        )}

        {activeRoom === 'admin' && (
          <input 
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        )}

        <form onSubmit={handleSend} className="flex items-center gap-2">
          {activeRoom === 'admin' && (
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-10 h-10 shrink-0 bg-white border border-[#E5E5EA] rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#007AFF] hover:border-[#007AFF] transition cursor-pointer"
              title="Unggah Foto Langsung"
            >
              <Camera className="w-5 h-5" />
            </button>
          )}
          
          <input
            type="text"
            placeholder={
              !currentUser 
                ? "Login untuk ikut mengobrol..." 
                : activeRoom === 'global'
                  ? "Ketik pesan & emoji saja di Global Lounge..."
                  : "Tulis pesan admin atau unggah foto direktori..."
            }
            disabled={!currentUser}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-full border border-[#E5E5EA] bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#007AFF] text-[#111827]"
          />

          <button 
            type="submit"
            disabled={!currentUser || (!inputText && !inputImage && !inputLink)}
            className="w-10 h-10 shrink-0 bg-[#007AFF] rounded-full flex items-center justify-center text-white hover:bg-[#007AFF] transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer"
          >
            <Send className="w-4 h-4 ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
