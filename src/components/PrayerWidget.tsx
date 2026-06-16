import React, { useState, useEffect } from 'react';
import { Clock, MapPin, Bell } from 'lucide-react';

export default function PrayerWidget() {
  const [time, setTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="glass-effect p-4 rounded-3xl mb-6 shadow-sm border border-gray-100 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Clock className="w-6 h-6 text-[#007AFF] " />
        <span className="text-xl font-bold ">
          {time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>
      </div>
      <div className="text-xs text-[#6B7280] font-medium">
        <div className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          <span>Jakarta</span>
        </div>
      </div>
    </div>
  );
}
