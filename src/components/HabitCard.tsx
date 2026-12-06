import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Book, 
  Droplets, 
  Dumbbell, 
  Minus, 
  Plus, 
  Sun, 
  BookOpen, 
  Activity, 
  FileText, 
  Moon,
  CheckCircle2,
  Circle
} from 'lucide-react';
import { Habit } from '../types';

interface HabitCardProps {
  habit: Habit;
  onUpdate: (id: string, delta: number) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const Particles = ({ color }: { color: string }) => {
  const particles = Array.from({ length: 12 }).map((_, i) => ({
    id: i,
    angle: (i / 12) * Math.PI * 2 + Math.random() * 0.5,
    distance: 40 + Math.random() * 40,
    size: 4 + Math.random() * 4,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
      {particles.map(p => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
          animate={{ 
            x: Math.cos(p.angle) * p.distance, 
            y: Math.sin(p.angle) * p.distance,
            scale: 0,
            opacity: 0
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={`absolute rounded-full ${color.replace('text-', 'bg-')}`}
          style={{ width: p.size, height: p.size }}
        />
      ))}
    </div>
  );
};

const HabitCard = ({ habit, onUpdate, theme = 'dark', accentColor = 'green' }: HabitCardProps) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const [prevCurrent, setPrevCurrent] = useState(habit.current);

  useEffect(() => {
    if (habit.current > prevCurrent && habit.current >= habit.goal && prevCurrent < habit.goal) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 1000);
      return () => clearTimeout(timer);
    }
    setPrevCurrent(habit.current);
  }, [habit.current, habit.goal, prevCurrent]);

  const getIcon = (iconName: string) => {
    switch (iconName.toLowerCase()) {
      case 'sun': return Sun;
      case 'bookopen': return BookOpen;
      case 'droplets': return Droplets;
      case 'activity': return Activity;
      case 'filetext': return FileText;
      case 'moon': return Moon;
      case 'book': return Book;
      case 'dumbbell': return Dumbbell;
      default: return Activity;
    }
  };

  const Icon = getIcon(habit.icon);
  const progress = (habit.current / habit.goal) * 100;
  const isCompleted = habit.current >= habit.goal;

  return (
    <motion.div 
      layout
      whileHover={{ y: -2, scale: 1.01 }}
      className={`p-5 rounded-3xl border bg-card/60 backdrop-blur-xl border-border/30 flex flex-col gap-4 transition-all duration-300 group relative overflow-visible shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-primary/30`}
    >
      <AnimatePresence>
        {showConfetti && <Particles color={habit.color} />}
      </AnimatePresence>

      {/* Background Accent Gradient */}
      <div className={`absolute -top-10 -right-10 w-32 h-32 blur-3xl opacity-[0.07] pointer-events-none transition-opacity group-hover:opacity-[0.12] ${habit.color.replace('text-', 'bg-')}`} />
      
      <div className="flex justify-between items-start relative z-10">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-card border-border/50 text-muted-foreground group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
          <Icon size={24} className={isCompleted ? habit.color : 'text-muted-foreground'} />
        </div>
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-background/40 backdrop-blur-sm border border-border/20 shadow-sm">
          <button 
            onClick={() => onUpdate(habit.id, -1)} 
            className={`w-7 h-7 flex items-center justify-center rounded-lg hover:bg-card border-transparent hover:border-border/50 text-muted-foreground hover:text-foreground transition-all`}
          >
            <Minus size={14} />
          </button>
          <div className="w-px h-4 bg-border/40" />
          <button 
            onClick={() => onUpdate(habit.id, 1)} 
            className={`w-7 h-7 flex items-center justify-center rounded-lg hover:bg-card border-transparent hover:border-border/50 text-muted-foreground hover:text-foreground transition-all`}
          >
            <Plus size={14} />
          </button>
        </div>
      </div>
      
      <div className="relative z-10">
        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground leading-none mb-2">{habit.title}</h4>
        <div className="flex items-baseline gap-1.5">
          <span className={`text-4xl font-black tabular-nums tracking-tighter ${isCompleted ? habit.color : 'text-foreground'}`}>
            {habit.current}
          </span>
          <span className="text-sm font-bold text-muted-foreground/60 uppercase tracking-widest leading-none">/ {habit.goal}</span>
        </div>
      </div>

      <div className="relative pt-2">
        <div className={`h-2 w-full bg-card border-border/50 rounded-full overflow-hidden border shadow-inner`}>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className={`h-full ${habit.color.replace('text-', 'bg-')} ${isCompleted ? 'shadow-[0_0_12px_rgba(0,0,0,0.3)]' : ''}`}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default React.memo(HabitCard);
