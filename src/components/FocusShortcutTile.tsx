import React, { useMemo } from 'react';
import { Play, Pause, RotateCcw, Brain, Clock, Maximize2, X } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

import { usePomodoroStore } from '../store/usePomodoroStore';

export const FocusShortcutTile = ({
  appSettings,
  setIsFocusMode
}: any) => {
  const pomodoro = usePomodoroStore(state => state);
  const togglePomodoro = pomodoro.toggle;
  const resetPomodoro = () => pomodoro.reset(appSettings.pomodoroWork, appSettings.pomodoroBreak);
  const formatTime = (timeInSeconds: number) => {
    const m = Math.floor(timeInSeconds / 60);
    const s = timeInSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isWork = pomodoro.mode === 'work';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 450, damping: 25 }}
    >
      <Card className={cn(
         "border-none rounded-[2rem] overflow-hidden shadow-xl transition-all group",
         isWork ? "bg-primary text-primary-foreground" : "bg-emerald-500 text-white"
      )}>
        <CardContent className="p-6 sm:p-8 flex items-center justify-between gap-6 relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full -mr-20 -mt-20 pointer-events-none" />
          
          <div className="flex flex-col gap-2 z-10">
            <div className="flex items-center gap-2">
               <span className="text-[10px] font-black uppercase tracking-widest bg-black/20 px-3 py-1 rounded-full">
                  {isWork ? 'Deep Work' : 'Restoration'}
               </span>
               {pomodoro.streak > 0 && (
                 <span className="text-[10px] font-black uppercase tracking-widest bg-amber-500/20 text-amber-200 px-3 py-1 rounded-full flex items-center gap-1">
                    🔥 {pomodoro.streak} Streak
                 </span>
               )}
            </div>
            <div className="text-6xl sm:text-7xl font-black tracking-tighter tabular-nums leading-none mt-2">
               {formatTime(pomodoro.time)}
            </div>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4 z-10">
            <Button 
               variant="ghost" 
               size="icon" 
               onClick={resetPomodoro}
               className="w-12 h-12 rounded-2xl hover:bg-black/10 hover:text-white"
            >
               <RotateCcw size={24} />
            </Button>
            <Button 
               onClick={togglePomodoro}
               className="w-16 h-16 rounded-[2rem] bg-white text-black shadow-lg hover:scale-110 transition-transform hover:bg-gray-100"
            >
               {pomodoro.isActive ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

