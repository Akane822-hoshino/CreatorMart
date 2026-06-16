import React from 'react';
import { Bell, CheckCircle2, MessageSquare, ShieldAlert, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NotificationItem } from '../types';

interface NotificationCenterProps {
  notifications: NotificationItem[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationCenter({
  notifications,
  isOpen,
  onClose,
  onMarkAsRead,
  onClearAll
}: NotificationCenterProps) {
  if (!isOpen) return null;

  return (
    <div id="notification-center-overlay" className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        id="notification-backdrop"
        className="absolute inset-0 bg-black/20 backdrop-blur-xs" 
        onClick={onClose} 
      />

      {/* Tray */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className="relative w-full max-w-sm h-full bg-white/95 backdrop-blur-md shadow-2xl border-l border-gray-100 flex flex-col z-10"
      >
        {/* iOS-Style Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-50 text-[#007AFF] rounded-lg">
              <Bell className="w-4 h-4" />
            </span>
            <h3 className="font-semibold text-gray-800 text-sm">Pusat Notifikasi</h3>
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                id="btn-clear-notifications"
                onClick={onClearAll}
                className="text-[11px] text-gray-400 hover:text-red-500 transition font-medium"
              >
                Clear All
              </button>
            )}
            <button
              id="btn-close-notifications"
              onClick={onClose}
              className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
              <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-300">
                <Bell className="w-5 h-5" />
              </div>
              <h5 className="font-medium text-[#6B7280] text-xs">Belum ada notifikasi</h5>
              <p className="text-[10px] text-gray-400 max-w-[200px]">
                Notifikasi pesanan, pengiriman instan, atau promo baru akan muncul di sini.
              </p>
            </div>
          ) : (
            notifications.map((notif) => {
              const getIcon = () => {
                switch (notif.type) {
                  case 'success':
                    return <CheckCircle2 className="w-4 h-4 text-green-500" />;
                  case 'promo':
                    return <Sparkles className="w-4 h-4 text-amber-500" />;
                  default:
                    return <MessageSquare className="w-4 h-4 text-[#007AFF]" />;
                }
              };

              const getBg = () => {
                switch (notif.type) {
                  case 'success':
                    return 'bg-green-50/65';
                  case 'promo':
                    return 'bg-amber-50/65';
                  default:
                    return 'bg-blue-50/65';
                }
              };

              return (
                <motion.div
                  key={notif.id}
                  layout
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`p-3.5 rounded-2xl border border-gray-100 flex gap-3 shadow-xs hover:shadow-sm transition ${getBg()} ${
                    !notif.isRead ? 'border-l-4 border-l-[#007AFF]' : ''
                  }`}
                  onClick={() => onMarkAsRead(notif.id)}
                >
                  <div className="mt-0.5">{getIcon()}</div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-gray-800 leading-tight">
                        {notif.title}
                      </span>
                      <span className="text-[9px] text-[#A2A2A7]">
                        {notif.timestamp}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#2C2C2E] leading-relaxed">
                      {notif.message}
                    </p>
                    {!notif.isRead && (
                      <span className="inline-block px-1.5 py-0.5 bg-[#007AFF] text-white text-[8px] rounded-full font-semibold">
                        Baru
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Footer info banner */}
        <div className="p-3 bg-gray-50/80 border-t border-gray-100 text-center">
          <span className="text-[10px] text-gray-400 font-medium">Auto-refresh ready. Security verified.</span>
        </div>
      </motion.div>
    </div>
  );
}
