import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface FlipClockProps {
  theme?: 'light' | 'dark';
  accentColor?: string;
  date?: Date;
}

const FlipUnit = ({ value, theme }: { value: string, theme: 'light' | 'dark' }) => {
  return (
    <div className={cn(
      "relative overflow-hidden rounded-2xl border min-w-[65px] md:min-w-[85px] flex-shrink-0 backdrop-blur-md",
      "text-white bg-black/60 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] border-white/10"
    )}>
      {/* Top Half Shade */}
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent z-0 border-b border-white/10" />
      
      <div className="px-2 py-4 md:px-3 md:py-6 text-5xl md:text-7xl font-mono font-black relative z-10 tracking-tighter text-center h-[1.2em] flex items-center justify-center drop-shadow-md">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={value}
            initial={{ y: 20, opacity: 0, rotateX: -60, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, rotateX: 0, scale: 1 }}
            exit={{ y: -20, opacity: 0, rotateX: 60, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="inline-block"
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Center Line & Hinge */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[3px] bg-black/40 z-20 flex items-center justify-between px-1">
        <div className="w-1.5 h-3 rounded-sm bg-white/20 shadow-inner" />
        <div className="w-1.5 h-3 rounded-sm bg-white/20 shadow-inner" />
      </div>
      
      {/* Bottom glow */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white/5 to-transparent z-0" />
    </div>
  );
};

const FlipClock = ({ theme = 'dark', accentColor = 'green', date }: FlipClockProps) => {
  const [time, setTime] = useState(date || new Date());

  useEffect(() => {
    if (!date) {
      const timer = setInterval(() => setTime(new Date()), 1000);
      return () => clearInterval(timer);
    } else {
      setTime(date);
    }
  }, [date]);

  const format = (n: number) => n.toString().padStart(2, '0');
  const hours = time.getHours() % 12 || 12;
  const ampm = time.getHours() >= 12 ? 'PM' : 'AM';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 md:gap-3">
        <FlipUnit value={format(hours)} theme={theme} />
        <div className="flex flex-col gap-2.5 self-center">
          <motion.div 
            animate={{ opacity: [1, 0.3, 1] }} 
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-2 h-2 rounded-full bg-white/70 shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
          />
          <motion.div 
            animate={{ opacity: [1, 0.3, 1] }} 
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-2 h-2 rounded-full bg-white/70 shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
          />
        </div>
        <FlipUnit value={format(time.getMinutes())} theme={theme} />
      </div>
      <div className={cn(
        "self-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] shadow-lg backdrop-blur-md border",
        "bg-white/10 border-white/20 text-white shadow-[0_4px_16px_0_rgba(0,0,0,0.2)]"
      )}>
        {ampm}
      </div>
    </div>
  );
};

export default React.memo(FlipClock);
