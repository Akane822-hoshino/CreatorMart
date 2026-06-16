import React from 'react';
import { motion } from 'motion/react';

export default function PresetMarketplace() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 space-y-4">
      <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-500">🎬 Preset Alight Motion</h2>
      <div className="bg-white/40 backdrop-blur-2xl border border-white/50 p-6 rounded-3xl shadow-xl flex items-center justify-center">
        <p className="text-gray-600 font-medium">Marketplace Preset segera hadir dengan desain Liquid Glass.</p>
      </div>
    </motion.div>
  );
}
