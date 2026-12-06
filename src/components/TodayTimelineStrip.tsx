import React, { useMemo, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Task, CalendarEvent, StudySession } from '../types';
import { Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface TodayTimelineStripProps {
  tasks: Task[];
  calendarEvents: CalendarEvent[];
  studySessions: StudySession[];
}

interface TimelineItem {
  id: string;
  type: 'class' | 'task' | 'focus';
  title: string;
  startObj: Date;
  endObj: Date;
  status?: string;
  priority?: string;
}

const TodayTimelineStrip: React.FC<TodayTimelineStripProps> = ({ tasks, calendarEvents, studySessions }) => {
  const currentRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = React.useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000); // update every minute
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (currentRef.current) {
      currentRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const items = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newItems: TimelineItem[] = [];

    // Calendar events (assuming classes & general events)
    calendarEvents.forEach(e => {
      const eDate = new Date(e.date);
      if (eDate.toISOString().split('T')[0] === todayStr && e.time) {
        const start = new Date(todayStr);
        const [h, m] = e.time.split(':').map(Number);
        start.setHours(h, m, 0, 0);
        const end = new Date(start.getTime() + 60 * 60 * 1000); // Assume 1 hr default
        newItems.push({
          id: e.id,
          type: 'class',
          title: e.title,
          startObj: start,
          endObj: end,
        });
      }
    });

    // Tasks with due time today
    tasks.forEach(t => {
      if (t.dueDate) {
        const d = new Date(t.dueDate);
        if (d.toISOString().split('T')[0] === todayStr && t.dueDate.includes('T')) {
           const start = new Date(t.dueDate);
           const end = new Date(start.getTime() + (t.estimatedDuration || 30) * 60 * 1000);
           newItems.push({
             id: t.id,
             type: 'task',
             title: t.title,
             startObj: start,
             endObj: end,
             status: t.status,
             priority: t.priority
           });
        }
      }
    });

    // Focus Sessions
    studySessions.forEach(s => {
      const d = new Date(s.date);
      if (d.toISOString().split('T')[0] === todayStr) {
        const start = d;
        const end = new Date(d.getTime() + s.duration * 60 * 1000);
        newItems.push({
          id: s.id,
          type: 'focus',
          title: 'Focus Block',
          startObj: start,
          endObj: end,
        });
      }
    });

    return newItems.sort((a, b) => a.startObj.getTime() - b.startObj.getTime());
  }, [tasks, calendarEvents, studySessions]);

  const anytimeTasks = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return tasks.filter(t => {
       if (t.status === 'Completed') return false;
       const isToday = t.date === todayStr || (t.dueDate && t.dueDate.startsWith(todayStr));
       const hasTime = t.dueDate && t.dueDate.includes('T');
       return isToday && !hasTime;
    });
  }, [tasks]);

  return (
    <Card className="bg-card/60 backdrop-blur-xl text-foreground overflow-hidden relative shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] border border-border/40 rounded-[2rem]">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
      <CardHeader className="relative z-10 pb-2">
        <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
          Today's Shape <Clock size={20} className="text-primary/70" />
        </CardTitle>
      </CardHeader>
      <CardContent className="relative z-10 p-6 pt-2 h-[400px] overflow-y-auto w-full pr-2 scrollbar-thin scrollbar-thumb-border/50">
        {items.length === 0 && anytimeTasks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-50">
            <span className="text-5xl mb-6 grayscale drop-shadow-md">🧘‍♂️</span>
            <p className="text-sm font-bold text-center">Your day is entirely clear.</p>
          </div>
        ) : (
          <div className="relative pl-8 pb-4">
            {/* Vertical Line */}
            <div className="absolute left-[13px] top-2 bottom-0 w-[2px] bg-gradient-to-b from-border/80 to-transparent" />
            
            {items.map((item, idx) => {
              const isPast = item.endObj < now;
              const isCurrent = item.startObj <= now && item.endObj >= now;
              let bgClass = '';
              let textClass = '';
              if (item.type === 'class') { bgClass = 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400'; textClass = 'text-blue-600 dark:text-blue-400'; }
              if (item.type === 'task')  { bgClass = 'bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400'; textClass = 'text-orange-600 dark:text-orange-400'; }
              if (item.type === 'focus') { bgClass = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'; textClass = 'text-emerald-600 dark:text-emerald-400'; }
              
              if (isPast) bgClass = bgClass.replace('/10', '/5').replace('/20', '/5') + ' opacity-40 grayscale-[0.5]';
              if (isCurrent) bgClass += ' ring-2 ring-primary/50 shadow-lg shadow-primary/10';

              return (
                <motion.div 
                  key={item.id + idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="mb-7 relative group"
                >
                  {/* Dot */}
                  <div className={cn(
                    "absolute -left-[27px] top-1.5 w-3 h-3 rounded-full border-2 border-background shadow-sm transition-transform group-hover:scale-125",
                    item.type === 'class' ? "bg-blue-500" :
                    item.type === 'task' ? "bg-orange-500" : "bg-emerald-500",
                    isPast && "bg-muted-foreground border-transparent opacity-50",
                    isCurrent && "animate-pulse shadow-[0_0_10px_currentColor]"
                  )} />

                  <div className="text-[11px] font-black uppercase tracking-widest opacity-50 mb-1.5 flex items-center gap-2">
                     {item.startObj.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'})} 
                     {(item.endObj.getTime() - item.startObj.getTime() > 0) && (
                       <>
                         <span className="opacity-40">-</span>
                         {item.endObj.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'})}
                       </>
                     )}
                     {isCurrent && <span className="text-[9px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full ml-1">NOW</span>}
                  </div>
                  <div className={cn("p-4 rounded-2xl border backdrop-blur-sm transition-all hover:brightness-110", bgClass)}>
                    <p className="font-bold text-sm tracking-tight">{item.title}</p>
                    {item.type === 'task' && <p className="text-xs opacity-70 mt-1 font-medium">{item.status}</p>}
                  </div>
                  {isCurrent && <div ref={currentRef} />}
                </motion.div>
              );
            })}
            
            {anytimeTasks.length > 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-10 pt-6 border-t border-border/40 border-dashed"
              >
                <p className="text-[11px] font-black uppercase tracking-[0.2em] opacity-40 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-border" /> Anytime Today
                </p>
                <div className="space-y-2.5">
                  {anytimeTasks.map((t, idx) => (
                    <motion.div 
                      key={t.id} 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="p-3 border border-border/30 bg-card/40 hover:bg-card/80 backdrop-blur-sm rounded-xl flex items-center justify-between text-sm transition-colors shadow-sm"
                    >
                      <span className="font-bold text-foreground/90">{t.title}</span>
                      <span className={cn(
                        "text-[9px] font-black uppercase tracking-wider px-2 py-1 rounded-md",
                        t.priority === 'High' ? "bg-red-500/10 text-red-500" :
                        t.priority === 'Medium' ? "bg-orange-500/10 text-orange-500" : "bg-blue-500/10 text-blue-500"
                      )}>{t.priority}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TodayTimelineStrip;
