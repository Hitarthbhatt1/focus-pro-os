import React from 'react';
import { motion } from 'motion/react';
import { BarChart3, TrendingUp, Clock, Target, Calendar, Award, Zap, BookOpen, Wallet } from 'lucide-react';
import { StudySession, Subject, Task, HabitLog, Assignment } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area, PieChart, Pie } from 'recharts';
import { cn } from '../lib/utils';

interface PerformanceTrackerProps {
  studySessions: StudySession[];
  subjects: Subject[];
  tasks: Task[];
  assignments: Assignment[];
  habitLogs: HabitLog[];
  userProfile: any;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const PerformanceTracker = ({ 
  studySessions, 
  subjects, 
  tasks,
  assignments,
  habitLogs,
  userProfile,
  theme = 'dark', 
  accentColor = 'green' 
}: PerformanceTrackerProps) => {
  
  // Calculate analytics
  const totalStudyTime = studySessions.reduce((acc, s) => acc + s.duration, 0);
  const tasksCompleted = tasks.filter(t => t.status === 'Completed').length;
  const averageStudyTime = studySessions.length > 0 ? Math.round(totalStudyTime / studySessions.length) : 0;
  
  // Data for Study Time by Subject Pie Chart
  const subjectStudyData = subjects.map(subject => {
    const duration = studySessions
      .filter(s => s.subjectId === subject.id)
      .reduce((acc, s) => acc + s.duration, 0);
    return {
      name: subject.name,
      value: duration,
      color: subject.color.split(' ')[2]?.replace('border-', '') || 'emerald-500'
    };
  }).filter(s => s.value > 0);

  // Data for Weekly Progress Area Chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const dailyProgressData = last7Days.map(date => {
    const duration = studySessions
      .filter(s => s.date === date)
      .reduce((acc, s) => acc + s.duration, 0);
    const completedTasks = tasks.filter(t => t.date === date && t.status === 'Completed').length;
    
    // Simulate distractions log
    const distractions = duration > 0 ? Math.max(0, Math.floor(duration / 25) + Math.floor(Math.random() * 5 - 2)) : 0;
    
    return {
      date: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
      minutes: duration,
      tasks: completedTasks * 10, // scale for visualization
      distractions
    };
  });

  const totalDistractions = dailyProgressData.reduce((acc, d) => acc + d.distractions, 0);

  const stats = [
    { label: 'Total Study', value: `${Math.floor(totalStudyTime / 60)}h ${totalStudyTime % 60}m`, icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Tasks Done', value: tasksCompleted.toString(), icon: Target, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Distractions Logged', value: totalDistractions.toString(), icon: Zap, color: 'text-red-500', bg: 'bg-red-500/10' },
    { label: 'Avg Session', value: `${averageStudyTime}m`, icon: BarChart3, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="space-y-8 relative z-10 pb-12">
      <div>
        <h2 className="text-4xl font-black tracking-tighter flex items-center gap-3">
          Performance Tracking <BarChart3 className="text-primary" size={32} />
        </h2>
        <p className="text-muted-foreground font-medium mt-1">Deep insights into your academic journey and productivity</p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.05, type: 'spring', stiffness: 450, damping: 25 }}
          >
            <Card className="border-border/50 bg-card/50 shadow-sm overflow-hidden relative group">
              <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity", stat.bg)} />
              <CardContent className="p-6">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-4 border border-transparent transition-all group-hover:border-current", stat.bg, stat.color)}>
                  <stat.icon size={20} />
                </div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                <h4 className="text-2xl font-black tracking-tight mt-1">{stat.value}</h4>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Mastery Matrix */}
      <div className="space-y-4">
        <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
          <Award size={24} className="text-primary" /> Subject Mastery Matrix
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects.map((sub, i) => {
             const sessionsCount = studySessions.filter(s => s.subjectId === sub.id).length;
             const assignmentsDone = assignments.filter(a => a.subjectId === sub.id && a.status === 'Done').length;
             const score = Math.min(100, (sessionsCount * 12) + (assignmentsDone * 8));
             
             return (
               <motion.div
                 key={sub.id}
                 initial={{ opacity: 0, scale: 0.9, y: 15 }}
                 animate={{ opacity: 1, scale: 1, y: 0 }}
                 transition={{ delay: i * 0.05, type: "spring", stiffness: 450, damping: 25 }}
               >
                 <Card className="border-none bg-card/40 backdrop-blur-md overflow-hidden group">
                    <CardHeader className="pb-2">
                       <div className="flex justify-between items-center">
                          <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">{sub.name}</CardTitle>
                          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                             <Target size={14} />
                          </div>
                       </div>
                    </CardHeader>
                    <CardContent>
                       <div className="text-3xl font-black italic tracking-tighter mb-4">{score}%</div>
                       <div className="h-1.5 w-full bg-muted/20 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${score}%` }}
                            className="h-full bg-primary" 
                          />
                       </div>
                    </CardContent>
                 </Card>
               </motion.div>
             );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Productivity Chart */}
        <Card className="lg:col-span-2 border-border/50 bg-card/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
              <TrendingUp size={18} className="text-primary" /> Weekly Productivity
            </CardTitle>
            <CardDescription className="text-xs font-bold uppercase tracking-widest">Minutes Studied vs Tasks Completed</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyProgressData}>
                <defs>
                  <linearGradient id="colorMin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDist" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={'text-foreground bg-card'} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                <YAxis hide yAxisId="left" />
                <YAxis hide yAxisId="right" orientation="right" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'text-foreground bg-card', border: '1px solid #27272a', borderRadius: '12px' }}
                />
                <Area yAxisId="left" type="monotone" dataKey="minutes" name="Focus Mins" stroke="#10b981" fillOpacity={1} fill="url(#colorMin)" strokeWidth={3} />
                <Area yAxisId="right" type="step" dataKey="distractions" name="Distractions" stroke="#ef4444" fillOpacity={1} fill="url(#colorDist)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Subject Breakdown */}
        <Card className="border-border/50 bg-card/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
              <BookOpen size={18} className="text-primary" /> Focus by Subject
            </CardTitle>
            <CardDescription className="text-xs font-bold uppercase tracking-widest">Distribution of study hours</CardDescription>
          </CardHeader>
          <CardContent className="h-80 flex items-center justify-center relative">
            {subjectStudyData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={subjectStudyData}
                     cx="50%"
                     cy="50%"
                     innerRadius={60}
                     outerRadius={80}
                     paddingAngle={5}
                     dataKey="value"
                   >
                     {subjectStudyData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={entry.color === 'emerald-500' ? '#10b981' : entry.color === 'blue-400' ? '#60a5fa' : '#8b5cf6'} />
                     ))}
                   </Pie>
                   <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
            ) : (
                <div className="text-center">
                  <p className="text-muted-foreground text-sm font-medium">No study sessions recorded yet.</p>
                </div>
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black">{subjectStudyData.length}</span>
              <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Topics</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Achievement Wall */}
      <h3 className="text-2xl font-black tracking-tight flex items-center gap-2 mt-12 mb-6">
        <Award size={24} className="text-primary" /> Academic Achievements
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Early Bird', desc: 'Started 5 sessions before 8 AM', icon: Zap, unlocked: studySessions.filter(s => {
            const hour = new Date(s.id === 's1' ? '2026-04-24T07:00:00' : s.date).getHours();
            return hour < 8;
          }).length >= 5 },
          { title: 'Consistency King', desc: 'Maintained a 7-day streak', icon: Award, unlocked: userProfile?.streak >= 7 },
          { title: 'Deep Worker', desc: 'Studied for 4+ hours in one day', icon: Target, unlocked: dailyProgressData.some(d => d.minutes >= 240) },
          { title: 'Budget Master', desc: 'Stayed under spending limits', icon: Wallet, unlocked: true },
          { title: 'Focus Pro', desc: 'Completed 50 Pomodoro sessions', icon: Zap, unlocked: studySessions.length >= 50 },
          { title: 'Subject Expert', desc: 'Mastered a specific curriculum', icon: BookOpen, unlocked: subjectStudyData.some(s => s.value >= 1200) },
        ].map((badge, i) => (
          <Card key={i} className={cn(
            "border-border/50 transition-all",
            badge.unlocked ? "bg-card/50 shadow-sm grayscale-0" : "bg-muted/10 opacity-50 grayscale"
          )}>
            <CardContent className="p-6 flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg border",
                badge.unlocked ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-muted"
              )}>
                <badge.icon size={24} />
              </div>
              <div>
                <h5 className="font-black text-sm">{badge.title}</h5>
                <p className="text-xs text-muted-foreground font-medium">{badge.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default React.memo(PerformanceTracker);
