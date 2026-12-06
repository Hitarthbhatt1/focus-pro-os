import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, LayoutDashboard, Target, ListTodo, GraduationCap, CheckCircle2, 
  Calendar, Book, FileText, Dumbbell, Wallet, BarChart3, Settings, 
  BookOpen, Users, Leaf, TrendingUp, Award, ClipboardList 
, FolderGit2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { Input } from './ui/input';

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  setActiveTab: (tab: string) => void;
  setIsTaskModalOpen: (isOpen: boolean) => void;
  setIsFocusModalOpen: (isOpen: boolean) => void;
}

export const CommandPalette = ({ isOpen, setIsOpen, setActiveTab, setIsTaskModalOpen, setIsFocusModalOpen }: CommandPaletteProps) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const actions = [
    { id: 'dashboard', label: 'Go to Dashboard', icon: LayoutDashboard, action: () => setActiveTab('Dashboard') },
    { id: 'focus', label: 'Start Focus Session', icon: Target, action: () => setIsFocusModalOpen(true) },
    { id: 'add-task', label: 'Create New Task', icon: ListTodo, action: () => setIsTaskModalOpen(true) },
    { id: 'todo', label: 'Go to Tasks & To-Dos', icon: CheckCircle2, action: () => setActiveTab('To Do List') },
    { id: 'planner', label: 'Go to Academic Planner & Timetable', icon: Calendar, action: () => setActiveTab('Academic Planner') },
    { id: 'courses', label: 'Go to Coursework & Subjects', icon: GraduationCap, action: () => setActiveTab('My Courses') },
    { id: 'assignments', label: 'Go to Assignment Tracker', icon: ClipboardList, action: () => setActiveTab('Assignment Tracker') },
    { id: 'exams', label: 'Go to Exam Tracker', icon: Award, action: () => setActiveTab('Exam Tracker') },
    { id: 'notes', label: 'Go to Lecture Notes', icon: FileText, action: () => setActiveTab('Lecture Notes') },
    { id: 'flashcards', label: 'Go to Flashcards & Decks', icon: BookOpen, action: () => setActiveTab('Flashcards') },
    { id: 'academic-tools', label: 'Go to Academic Tools & Recall', icon: Book, action: () => setActiveTab('Academic Tools') },
    { id: 'habits', label: 'Go to Habit Tracker', icon: Dumbbell, action: () => setActiveTab('Habit Tracker') },
    { id: 'finance', label: 'Go to Student Finance', icon: Wallet, action: () => setActiveTab('Finance') },
    { id: 'zen', label: 'Go to Zen Center & Soundscape', icon: Leaf, action: () => setActiveTab('Zen Center') },
    { id: "projects", label: "Go to Project Portfolio", icon: FolderGit2, action: () => setActiveTab("Projects") },
    { id: 'career', label: 'Go to Career Hub', icon: TrendingUp, action: () => setActiveTab('Career Hub') },
    { id: 'collab', label: 'Go to Collab Study Room', icon: Users, action: () => setActiveTab('Collab Study') },
    { id: 'insights', label: 'Go to Intelligence & Insights', icon: BarChart3, action: () => setActiveTab('Insights') },
    { id: 'settings', label: 'Go to Settings', icon: Settings, action: () => setActiveTab('Settings') },
  ];

  const filteredActions = actions.filter(a => a.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-background/80 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
        <motion.div 
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="relative w-full max-w-xl bg-card border border-border/50 shadow-2xl rounded-2xl overflow-hidden"
        >
          <div className="flex items-center px-4 border-b border-border/50">
            <Search className="w-5 h-5 text-muted-foreground shrink-0" />
            <input
              ref={inputRef}
              className="flex h-14 w-full rounded-md bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Type a command or search..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setIsOpen(false);
                if (e.key === 'Enter' && filteredActions.length > 0) {
                  filteredActions[0].action();
                  setIsOpen(false);
                }
              }}
            />
          </div>
          <div className="max-h-[60vh] overflow-y-auto p-2 no-scrollbar">
            {filteredActions.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground text-center">No results found.</p>
            ) : (
              <div className="flex flex-col gap-1">
                {filteredActions.map((action, index) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.id}
                      onClick={() => {
                        action.action();
                        setIsOpen(false);
                      }}
                      className={cn(
                        "flex items-center gap-3 px-3 py-3 w-full rounded-xl text-sm transition-colors text-left",
                        index === 0 && query.length > 0 ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground"
                      )}
                    >
                      <Icon className={cn("w-5 h-5", index === 0 && query.length > 0 ? "text-primary" : "text-muted-foreground")} />
                      <span className="font-medium">{action.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="px-4 py-2 border-t border-border/50 bg-muted/30 flex items-center gap-2">
            <span className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase">
              Use arrow keys to navigate, Enter to select
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
