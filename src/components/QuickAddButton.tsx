import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, ListTodo, Calendar, Lightbulb, X } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

interface QuickAddButtonProps {
  onAddTask: () => void;
  onAddEvent: () => void;
  onAddThought: () => void;
}

export const QuickAddButton: React.FC<QuickAddButtonProps> = ({ onAddTask, onAddEvent, onAddThought }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = () => setIsOpen(!isOpen);

  const menuVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.8 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        type: 'spring' as const,
        stiffness: 400,
        damping: 25,
        staggerChildren: 0.05,
        delayChildren: 0.05
      }
    },
    exit: { opacity: 0, y: 10, scale: 0.9, transition: { duration: 0.15 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  const handleAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={menuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex flex-col gap-3 mb-2"
          >
            <motion.div variants={itemVariants} className="flex items-center gap-3 justify-end group">
              <span className="bg-background/90 backdrop-blur-sm text-foreground text-xs font-bold px-3 py-1.5 rounded-lg border shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">Task</span>
              <Button size="icon" onClick={() => handleAction(onAddTask)} className="h-12 w-12 rounded-full shadow-lg bg-card text-foreground hover:bg-accent border border-border/50">
                <ListTodo size={20} className="text-primary" />
              </Button>
            </motion.div>
            <motion.div variants={itemVariants} className="flex items-center gap-3 justify-end group">
              <span className="bg-background/90 backdrop-blur-sm text-foreground text-xs font-bold px-3 py-1.5 rounded-lg border shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">Thought</span>
              <Button size="icon" onClick={() => handleAction(onAddThought)} className="h-12 w-12 rounded-full shadow-lg bg-card text-foreground hover:bg-accent border border-border/50">
                <Lightbulb size={20} className="text-amber-500" />
              </Button>
            </motion.div>
            <motion.div variants={itemVariants} className="flex items-center gap-3 justify-end group">
              <span className="bg-background/90 backdrop-blur-sm text-foreground text-xs font-bold px-3 py-1.5 rounded-lg border shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">Event</span>
              <Button size="icon" onClick={() => handleAction(onAddEvent)} className="h-12 w-12 rounded-full shadow-lg bg-card text-foreground hover:bg-accent border border-border/50">
                <Calendar size={20} className="text-emerald-500" />
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleOpen}
        className={cn(
          "h-14 w-14 rounded-full shadow-xl flex items-center justify-center transition-colors text-white",
          isOpen ? "bg-red-500 hover:bg-red-600" : "bg-primary hover:bg-primary/90"
        )}
      >
        <motion.div
          animate={{ rotate: isOpen ? 135 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <Plus size={24} strokeWidth={2.5} />
        </motion.div>
      </motion.button>
    </div>
  );
};
