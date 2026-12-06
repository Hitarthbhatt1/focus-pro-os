import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Clock, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Task, CalendarEvent } from '../types';

interface PlanMyDayModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  calendarEvents: CalendarEvent[];
  onAccept: (updatedTasks: Task[]) => void;
}

export const PlanMyDayModal: React.FC<PlanMyDayModalProps> = ({
  isOpen,
  onClose,
  tasks,
  calendarEvents,
  onAccept
}) => {
  const [proposedSchedule, setProposedSchedule] = useState<{task: Task, time: string, isScheduled: boolean}[]>([]);

  useEffect(() => {
    if (isOpen) {
      planDay();
    }
  }, [isOpen]);

  const planDay = () => {
    // Basic auto-schedule logic:
    // 1. Get today's events, map them to busy slots
    const todayStr = new Date().toISOString().split('T')[0];
    const todayEvents = calendarEvents.filter(e => {
       const cd = new Date(e.date);
       return cd.toISOString().split('T')[0] === todayStr && e.time;
    }).sort((a,b) => {
       const [ah] = (a.time || '00:00').split(':').map(Number);
       const [bh] = (b.time || '00:00').split(':').map(Number);
       return ah - bh;
    });

    const openTasks = tasks.filter(t => t.status !== 'Completed');
    // Sort tasks by priority (High > Medium > Low) and then by deadline (if any)
    const sortedTasks = [...openTasks].sort((a, b) => {
      const pMap = { High: 0, Medium: 1, Low: 2 };
      if (pMap[a.priority] !== pMap[b.priority]) return pMap[a.priority] - pMap[b.priority];
      if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });

    const currentHour = new Date().getHours() + 1; // start from next hour
    let attemptHour = currentHour;
    const schedule: {task: Task, time: string, isScheduled: boolean}[] = [];

    sortedTasks.forEach(task => {
       // Find a free slot
       while (attemptHour <= 22) { // don't schedule past 10 PM
         const busy = todayEvents.some(e => {
            const [h] = (e.time || '00:00').split(':').map(Number);
            return h === attemptHour;
         });
         if (!busy) {
            break;
         }
         attemptHour++;
       }

       if (attemptHour <= 22) {
          const timeStr = `${attemptHour.toString().padStart(2, '0')}:00`;
          schedule.push({ task, time: timeStr, isScheduled: true });
          attemptHour++; // assume 1 hour duration block for simplicity
       } else {
          // Overflow
          schedule.push({ task, time: '', isScheduled: false });
       }
    });

    setProposedSchedule(schedule);
  };

  const handleAccept = () => {
    const updatedTasks: Task[] = [];
    const todayStr = new Date().toISOString().split('T')[0];
    proposedSchedule.forEach(ps => {
       if (ps.isScheduled) {
          updatedTasks.push({
             ...ps.task,
             dueDate: `${todayStr}T${ps.time}:00`, // assign specific estimated time
          });
       } else {
          // Push to tomorrow
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          updatedTasks.push({
             ...ps.task,
             date: tomorrow.toISOString().split('T')[0]
          });
       }
    });
    onAccept(updatedTasks);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-card border border-border/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        >
          <div className="p-6 border-b border-border/50 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-500 rounded-2xl text-white shadow-lg shadow-indigo-500/20">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Plan My Day</h2>
                  <p className="text-sm font-bold text-muted-foreground mt-1">AI-generated schedule based on your priorities and gaps.</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                <X size={20} />
              </Button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden p-6">
             <ScrollArea className="h-full pr-4">
                <div className="space-y-6">
                   <div>
                     <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4">Today's Proposed Schedule</h3>
                     <div className="space-y-3">
                        {proposedSchedule.filter(ps => ps.isScheduled).length === 0 && (
                          <div className="p-6 text-center border border-dashed rounded-xl border-border/50">
                            <p className="font-bold opacity-60">No free slots left today or no pending tasks.</p>
                          </div>
                        )}
                        {proposedSchedule.filter(ps => ps.isScheduled).map((ps, i) => (
                           <div key={i} className="flex gap-4 p-3 rounded-xl border bg-card/50">
                              <div className="flex flex-col items-center justify-center bg-accent rounded-lg p-2 min-w-[70px] text-center">
                                <Clock size={14} className="mb-1 opacity-50" />
                                <span className="font-black text-sm">{ps.time}</span>
                              </div>
                              <div className="flex-1 flex flex-col justify-center">
                                <p className="font-bold">{ps.task.title}</p>
                                <span className="text-[10px] font-black uppercase tracking-widest opacity-50 px-2 py-0.5 rounded-full bg-background border mt-1 w-max">
                                   {ps.task.priority} Priority
                                </span>
                              </div>
                           </div>
                        ))}
                     </div>
                   </div>

                   {proposedSchedule.filter(ps => !ps.isScheduled).length > 0 && (
                     <div>
                       <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                         <CalendarIcon size={14} /> Pushed to Tomorrow
                       </h3>
                       <div className="space-y-2 opacity-70">
                         {proposedSchedule.filter(ps => !ps.isScheduled).map((ps, i) => (
                            <div key={i} className="flex justify-between items-center p-2 rounded-lg border border-dashed">
                               <p className="font-bold text-sm tracking-tight">{ps.task.title}</p>
                            </div>
                         ))}
                       </div>
                     </div>
                   )}
                </div>
             </ScrollArea>
          </div>

          <div className="p-4 border-t border-border/50 bg-muted/20 flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose} className="rounded-xl font-bold">Cancel</Button>
            <Button onClick={handleAccept} className="rounded-xl font-black shadow-lg hover:scale-105 transition-transform">
              <CheckCircle2 size={16} className="mr-2" /> Accept Schedule
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
