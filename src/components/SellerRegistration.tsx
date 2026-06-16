import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Store } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

export default function SellerRegistration({ onSubmitSuccess }: { onSubmitSuccess: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    storeName: '',
    whatsapp: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const supabase = getSupabase();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      alert("Harap login terlebih dahulu");
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from('sellers')
      .insert([
        { 
          user_id: user.id, 
          store_name: formData.storeName,
          whatsapp: formData.whatsapp 
        }
      ]);

    setLoading(false);
    if (error) {
      alert('Gagal daftar: ' + error.message);
    } else {
      onSubmitSuccess();
      alert('Berhasil mendaftar, menunggu persetujuan');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-effect p-6 rounded-3xl shadow-sm border border-gray-100"
    >
      <h2 className="text-xl font-bold mb-6  flex items-center gap-2">
        <Store className="w-6 h-6 text-[#007AFF]" />
        Daftar Menjadi Seller
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input 
          type="text" placeholder="Nama Toko" required
          className="w-full p-3 rounded-xl border   "
          onChange={(e) => setFormData({...formData, storeName: e.target.value})}
        />
        <input 
          type="text" placeholder="WhatsApp" required
          className="w-full p-3 rounded-xl border   "
          onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
        />
        <button type="submit" disabled={loading} className="w-full bg-[#007AFF] text-white p-3 rounded-xl font-semibold">
          {loading ? 'Memproses...' : 'Daftar Sekarang'}
        </button>
      </form>
    </motion.div>
  );
}
