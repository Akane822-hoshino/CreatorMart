import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Package, Truck, Clock } from 'lucide-react';

const statuses = ['Tertunda', 'Diproses', 'Selesai', 'Berhasil'];

export default function OrderTracking({ status }: { status: string }) {
  const currentIndex = statuses.indexOf(status);

  return (
    <div className="glass-effect p-6 rounded-3xl shadow-sm border border-gray-100">
      <h3 className="font-bold mb-6 ">Status Pesanan</h3>
      <div className="flex justify-between items-center">
        {statuses.map((s, index) => (
          <div key={s} className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${index <= currentIndex ? 'bg-[#007AFF] text-white' : 'bg-gray-200 '}`}>
              {index < currentIndex ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
            </div>
            <span className="text-xs mt-2 ">{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
