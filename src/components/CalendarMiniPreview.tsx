import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronRight } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarEvent } from '../types';
import { cn } from '../lib/utils';

interface Props {
  calendarEvents: CalendarEvent[];
  localNow: Date;
  setActiveTab: (tab: string) => void;
}

export const CalendarMiniPreview = ({ calendarEvents, localNow, setActiveTab }: Props) => {
  const [expandedDayStr, setExpandedDayStr] = useState<string | null>(null);

  const upcomingDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(localNow);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().split('T')[0];
      
      const dayEvents = calendarEvents.filter(e => e.date === dateStr || e.date.startsWith(dateStr));
      const sortedEvents = dayEvents.sort((a,b) => {
        if (!a.time && !b.time) return 0;
        if (!a.time) return 1;
        if (!b.time) return -1;
        return a.time.localeCompare(b.time);
      });

      return {
        date: d,
        dateStr,
        isToday: i === 0,
        dayName: d.toLocaleDateString(undefined, { weekday: 'short' }),
        dayNum: d.getDate(),
        events: sortedEvents,
      };
    });
  }, [calendarEvents, localNow]);

  const expandedDayEvents = useMemo(() => {
    if (!expandedDayStr) return [];
    return upcomingDays.find(d => d.dateStr === expandedDayStr)?.events || [];
  }, [expandedDayStr, upcomingDays]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 450, damping: 25 }}
    >
      <Card className="bg-card/60 backdrop-blur-xl border-border/40 rounded-[2rem] overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] relative">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
        <div className="p-4 sm:p-6 flex items-center justify-between border-b border-border/30 relative z-10">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 shadow-sm border border-blue-500/20">
                <CalendarIcon size={24} />
              </div>
              <div>
                 <h3 className="font-black text-lg tracking-tight">7-Day Outlook</h3>
                 <p className="text-xs font-medium text-muted-foreground mt-0.5">{upcomingDays[0].date.toLocaleDateString(undefined, {month: 'long', day: 'numeric'})} - {upcomingDays[upcomingDays.length-1].date.toLocaleDateString(undefined, {month: 'long', day: 'numeric'})}</p>
              </div>
           </div>
           <Button variant="ghost" size="sm" onClick={() => setActiveTab('Academic Planner')} className="text-[11px] font-bold uppercase tracking-wider h-10 px-4 rounded-xl hover:bg-blue-500/10 hover:text-blue-500 transition-colors">
             Full Calendar <ChevronRight size={16} className="ml-1.5" />
           </Button>
        </div>
        <CardContent className="p-4 sm:p-6 flex flex-col gap-4 relative z-10">
           <div className="flex items-start justify-between w-full overflow-x-auto no-scrollbar gap-2 sm:gap-3 pb-2">
             {upcomingDays.map((day) => {
                const maxDots = 3;
                const showPlus = day.events.length > maxDots;
                const visibleEvents = day.events.slice(0, showPlus ? maxDots - 1 : maxDots);

                return (
                  <div 
                     key={day.dateStr} 
                     className={cn(
                       "flex-1 min-w-[48px] flex flex-col items-center gap-2 p-3 rounded-2xl cursor-pointer transition-all border",
                       day.isToday ? "border-blue-500/30 bg-blue-500/10 shadow-sm shadow-blue-500/10 hover:bg-blue-500/15" : "border-border/30 bg-background/30 hover:bg-muted/50 hover:border-border/50",
                       expandedDayStr === day.dateStr ? "ring-2 ring-blue-500/50 bg-muted/80 shadow-inner" : ""
                     )}
                     onClick={() => setExpandedDayStr(prev => prev === day.dateStr ? null : day.dateStr)}
                  >
                     <div className="flex flex-col items-center gap-1">
                       <span className={cn("text-[10px] uppercase font-black tracking-widest", day.isToday ? "text-blue-500" : "text-muted-foreground/70")}>{day.dayName}</span>
                       <span className={cn("text-xl sm:text-2xl font-black tabular-nums", day.isToday ? "text-blue-500" : "text-foreground")}>{day.dayNum}</span>
                     </div>
                     <div className="flex flex-wrap justify-center gap-1.5 min-h-[16px] px-1 mt-1">
                        {visibleEvents.map((e, i) => (
                           <div key={i} className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: e.color || '#3b82f6' }} title={e.title} />
                        ))}
                        {showPlus && (
                           <div className="text-[9px] font-black leading-none flex items-center justify-center w-full mt-1 text-muted-foreground opacity-60">+{day.events.length - visibleEvents.length}</div>
                        )}
                     </div>
                  </div>
                )
             })}
           </div>

           <AnimatePresence>
             {expandedDayStr && (
               <motion.div
                 initial={{ opacity: 0, height: 0 }}
                 animate={{ opacity: 1, height: 'auto' }}
                 exit={{ opacity: 0, height: 0 }}
                 className="overflow-hidden"
               >
                 <div className="bg-background/50 backdrop-blur-md rounded-2xl p-5 space-y-3 border border-border/40 shadow-inner">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      {new Date(expandedDayStr).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                    </h4>
                    {expandedDayEvents.length === 0 ? (
                       <div className="py-6 text-center">
                         <p className="text-sm font-bold text-muted-foreground opacity-60">No events scheduled.</p>
                       </div>
                    ) : (
                       expandedDayEvents.map(e => (
                         <div key={e.id} className="flex items-center gap-4 bg-card/60 p-3 rounded-xl border border-border/30 hover:bg-card/80 transition-colors">
                            <div className="w-3 h-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: e.color || '#3b82f6' }} />
                            <div className="flex-1 min-w-0">
                               <p className="text-sm font-bold truncate text-foreground/90">{e.title}</p>
                               {e.time && <p className="text-xs text-muted-foreground font-medium mt-0.5">{e.time}</p>}
                            </div>
                            {e.type === 'exam' && <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md bg-red-500/10 text-red-500">EXAM</span>}
                            {e.type === 'assignment' && <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md bg-orange-500/10 text-orange-500">DUE</span>}
                         </div>
                       ))
                    )}
                 </div>
               </motion.div>
             )}
           </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}
