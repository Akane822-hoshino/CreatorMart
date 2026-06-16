import React, { useState } from 'react';
import { motion } from 'motion/react';

export default function RequestEdit() {
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    notes: ''
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 md:p-8 space-y-6 max-w-2xl mx-auto">
      <h2 className="text-3xl font-extrabold text-[#111827]  tracking-tight">🎨 Request Edit</h2>
      <form className="bg-white/[0.05]  backdrop-blur-md border border-white/5  p-6 rounded-3xl shadow-xl space-y-4">
        {[
          { id: 'name', label: 'Nama Pemesan', placeholder: 'Masukkan nama Anda' },
          { id: 'title', label: 'Judul Project', placeholder: 'Apa judul project Anda?' },
        ].map((field) => (
          <div key={field.id} className="space-y-1">
            <label className="text-xs font-semibold text-[#6B7280]  pl-1">{field.label}</label>
            <input 
              type="text" 
              placeholder={field.placeholder} 
              className="w-full p-4 rounded-2xl bg-white/60  border border-white/50  focus:ring-2 focus:ring-blue-500/50 outline-none transition-all placeholder:text-gray-400" 
              onChange={(e) => setFormData({...formData, [field.id]: e.target.value})} 
            />
          </div>
        ))}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#6B7280]  pl-1">Catatan Tambahan</label>
          <textarea 
            placeholder="Jelaskan kebutuhan edit Anda..." 
            className="w-full p-4 rounded-2xl bg-white/60  border border-white/50  focus:ring-2 focus:ring-blue-500/50 outline-none transition-all placeholder:text-gray-400 h-32" 
            onChange={(e) => setFormData({...formData, notes: e.target.value})} 
          />
        </div>
        <button 
          type="submit"
          className="w-full bg-[#007AFF] hover:bg-blue-700 text-white p-4 rounded-2xl font-bold shadow-lg shadow-blue-500/30 transform transition-all active:scale-[0.98]"
        >
          Kirim Request
        </button>
      </form>
    </motion.div>
  );
}
