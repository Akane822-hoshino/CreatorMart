import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BannerCarousel } from '../types';

interface HeroProps {
  banners: BannerCarousel[];
  appName?: string;
  onActionClick: (category?: string) => void;
}

export default function Hero({ banners, appName = 'CreatorMart', onActionClick }: HeroProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  if (banners.length === 0) return null;

  return (
    <div id="hero-section" className="relative h-[25rem] md:h-[20rem] rounded-[32px] overflow-hidden shadow-sm border border-[#D1D1D6] bg-white">
      <AnimatePresence initial={false}>
        <motion.div
          key={currentIndex}
          initial={{ x: '100%' }}
          animate={{ x: '0%' }}
          exit={{ x: '-100%' }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute inset-0 flex flex-col md:flex-row items-center justify-between p-8 md:p-12 text-white text-left"
          style={
            banners[currentIndex].image && (banners[currentIndex].image.startsWith('linear-gradient') || banners[currentIndex].image.startsWith('radial-gradient') || banners[currentIndex].image.startsWith('gradient'))
              ? { background: banners[currentIndex].image }
              : { backgroundImage: `url(${banners[currentIndex].image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }
          }
        >
          {/* Backdrops elements */}
          <div className="absolute inset-x-0 bottom-0 top-0 bg-black/5 backdrop-blur-3xl pointer-events-none" />
          <div className="absolute -top-20 -left-20 w-60 h-60 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-60 h-60 bg-black/15 rounded-full blur-3xl pointer-events-none" />

          {/* Left Text Block */}
          <div className="relative z-10 max-w-xl space-y-4 md:space-y-4.5 my-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md text-white rounded-full text-[10px] font-bold uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300" /> PROMO KILAT HARI INI
            </div>
            
            <h1 className="text-2xl sm:text-3.5xl font-extrabold tracking-tight leading-tight sm:leading-none">
              {banners[currentIndex].title}
            </h1>
            
            <p className="text-xs sm:text-sm text-blue-50/90 leading-relaxed font-medium">
              {banners[currentIndex].subtitle}
            </p>

            <div className="flex gap-3 pt-2">
              <button
                id={`btn-hero-action-${banners[currentIndex].id}`}
                onClick={() => onActionClick(banners[currentIndex].category)}
                className="px-6 py-3 bg-white text-[#007AFF] font-bold text-xs rounded-2xl hover:bg-blue-50 transition duration-200 shadow-md transform hover:-translate-y-0.5"
              >
                {banners[currentIndex].actionText}
              </button>
            </div>
          </div>

          {/* Right Floating Mobile Screen mock visualization (Very premium iOS style layout) */}
          <div className="hidden md:flex relative z-10 w-64 h-full items-center justify-center">
            <motion.div
              initial={{ y: 25, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, type: 'spring', damping: 20 }}
              className="w-48 h-64 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 p-4 shadow-xl flex flex-col justify-between"
            >
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-[9px] font-bold uppercase tracking-widest text-blue-100">{appName}</span>
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
              </div>

              {/* Graphical illustration info */}
              <div className="space-y-2">
                <div className="h-6 w-full bg-white/10 rounded-lg flex items-center px-1.5 gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  <span className="text-[8px] text-white/95 font-semibold">Netflix UHD €0.00</span>
                </div>
                <div className="h-6 w-full bg-white/15 rounded-lg flex items-center px-1.5 gap-1 animate-pulse">
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  <span className="text-[8px] text-white/95 font-semibold">Pro GPT-4o Ready</span>
                </div>
              </div>

              <div className="pt-2 text-[8px] text-white/70 italic text-center">
                Instant delivery. Secured access.
              </div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Nav Chevrons */}
      <button
        id="btn-hero-prev"
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/10 hover:bg-black/30 text-white rounded-full z-15 backdrop-blur-xs transition"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <button
        id="btn-hero-next"
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/10 hover:bg-black/30 text-white rounded-full z-15 backdrop-blur-xs transition"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Slide indicators dot list */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-15 flex gap-1.5">
        {banners.map((_, idx) => (
          <button
            key={idx}
            className={`w-2 h-2 rounded-full transition-all duration-350 ${
              idx === currentIndex ? 'w-5 bg-white' : 'bg-white/45'
            }`}
            onClick={() => setCurrentIndex(idx)}
          />
        ))}
      </div>
    </div>
  );
}
