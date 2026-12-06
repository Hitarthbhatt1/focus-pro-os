import React, { useState } from 'react';
import { Plus, Trash2, ChevronRight, FileText, Calendar as CalendarIcon, Filter, Search, MoreHorizontal, Clock, ArrowUpDown, CheckCircle2, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Assignment, Subject, AssignmentType, SubmissionStatus } from '../types';

interface AssignmentTrackerProps {
  assignments: Assignment[];
  subjects: Subject[];
  setIsAssignmentModalOpen: (val: boolean) => void;
  deleteAssignment: (id: string) => void;
  cycleAssignmentStatus: (id: string) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const AssignmentTracker = ({
  assignments,
  subjects,
  setIsAssignmentModalOpen,
  deleteAssignment,
  cycleAssignmentStatus,
  theme = 'dark',
  accentColor = 'green'
}: AssignmentTrackerProps) => {
  const [activeTab, setActiveTab] = useState<'Current' | 'By Course' | 'By Type' | 'Completed'>('Current');
  const [searchQuery, setSearchQuery] = useState('');

  const accentColors = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500'
  };

  const accentTextColors = {
    green: 'text-green-500',
    blue: 'text-blue-500',
    purple: 'text-purple-500',
    red: 'text-red-500',
    orange: 'text-orange-500'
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
      return `${weeks} week${weeks > 1 ? 's' : ''} ${remainingDays} day${remainingDays > 1 ? 's' : ''}`;
    }
    
    return `${days} day${days > 1 ? 's' : ''} ${hours} hour${hours > 1 ? 's' : ''}`;
  };

  const filteredAssignments = assignments.filter(a => {
    const matchesSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeTab === 'Completed') return a.status === 'Done' && matchesSearch;
    if (activeTab === 'Current') return a.status !== 'Done' && matchesSearch;
    return matchesSearch;
  });

  const getStatusColor = (status: SubmissionStatus) => {
    switch (status) {
      case 'Done': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'In progress': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Not started': return 'bg-muted-foreground/10 text-muted-foreground border-border/20';
      default: return 'bg-muted-foreground/10 text-muted-foreground border-border/20';
    }
  };

  const getTypeColor = (type: AssignmentType) => {
    switch (type) {
      case 'Lab Report': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'Essay': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'Presentation': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Group Assignment': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'Homework': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'Quiz': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default: return 'bg-muted-foreground/10 text-muted-foreground border-border/20';
    }
  };

  return (
    <div className="space-y-8 relative z-10">
      <div className="flex flex-col gap-6">
        <h3 className={`text-3xl font-serif italic font-bold text-foreground`}>Assignments</h3>
        
        <div className={`bg-card border-border/50 border rounded-[2rem] p-4 flex flex-col gap-6`}>
          {/* Toolbar */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-1 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 no-scrollbar">
              {['Current', 'By Course', 'By Type', 'Completed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeTab === tab ? `bg-card border-border/50 text-foreground` : 'text-muted-foreground hover:text-muted-foreground'}`}
                >
                  {tab === 'Current' && <FileText size={14} className="inline mr-2" />}
                  {tab === 'By Course' && <ArrowUpDown size={14} className="inline mr-2" />}
                  {tab === 'By Type' && <Filter size={14} className="inline mr-2" />}
                  {tab === 'Completed' && <CheckCircle2 size={14} className="inline mr-2" />}
                  {tab} Assignments
                </button>
              ))}
            </div>
            
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input 
                  type="text"
                  placeholder="Search assignments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs font-medium outline-none transition-all bg-card border-border/50 text-foreground border`}
                />
              </div>
              <button 
                onClick={() => setIsAssignmentModalOpen(true)}
                className={`flex items-center gap-2 px-4 py-2 ${accentColors[accentColor as keyof typeof accentColors]} text-white font-bold rounded-xl hover:opacity-90 transition-colors text-xs`}
              >
                New <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b ${'text-foreground bg-card'}`}>
                  <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Assignment Title</th>
                  <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Course</th>
                  <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Due Date</th>
                  <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Assignment Type</th>
                  <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Submission Status</th>
                  <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Time Remaining</th>
                  <th className="p-4"></th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {filteredAssignments.map((assignment) => (
                    <motion.tr 
                      key={assignment.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 450, damping: 25 }}
                      className={`group border-b bg-card border-border/50 transition-all`}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Edit2 size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-all cursor-pointer" />
                          <span className={`text-sm font-medium text-foreground`}>{assignment.title}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${subjects.find(s => s.id === assignment.subjectId)?.color.split(' ')[0] || 'bg-muted-foreground'}`} />
                          <span className="text-xs font-bold text-muted-foreground">{subjects.find(s => s.id === assignment.subjectId)?.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-xs font-medium text-muted-foreground">{new Date(assignment.dueDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold border ${getTypeColor(assignment.type)}`}>
                          {assignment.type}
                        </span>
                      </td>
                      <td className="p-4">
                        <button 
                          onClick={() => cycleAssignmentStatus(assignment.id)}
                          className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold border transition-all ${getStatusColor(assignment.status)}`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${assignment.status === 'Done' ? 'bg-emerald-500' : assignment.status === 'In progress' ? 'bg-blue-500' : 'bg-muted-foreground'}`} />
                          {assignment.status}
                        </button>
                      </td>
                      <td className="p-4">
                        <span className={`text-xs font-bold ${assignment.status === 'Done' ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                          {assignment.status === 'Done' ? 'Completed' : getTimeRemaining(assignment.dueDate)}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button onClick={() => deleteAssignment(assignment.id)} className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-red-500/50 hover:text-red-500 rounded-lg transition-all">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            {filteredAssignments.length === 0 && (
              <div className="p-12 text-center">
                <FileText size={48} className="mx-auto text-muted-foreground mb-4 opacity-20" />
                <p className="text-muted-foreground font-medium italic">No assignments found in this view.</p>
              </div>
            )}
          </div>
        </div>

        {/* Calendar View */}
        <div className={`bg-card border-border/50 border rounded-[2rem] p-8`}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button className={`p-2 rounded-xl bg-card border-border/50 transition-all`}>
                <ChevronRight className="rotate-180" size={20} />
              </button>
              <h4 className={`text-xl font-bold text-foreground`}>July - Aug 2025</h4>
              <button className={`p-2 rounded-xl bg-card border-border/50 transition-all`}>
                <ChevronRight size={20} />
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button className={`px-4 py-2 rounded-xl text-xs font-bold bg-card border-border/50 text-foreground`}>This Week</button>
              <button className={`px-4 py-2 rounded-xl text-xs font-bold text-muted-foreground hover:text-muted-foreground`}>This Month</button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px bg-secondary/50 border border-border/50 rounded-2xl overflow-hidden">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className={`p-4 text-center text-[10px] font-black text-muted-foreground uppercase tracking-widest bg-card border-border/50`}>
                {day}
              </div>
            ))}
            {Array.from({ length: 35 }).map((_, i) => {
              const day = i - 5; // Simplified calendar logic for demo
              const isToday = day === 27;
              const dayAssignments = assignments.filter(a => new Date(a.dueDate).getDate() === day && new Date(a.dueDate).getMonth() === 6); // July
              
              return (
                <div key={i} className={`min-h-[120px] p-4 bg-card border-border/50 transition-all relative group`}>
                  <span className={`text-xs font-bold ${isToday ? `${accentColors[accentColor as keyof typeof accentColors]} text-white w-6 h-6 rounded-full flex items-center justify-center` : 'text-muted-foreground'}`}>
                    {day > 0 && day <= 31 ? day : ''}
                  </span>
                  
                  <div className="mt-2 space-y-1">
                    {dayAssignments.map(a => (
                      <div key={a.id} className={`p-2 rounded-lg border ${getTypeColor(a.type)} text-[9px] font-bold leading-tight`}>
                        <div className="flex items-center gap-1 mb-1">
                          <FileText size={8} />
                          <span className="truncate">{a.title}</span>
                        </div>
                        <div className="flex items-center justify-between opacity-60">
                          <span>{subjects.find(s => s.id === a.subjectId)?.name}</span>
                          {a.status === 'Done' && <CheckCircle2 size={8} />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(AssignmentTracker);
