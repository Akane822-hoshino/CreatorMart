import React from 'react';
import { motion } from 'motion/react';

export default function SellerSubscriptionDashboard() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 space-y-4">
      <h2 className="text-2xl font-bold">Dashboard Berlangganan</h2>
      <div className="bg-white/50 backdrop-blur-lg border border-white/20 p-4 rounded-3xl shadow-lg">
        <p>Status: Aktif</p>
      </div>
    </motion.div>
  );
}
