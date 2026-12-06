import React, { useState } from 'react';
import { Plus, Trash2, Calendar, Clock, Award, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Exam, Subject } from '../types';
import StatusBadge from './StatusBadge';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface ExamTrackerProps {
  exams: Exam[];
  subjects: Subject[];
  setIsExamModalOpen: (val: boolean) => void;
  deleteExam: (id: string) => void;
  cycleExamStatus: (id: string) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const ExamTracker = ({
  exams,
  subjects,
  setIsExamModalOpen,
  deleteExam,
  cycleExamStatus,
  theme = 'dark',
  accentColor = 'green'
}: ExamTrackerProps) => {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

  const accentColors = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500'
  };

  const getCountdown = (dateStr: string, completed: boolean) => {
    if (completed) return { label: 'Completed', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' };
    const examDate = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    examDate.setHours(0, 0, 0, 0);

    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: 'Concluded', color: 'text-muted-foreground bg-muted/40 border-border/40' };
    if (diffDays === 0) return { label: 'Today 🚨', color: 'text-rose-500 bg-rose-500/15 border-rose-500/30' };
    if (diffDays === 1) return { label: 'Tomorrow ⚠️', color: 'text-amber-500 bg-amber-500/15 border-amber-500/30' };
    if (diffDays <= 7) return { label: `In ${diffDays} days`, color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' };
    return { label: `In ${diffDays} days`, color: 'text-blue-400 bg-blue-400/10 border-blue-400/20' };
  };

  const filteredExams = exams.filter(e => {
    if (filter === 'upcoming') return !e.completed;
    if (filter === 'completed') return e.completed;
    return true;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const upcomingCount = exams.filter(e => !e.completed).length;

  return (
    <div className="space-y-6 relative z-10 pb-16">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-3xl font-black text-foreground tracking-tight flex items-center gap-3">
            Exam Tracker <Award className="text-purple-500" size={28} />
          </h3>
          <p className="text-muted-foreground text-sm font-medium">
            Keep track of exam dates, syllabus checkpoints, and countdown clocks.
          </p>
        </div>
        <button 
          onClick={() => setIsExamModalOpen(true)}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 ${accentColors[accentColor as keyof typeof accentColors]} text-white font-bold rounded-2xl hover:opacity-95 shadow-lg transition-all`}
        >
          <Plus size={18} /> Schedule Exam
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border/50 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Exams</p>
            <p className="text-2xl font-black mt-1">{exams.length}</p>
          </div>
          <Calendar size={24} className="text-muted-foreground opacity-50" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/50 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Upcoming</p>
            <p className="text-2xl font-black text-amber-500 mt-1">{upcomingCount}</p>
          </div>
          <Clock size={24} className="text-amber-500 opacity-60" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/50 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Completed</p>
            <p className="text-2xl font-black text-emerald-500 mt-1">{exams.length - upcomingCount}</p>
          </div>
          <CheckCircle2 size={24} className="text-emerald-500 opacity-60" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <Button 
          variant={filter === 'all' ? 'default' : 'outline'} 
          size="sm" 
          onClick={() => setFilter('all')}
          className="rounded-xl text-xs font-bold"
        >
          All ({exams.length})
        </Button>
        <Button 
          variant={filter === 'upcoming' ? 'default' : 'outline'} 
          size="sm" 
          onClick={() => setFilter('upcoming')}
          className="rounded-xl text-xs font-bold"
        >
          Upcoming ({upcomingCount})
        </Button>
        <Button 
          variant={filter === 'completed' ? 'default' : 'outline'} 
          size="sm" 
          onClick={() => setFilter('completed')}
          className="rounded-xl text-xs font-bold"
        >
          Completed ({exams.length - upcomingCount})
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
          {filteredExams.map(exam => {
            const countdown = getCountdown(exam.date, exam.completed);
            const subject = subjects.find(s => s.id === exam.subjectId);
            return (
              <motion.div 
                key={exam.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group bg-card/70 backdrop-blur-md border-border/60 border rounded-2xl p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-primary/40 transition-all shadow-sm"
              >
                <div className="flex items-center gap-4 md:gap-6">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0">
                    <Calendar size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-lg font-black text-foreground">{exam.title}</h4>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${countdown.color}`}>
                        {countdown.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1.5 flex-wrap">
                      <span className="text-primary">{subject?.name || 'Academic Course'}</span>
                      <span className="w-1 h-1 bg-border rounded-full" />
                      <span>Exam Date: {new Date(exam.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-border/40">
                  <StatusBadge 
                    status={exam.completed ? 'Completed' : 'Not started'} 
                    onClick={() => cycleExamStatus(exam.id)} 
                    theme={theme} 
                    accentColor={accentColor} 
                  />
                  <button 
                    onClick={() => deleteExam(exam.id)}
                    className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                    title="Delete Exam"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredExams.length === 0 && (
          <div className="text-center py-16 bg-card/40 border border-dashed border-border/60 rounded-3xl">
            <Calendar size={42} className="mx-auto text-muted-foreground mb-3 opacity-30" />
            <p className="text-muted-foreground font-bold text-sm">No exams found in this view.</p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsExamModalOpen(true)}
              className="mt-4 rounded-xl font-bold text-xs"
            >
              <Plus size={14} className="mr-1.5" /> Add Exam
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(ExamTracker);
