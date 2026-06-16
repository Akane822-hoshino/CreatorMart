import React, { useState } from 'react';
import { MessageSquare, Send, Phone, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppSettings } from '../types';

interface LiveChatProps {
  appSettings?: AppSettings;
}

export default function LiveChat({ appSettings }: LiveChatProps) {
  const [isOpen, setIsOpen] = useState(false);

  const whatsappNum = appSettings?.socialLinks?.whatsapp || '6281234567890';
  const waUrl = `https://wa.me/${whatsappNum}?text=Halo%20${encodeURIComponent(appSettings?.appName || 'CreatorMart')},%20saya%20butuh%20bantuan%20terkait%20pesanan%20saya`;
  const telegramSupportUrl = appSettings?.socialLinks?.telegramSupport || 'https://t.me/creatomart_support';

  return (
    <div id="live-chat-root" className="fixed bottom-24 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute bottom-16 right-0 w-80 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-ping"></div>
                <div>
                  <h4 className="font-semibold text-sm">Bantuan {appSettings?.appName || 'CreatorMart'}</h4>
                  <p className="text-xs text-blue-100">Menjawab dalam hitungan menit</p>
                </div>
              </div>
              <button 
                id="btn-close-chat"
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/20 p-1.5 rounded-full transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
              <p className="text-xs text-[#6B7280] leading-relaxed">
                Halo! Butuh bantuan atau produk bermasalah? Hubungi tim support kami lewat tautan di bawah ini:
              </p>
              
              {/* WhatsApp Link */}
              <a
                id="chat-whatsapp"
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition font-medium text-xs duration-200 shadow-sm"
              >
                <Phone className="w-4 h-4 fill-white" />
                <div className="text-left">
                  <div className="font-semibold">WhatsApp Support</div>
                  <div className="text-[10px] text-green-100">Respons Tercepat (08:00 - 23:00)</div>
                </div>
              </a>

              {/* Telegram Link */}
              <a
                id="chat-telegram"
                href={telegramSupportUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-3 bg-sky-500 hover:bg-sky-600 text-white rounded-xl transition font-medium text-xs duration-200 shadow-sm"
              >
                <Send className="w-4 h-4 fill-white" />
                <div className="text-left">
                  <div className="font-semibold">Telegram Channel Support</div>
                  <div className="text-[10px] text-sky-100">Klaim Promo & Update Berita</div>
                </div>
              </a>
            </div>

            {/* Footer */}
            <div className="bg-gray-50/80 p-3 text-center border-t border-gray-100">
              <span className="text-[10px] text-gray-400 font-medium font-mono">Secured by {appSettings?.appName || 'CreatorMart'} Support</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        id="btn-toggle-chat"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="w-12 h-12 bg-[#007AFF] text-white rounded-full shadow-lg flex items-center justify-center hover:bg-[#007AFF] transition"
      >
        <MessageSquare className="w-5 h-5" />
      </motion.button>
    </div>
  );
}
