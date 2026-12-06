import React from 'react';
import { Plus, Edit2, ExternalLink, Trash2, CheckCircle2, Circle , Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Subject } from '../types';

interface CourseTrackerProps {
  subjects: Subject[];
  setIsSubjectModalOpen: (val: boolean) => void;
  setEditingSubject: (subject: Subject) => void;
  setIsEditSubjectModalOpen: (val: boolean) => void;
  deleteSubject: (id: string) => void;
  toggleChapter: (subjectId: string, chapterId: string) => void;
  setSelectedSubjectId: (id: string) => void;
  setIsChapterModalOpen: (val: boolean) => void;
  chartData: any[];
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const CourseTracker = ({
  subjects,
  setIsSubjectModalOpen,
  setEditingSubject,
  setIsEditSubjectModalOpen,
  deleteSubject,
  toggleChapter,
  setSelectedSubjectId,
  setIsChapterModalOpen,
  chartData,
  theme = 'dark',
  accentColor = 'green'
}: CourseTrackerProps) => {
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

  return (
    <div className="space-y-8 relative z-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h3 className={`text-2xl font-bold text-foreground`}>Syllabus Completion</h3>
        <button 
          onClick={() => setIsSubjectModalOpen(true)}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 ${accentColors[accentColor as keyof typeof accentColors]} text-white font-bold rounded-xl hover:opacity-90 transition-colors`}
        >
          <Plus size={18} /> Add Subject
        </button>
      </div>

      {/* Completion Graph */}
      <div className={`bg-card border-border/50 border rounded-2xl p-6 h-80`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke={'text-foreground bg-card'} vertical={false} />
            <XAxis dataKey="name" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} unit="%" />
            <Tooltip 
              contentStyle={{ backgroundColor: 'text-foreground bg-card', border: `1px solid ${'text-foreground bg-card'}`, borderRadius: '8px' }}
              itemStyle={{ color: 'text-foreground bg-card' }}
            />
            <Bar dataKey="percentage" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={`#${entry.color === 'blue-400' ? '60a5fa' : entry.color === 'indigo-400' ? '818cf8' : entry.color === 'emerald-400' ? '34d399' : entry.color === 'green-400' ? '4ade80' : entry.color === 'amber-400' ? 'fbbf24' : entry.color === 'cyan-400' ? '22d3ee' : 'c084fc'}`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map(subject => {
          const completed = subject.chapters.filter(c => c.completed).length;
          const total = subject.chapters.length;
          const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

          return (
            <div key={subject.id} className={`p-6 rounded-2xl border ${subject.color} flex flex-col gap-4 group text-foreground`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h4 className="text-lg font-bold">{subject.name}</h4>
                  <button 
                    onClick={() => {
                      setEditingSubject(subject);
                      setIsEditSubjectModalOpen(true);
                    }}
                    className={`p-1.5 opacity-0 group-hover:opacity-100 bg-card border-border/50 text-muted-foreground rounded transition-all`}
                    title="Edit Subject"
                  >
                    <Edit2 size={14} />
                  </button>
                  {subject.resourceLink && (
                    <a 
                      href={subject.resourceLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className={`p-1.5 opacity-0 group-hover:opacity-100 ${'text-foreground bg-card'} rounded transition-all`}
                      title="Open Resource"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                  <button 
                    onClick={() => deleteSubject(subject.id)}
                    className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-red-500/50 hover:text-red-500 rounded transition-all"
                    title="Remove Subject"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <span className="text-xs font-mono font-bold">{percentage}%</span>
              </div>
              
              <div className={`h-2 w-full bg-card border-border/50 rounded-full overflow-hidden`}>
                <div 
                  className="h-full bg-current transition-all duration-500" 
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="flex items-center justify-between mt-2">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Chapters</p>
                <button 
                  onClick={() => {
                    setSelectedSubjectId(subject.id);
                    setIsChapterModalOpen(true);
                  }}
                  className={`p-1 rounded-lg bg-card border-border/50 text-muted-foreground transition-all`}
                  title="Add Chapter"
                >
                  <Plus size={14} />
                </button>
              </div>

              {subject.certificate && (
                <div className="mt-2">
                  <a href={subject.certificate} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-2 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 hover:text-amber-600 transition-colors rounded-xl font-bold text-xs uppercase tracking-wider">
                    <Award size={14} /> View Certificate
                  </a>
                </div>
              )}
              <div className="flex flex-col gap-2 mt-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {subject.chapters.map(chapter => (
                  <div 
                    key={chapter.id}
                    onClick={() => toggleChapter(subject.id, chapter.id)}
                    className={`flex items-center gap-3 p-2 rounded-lg bg-card border-border/50 cursor-pointer transition-colors`}
                  >
                    {chapter.completed ? (
                      <CheckCircle2 size={16} className="text-current" />
                    ) : (
                      <Circle size={16} className="opacity-30" />
                    )}
                    <span className={`text-xs font-medium ${chapter.completed ? 'line-through opacity-50' : ''}`}>
                      {chapter.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(CourseTracker);
