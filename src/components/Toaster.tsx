import React from 'react';
import { CheckCircle2, Info, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warn';
  title: string;
  message: string;
}

interface ToasterProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export default function Toaster({ toasts, onRemove }: ToasterProps) {
  return (
    <div id="toaster-root" className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:top-6 z-[100] max-w-sm ml-auto space-y-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, scale: 0.85, y: -40, filter: 'blur(5px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ scale: 0.9, y: -20, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 280 }}
            className="pointer-events-auto w-full bg-white/90 backdrop-blur-md border border-gray-100 rounded-2xl shadow-lg p-3.5 flex gap-3 items-start overflow-hidden relative"
          >
            {/* Soft decorative accent */}
            <div className={`absolute top-0 left-0 h-full w-1 ${
              toast.type === 'success' ? 'bg-green-500' : toast.type === 'warn' ? 'bg-red-500' : 'bg-[#007AFF]'
            }`} />

            <div className="mt-0.5">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              ) : toast.type === 'warn' ? (
                <Info className="w-5 h-5 text-red-500" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#007AFF]" />
              )}
            </div>

            <div className="flex-1 space-y-0.5 pr-2">
              <h5 className="font-semibold text-gray-800 text-xs leading-tight">{toast.title}</h5>
              <p className="text-[11px] text-[#6B7280] leading-normal">{toast.message}</p>
            </div>

            <button
              id={`btn-close-toast-${toast.id}`}
              onClick={() => onRemove(toast.id)}
              className="p-1 hover:bg-gray-150 rounded-full text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
