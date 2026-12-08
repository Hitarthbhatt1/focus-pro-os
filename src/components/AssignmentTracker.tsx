import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
  FileText,
  Filter,
  Search,
  Clock,
  ArrowUpDown,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  ListChecks
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Assignment, Subject, AssignmentType, SubmissionStatus, TaskPriority } from '../types';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface AssignmentTrackerProps {
  assignments: Assignment[];
  subjects: Subject[];
  setIsAssignmentModalOpen: (val: boolean) => void;
  deleteAssignment: (id: string) => void;
  cycleAssignmentStatus: (id: string) => void;
  onAddTask?: (
    title: string,
    status: any,
    priority: TaskPriority,
    dueDate?: string,
    estimatedDuration?: number,
    subtasks?: any[],
    category?: string,
    subCategory?: string
  ) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const AssignmentTracker = ({
  assignments,
  subjects,
  setIsAssignmentModalOpen,
  deleteAssignment,
  cycleAssignmentStatus,
  onAddTask,
  accentColor = 'green'
}: AssignmentTrackerProps) => {
  const [activeTab, setActiveTab] = useState<'Current' | 'By Course' | 'By Type' | 'Completed'>('Current');
  const [searchQuery, setSearchQuery] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const accentColors = {
    green: 'bg-emerald-600',
    blue: 'bg-blue-600',
    purple: 'bg-purple-600',
    red: 'bg-rose-600',
    orange: 'bg-amber-600'
  };

  const getTimeRemaining = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diff = due.getTime() - now.getTime();
    if (diff <= 0) return 'Overdue';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days >= 7) {
      const weeks = Math.floor(days / 7);
      const remainingDays = days % 7;
      return `${weeks}w ${remainingDays}d`;
    }

    return `${days}d ${hours}h`;
  };

  const stats = useMemo(() => {
    const now = new Date();
    const active = assignments.filter((a) => a.status !== 'Done');
    const overdue = active.filter((a) => new Date(a.dueDate).getTime() < now.getTime()).length;
    const dueSoon = active.filter((a) => {
      const diffDays = (new Date(a.dueDate).getTime() - now.getTime()) / (1000 * 3600 * 24);
      return diffDays >= 0 && diffDays <= 7;
    }).length;
    const completed = assignments.filter((a) => a.status === 'Done').length;
    return { activeCount: active.length, overdue, dueSoon, completed };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const list = assignments.filter((a) => {
      const subjName = subjects.find((s) => s.id === a.subjectId)?.name.toLowerCase() || '';
      const matchesSearch =
        a.title.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q) ||
        subjName.includes(q);
      if (activeTab === 'Completed') return a.status === 'Done' && matchesSearch;
      if (activeTab === 'Current') return a.status !== 'Done' && matchesSearch;
      return matchesSearch;
    });

    if (activeTab === 'By Course') {
      return [...list].sort((a, b) => {
        const sA = subjects.find((s) => s.id === a.subjectId)?.name || 'ZZZ';
        const sB = subjects.find((s) => s.id === b.subjectId)?.name || 'ZZZ';
        return sA.localeCompare(sB);
      });
    }
    if (activeTab === 'By Type') {
      return [...list].sort((a, b) => a.type.localeCompare(b.type));
    }
    return [...list].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [assignments, subjects, searchQuery, activeTab]);

  const handleBreakIntoMilestones = (assignment: Assignment) => {
    if (!onAddTask) {
      toast.info('Task handler unavailable.');
      return;
    }
    const courseName = subjects.find((s) => s.id === assignment.subjectId)?.name || 'Coursework';
    const subtasks = [
      {
        id: `ms_1_${Date.now()}`,
        title: `1. Read prompt, rubric & outline core requirements for ${assignment.title}`,
        completed: false
      },
      {
        id: `ms_2_${Date.now()}`,
        title: `2. Complete first draft / implementation & verify calculations`,
        completed: false
      },
      {
        id: `ms_3_${Date.now()}`,
        title: `3. Final proofread, formatting check & submit before deadline`,
        completed: false
      }
    ];

    onAddTask(
      `[Assignment] ${assignment.title}`,
      'Not started',
      'High',
      assignment.dueDate,
      60,
      subtasks,
      'Academic',
      courseName
    );
    toast.success(`Created milestone task with 3 steps for "${assignment.title}" in your To-Do List!`);
  };

  const getStatusColor = (status: SubmissionStatus) => {
    switch (status) {
      case 'Done':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'In progress':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default:
        return 'bg-muted-foreground/10 text-muted-foreground border-border/20';
    }
  };

  const getTypeColor = (type: AssignmentType) => {
    switch (type) {
      case 'Lab Report':
        return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'Essay':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'Presentation':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Group Assignment':
        return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Homework':
        return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'Quiz':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default:
        return 'bg-muted-foreground/10 text-muted-foreground border-border/20';
    }
  };

  // Real Dynamic Calendar Grid Calculation
  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: { day: number | null; dateStr: string | null }[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateStr: iso });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, dateStr: null });
    }
    return cells;
  }, [calendarMonth]);

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6 relative z-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-3xl font-bold text-foreground tracking-tight">
            Assignment & Milestone Tracker
          </h3>
          <p className="text-sm text-muted-foreground">
            Track course submissions, break assignments into 3-step milestones, and view monthly deadlines
          </p>
        </div>
        <button
          onClick={() => setIsAssignmentModalOpen(true)}
          className={`flex items-center justify-center gap-2 px-5 py-2.5 ${
            accentColors[accentColor as keyof typeof accentColors]
          } text-white font-bold rounded-xl hover:opacity-90 transition-colors text-xs shadow-sm`}
        >
          <Plus size={16} /> New Assignment
        </button>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border/60 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Active Queue</p>
            <p className="text-2xl font-black mt-1 tabular-nums">{stats.activeCount}</p>
          </div>
          <FileText size={22} className="text-muted-foreground opacity-50" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/60 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Due in 7 Days</p>
            <p className="text-2xl font-black text-amber-500 mt-1 tabular-nums">{stats.dueSoon}</p>
          </div>
          <Clock size={22} className="text-amber-500 opacity-70" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/60 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Overdue</p>
            <p className="text-2xl font-black text-rose-500 mt-1 tabular-nums">{stats.overdue}</p>
          </div>
          <AlertTriangle size={22} className="text-rose-500 opacity-70" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/60 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Submitted</p>
            <p className="text-2xl font-black text-emerald-500 mt-1 tabular-nums">{stats.completed}</p>
          </div>
          <CheckCircle2 size={22} className="text-emerald-500 opacity-70" />
        </div>
      </div>

      <div className="bg-card border-border/60 border rounded-2xl p-5 flex flex-col gap-5">
        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 no-scrollbar">
            {(['Current', 'By Course', 'By Type', 'Completed'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border',
                  activeTab === tab
                    ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                    : 'bg-background text-muted-foreground border-border/50 hover:text-foreground'
                )}
              >
                {tab === 'Current' && <FileText size={13} className="inline mr-1.5" />}
                {tab === 'By Course' && <ArrowUpDown size={13} className="inline mr-1.5" />}
                {tab === 'By Type' && <Filter size={13} className="inline mr-1.5" />}
                {tab === 'Completed' && <CheckCircle2 size={13} className="inline mr-1.5" />}
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={15} />
            <input
              type="text"
              placeholder="Filter by title, course, or type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs font-medium outline-none transition-all bg-background border-border/60 text-foreground border focus:border-primary"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border/60">
                <th className="p-3.5 text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  Assignment Title
                </th>
                <th className="p-3.5 text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  Course
                </th>
                <th className="p-3.5 text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  Due Date
                </th>
                <th className="p-3.5 text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  Type
                </th>
                <th className="p-3.5 text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="p-3.5 text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  Countdown
                </th>
                <th className="p-3.5 text-right text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filteredAssignments.map((assignment) => {
                  const remaining = getTimeRemaining(assignment.dueDate);
                  const isOverdue = remaining === 'Overdue' && assignment.status !== 'Done';

                  return (
                    <motion.tr
                      key={assignment.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className="group border-b border-border/40 hover:bg-muted/20 transition-all"
                    >
                      <td className="p-3.5">
                        <span
                          className={cn(
                            'text-sm font-bold',
                            assignment.status === 'Done'
                              ? 'line-through text-muted-foreground'
                              : 'text-foreground'
                          )}
                        >
                          {assignment.title}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${
                              subjects.find((s) => s.id === assignment.subjectId)?.color.split(' ')[0] ||
                              'bg-emerald-500'
                            }`}
                          />
                          <span className="text-xs font-semibold text-muted-foreground">
                            {subjects.find((s) => s.id === assignment.subjectId)?.name || 'General'}
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="text-xs font-medium text-muted-foreground tabular-nums">
                          {new Date(assignment.dueDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold border ${getTypeColor(
                            assignment.type
                          )}`}
                        >
                          {assignment.type}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => cycleAssignmentStatus(assignment.id)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold border transition-all ${getStatusColor(
                            assignment.status
                          )}`}
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              assignment.status === 'Done'
                                ? 'bg-emerald-500'
                                : assignment.status === 'In progress'
                                ? 'bg-blue-500'
                                : 'bg-muted-foreground'
                            }`}
                          />
                          {assignment.status}
                        </button>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={cn(
                            'text-xs font-bold tabular-nums',
                            assignment.status === 'Done'
                              ? 'text-emerald-500'
                              : isOverdue
                              ? 'text-rose-500'
                              : 'text-foreground'
                          )}
                        >
                          {assignment.status === 'Done' ? 'Completed' : remaining}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {assignment.status !== 'Done' && onAddTask && (
                            <button
                              type="button"
                              onClick={() => handleBreakIntoMilestones(assignment)}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/25 text-[10px] font-extrabold flex items-center gap-1 transition-all"
                              title="Create a 3-step milestone task in your To-Do List"
                            >
                              <ListChecks size={12} /> + Milestones
                            </button>
                          )}
                          <button
                            onClick={() => deleteAssignment(assignment.id)}
                            className="p-1.5 hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 rounded-lg transition-all"
                            title="Delete assignment"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
          {filteredAssignments.length === 0 && (
            <div className="p-12 text-center">
              <FileText size={40} className="mx-auto text-muted-foreground mb-3 opacity-20" />
              <p className="text-muted-foreground font-medium text-sm">No assignments found in this view.</p>
            </div>
          )}
        </div>
      </div>

      {/* Real Dynamic Interactive Calendar View */}
      <div className="bg-card border-border/60 border rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                )
              }
              className="p-2 rounded-xl bg-background border border-border/60 hover:bg-muted transition-all"
              title="Previous Month"
            >
              <ChevronLeft size={18} />
            </button>
            <h4 className="text-lg font-bold text-foreground min-w-[160px] text-center">
              {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h4>
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                )
              }
              className="p-2 rounded-xl bg-background border border-border/60 hover:bg-muted transition-all"
              title="Next Month"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
            }}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-background border border-border/60 hover:bg-muted text-foreground"
          >
            Jump to Current Month
          </button>
        </div>

        <div className="grid grid-cols-7 gap-px bg-border/50 border border-border/50 rounded-2xl overflow-hidden">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div
              key={day}
              className="p-3 text-center text-[10px] font-black text-muted-foreground uppercase tracking-widest bg-card"
            >
              {day}
            </div>
          ))}
          {calendarCells.map((cell, i) => {
            const isToday = cell.dateStr === todayIso;
            const dayAssignments = cell.dateStr
              ? assignments.filter((a) => a.dueDate.startsWith(cell.dateStr!))
              : [];

            return (
              <div
                key={i}
                className={cn(
                  'min-h-[100px] p-2.5 bg-card transition-all relative',
                  !cell.day && 'bg-background/40 opacity-50'
                )}
              >
                {cell.day && (
                  <span
                    className={cn(
                      'text-xs font-bold inline-flex items-center justify-center',
                      isToday
                        ? `${accentColors[accentColor as keyof typeof accentColors]} text-white w-6 h-6 rounded-full`
                        : 'text-muted-foreground'
                    )}
                  >
                    {cell.day}
                  </span>
                )}

                <div className="mt-1.5 space-y-1">
                  {dayAssignments.map((a) => (
                    <div
                      key={a.id}
                      onClick={() => cycleAssignmentStatus(a.id)}
                      title={`Click to toggle status (${a.status})`}
                      className={cn(
                        'p-1.5 rounded-md border text-[10px] font-bold leading-tight cursor-pointer truncate',
                        getTypeColor(a.type),
                        a.status === 'Done' && 'line-through opacity-60'
                      )}
                    >
                      {a.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default React.memo(AssignmentTracker);
