import React from 'react';
import { motion } from 'motion/react';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Target, 
  Wallet, 
  Heart, 
  GraduationCap,
  Sparkles,
  ChevronRight,
  AlertCircle,
  Lightbulb,
  Moon,
  Droplets,
  TriangleAlert,
  ZapOff,
  Users,
  CreditCard
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  ComposedChart,
  AreaChart,
  Area,
  Bar
} from 'recharts';
import { Transaction, Habit, StudySession, Task, ProblemSolution } from '../types';
import { ProblemDetectionService } from '../services/ProblemDetectionService';

interface InsightsHubProps {
  transactions: Transaction[];
  habits: Habit[];
  studySessions: StudySession[];
  tasks: Task[];
  userProfile: any;
}

const correlationData = [
  { day: 'Mon', focus: 300, wellness: 80, spending: 200 },
  { day: 'Tue', focus: 240, wellness: 60, spending: 450 },
  { day: 'Wed', focus: 360, wellness: 95, spending: 150 },
  { day: 'Thu', focus: 180, wellness: 40, spending: 800 },
  { day: 'Fri', focus: 420, wellness: 90, spending: 300 },
  { day: 'Sat', focus: 120, wellness: 30, spending: 1200 },
  { day: 'Sun', focus: 90, wellness: 70, spending: 600 },
];

export default function InsightsHub({ 
  transactions, 
  habits, 
  studySessions, 
  tasks,
  userProfile 
}: InsightsHubProps) {
  const detectedProblems = ProblemDetectionService.detectProblems(transactions, studySessions, habits, tasks);

  const academicScore = Math.min(100, Math.round((tasks.filter(t => t.status === 'Completed').length / (tasks.length || 1)) * 50 + (studySessions.length * 5)));
  const financialScore = Math.min(100, Math.max(0, 100 - (transactions.filter(t => t.type === 'expense').length * 2)));

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const weeklyVelocityData = last7Days.map(day => {
    // Attempt to match completion date if available, otherwise just use task's main date
    // (Assuming tasks don't store exact completion date, we'll approximate based on date property or just count all completed tasks that fall on this day)
    const completedTasks = tasks.filter(t => t.status === 'Completed' && (t.date === day || (t.dueDate && t.dueDate.startsWith(day)))).length;
    const studiedMinutes = studySessions.filter(s => s.date.startsWith(day)).reduce((acc, curr) => acc + curr.duration, 0);
    const studiedHours = Number((studiedMinutes / 60).toFixed(1));
    return {
      name: new Date(day).toLocaleDateString('en-US', { weekday: 'short' }),
      tasks: completedTasks,
      hours: studiedHours
    };
  });

  const routineScore = Math.min(100, Math.round((habits.reduce((acc, h) => acc + (h.current / h.goal), 0) / (habits.length || 1)) * 100));

  const totalStudyMins = studySessions.reduce((acc, s) => acc + s.duration, 0);
  const totalTasksComp = tasks.filter(t => t.status === 'Completed').length;
  const healthScore = Math.round((academicScore + financialScore + routineScore) / 3);

  const last30Days = React.useMemo(() => {
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStr = d.toISOString().split('T')[0];
      // Tasks from this day: created on this day or due this day
      const tasksOnDay = tasks.filter(t => t.date === dayStr || (t.dueDate && t.dueDate.startsWith(dayStr)));
      // To avoid duplicates if same
      const uniqueTasksIds = Array.from(new Set(tasksOnDay.map(t => t.id)));
      const uniqueTasks = uniqueTasksIds.map(id => tasks.find(t => t.id === id)!);
      
      const total = uniqueTasks.length;
      const completed = uniqueTasks.filter(t => t.status === 'Completed').length;
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      days.push({ date: dayStr.substring(5).replace('-', '/'), rate, total, completed });
    }
    return days;
  }, [tasks]);

  return (
    <div className="space-y-8 pb-20">
      {/* Weekly Intelligence Recap */}
      <Card className="border-none bg-card border border-white/5 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-8 opacity-5 scale-150 group-hover:rotate-6 transition-transform duration-700">
           <Zap size={140} className="text-primary" />
         </div>
         <CardHeader className="pb-2 border-b border-border/50 bg-accent/20">
            <div className="flex justify-between items-center">
               <Badge className="bg-primary/20 text-primary border-none text-[9px] uppercase font-black tracking-widest px-3 italic">
                 Weekly Recap Report
               </Badge>
               <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-50">APR 21 - APR 27, 2026</span>
            </div>
         </CardHeader>
         <CardContent className="pt-8 pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
               <div className="space-y-2">
                  <h3 className="text-4xl font-black italic tracking-tighter uppercase leading-none">
                     {healthScore > 80 ? 'Deep Work Warrior' : healthScore > 60 ? 'Striving Scholar' : 'Calibration Required'}
                  </h3>
                  <p className="text-muted-foreground text-xs font-medium italic max-w-md">
                     You focused for {Math.round(totalStudyMins / 60)}h this week across {studySessions.length} sessions. 
                     Consistency is {healthScore > 70 ? 'elite' : 'stable'}, but weekend spending spikes are hindering financial growth.
                  </p>
               </div>
               
               <div className="flex gap-6">
                  {[
                    { label: 'Work Output', val: `${totalTasksComp}/${tasks.length}`, sub: 'Tasks Done' },
                    { label: 'Study Volume', val: `${Math.round(totalStudyMins / 60)}h`, sub: 'Time Spent' },
                    { label: 'Life Balance', val: `${healthScore}%`, sub: 'Holistic Score' },
                  ].map((stat, i) => ( stat.label &&
                    <div key={i} className="text-right">
                       <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest leading-none mb-1">{stat.label}</p>
                       <p className="text-xl font-black tracking-tighter text-primary italic leading-none">{stat.val}</p>
                       <p className="text-[9px] font-bold text-muted-foreground/60 uppercase mt-1">{stat.sub}</p>
                    </div>
                  ))}
               </div>
            </div>
         </CardContent>
      </Card>

      <div className="flex flex-col gap-2">
        <h2 className="text-4xl font-black tracking-tighter flex items-center gap-3">
          Insights Hub <Sparkles className="text-primary" size={32} />
        </h2>
        <p className="text-muted-foreground font-medium italic">Cross-domain intelligence for the balanced student life.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', delay: 0.2 }}
        className="w-full"
      >
        <Card className="border-border/50 bg-card/50">
           <CardHeader>
             <CardTitle className="text-xl font-bold flex items-center gap-2 text-primary">
                <Target size={20} /> 30-Day Task Completion Rate
             </CardTitle>
             <CardDescription>Your task execution success rate over the last month.</CardDescription>
           </CardHeader>
           <CardContent className="h-64 sm:h-80 w-full pt-4">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={last30Days} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                  <XAxis dataKey="date" strokeOpacity={0.3} tick={{fontSize: 10}} tickMargin={10} />
                  <YAxis strokeOpacity={0.3} tick={{fontSize: 10}} unit="%" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', borderRadius: '12px', fontSize: '12px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area type="monotone" dataKey="rate" name="Completion %" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRate)" />
               </AreaChart>
             </ResponsiveContainer>
           </CardContent>
        </Card>
      </motion.div>

      {/* Strength & Weakness Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
           initial={{ opacity: 0, x: -20, scale: 0.95 }}
           animate={{ opacity: 1, x: 0, scale: 1 }}
           transition={{ type: "spring", stiffness: 450, damping: 25 }}
        >
          <Card className="border-none bg-emerald-500/5 border-l-4 border-l-emerald-500 h-full">
            <CardHeader>
              <CardTitle className="text-lg font-black flex items-center gap-2 text-emerald-600">
                <TrendingUp size={20} /> Current Strengths
              </CardTitle>
              <CardDescription>Areas where you are significantly outperforming your peers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               {[
                 { label: 'Deep Focus sessions', desc: 'Top 5% of users this week.', value: 85 },
                 { label: 'Academic consistency', desc: 'Tasks completed within 12h of creation.', value: 92 },
                 { label: 'Morning Routine', desc: '90% habit completion before 10 AM.', value: 78 }
               ].map((s, i) => (
                 <div key={i} className="space-y-1">
                   <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                      <span>{s.label}</span>
                      <span className="text-emerald-500">{s.value}%</span>
                   </div>
                   <Progress value={s.value} className="h-1.5 bg-emerald-500/10" />
                   <p className="text-[10px] text-muted-foreground font-medium">{s.desc}</p>
                 </div>
               ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
           initial={{ opacity: 0, x: 20, scale: 0.95 }}
           animate={{ opacity: 1, x: 0, scale: 1 }}
           transition={{ type: "spring", stiffness: 450, damping: 25, delay: 0.1 }}
        >
          <Card className="border-none bg-indigo-500/5 border-l-4 border-l-indigo-500 h-full">
            <CardHeader>
              <CardTitle className="text-lg font-black flex items-center gap-2 text-indigo-600">
                <Sparkles size={20} /> Growth Opportunities
              </CardTitle>
              <CardDescription>Areas where small tweaks will yield massive improvements.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               {[
                 { label: 'Financial discipline', desc: 'Weekend spending 3x weekday average.', value: 35 },
                 { label: 'Sleep Hygiene', desc: 'Average bedtime 2:40 AM (Goal: 12:00 AM).', value: 45 },
                 { label: 'Subject Balance', desc: '80% focus on Coding, 5% on Humanities.', value: 20 }
               ].map((s, i) => (
                 <div key={i} className="space-y-1">
                   <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                      <span>{s.label}</span>
                      <span className="text-indigo-500">{s.value}%</span>
                   </div>
                   <Progress value={s.value} className="h-1.5 bg-indigo-500/10" />
                   <p className="text-[10px] text-muted-foreground font-medium">{s.desc}</p>
                 </div>
               ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Brain Analysis Section */}
      <div className="space-y-6">
        <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
          <Brain size={28} className="text-primary" /> Active Problem Analysis
        </h3>
        
        {detectedProblems.length === 0 ? (
          <Card className="border-none bg-muted/20 flex flex-col items-center justify-center py-12 text-center">
            <Sparkles className="text-primary/40 mb-4" size={48} />
            <p className="font-bold text-lg">Your student life operating system is optimized.</p>
            <p className="text-sm text-muted-foreground">No critical bottlenecks detected this week.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {detectedProblems.map((prob) => {
              const Icon = {
                Wallet: Wallet,
                Moon: Moon,
                Droplets: Droplets,
                AlertTriangle: TriangleAlert,
                ZapOff: ZapOff,
                Users: Users,
                CreditCard: CreditCard,
                AlertCircle: AlertCircle
              }[prob.icon as any] || AlertCircle;

              return (
                <Card key={prob.id} className="border-none bg-muted/10 overflow-hidden relative group">
                  <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Icon size={64} />
                  </div>
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[9px] font-black uppercase tracking-widest leading-none">
                        {prob.category}
                      </div>
                    </div>
                    <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
                      <Icon size={20} className="text-primary" /> {prob.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm font-medium text-destructive">{prob.problem}</p>
                    <div className="p-4 rounded-xl bg-card border border-border/50 space-y-2">
                       <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500">
                          <Lightbulb size={12} /> AI Suggested Solution
                       </div>
                       <p className="text-xs italic leading-relaxed text-muted-foreground">{prob.solution}</p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full rounded-xl font-black uppercase tracking-widest text-[9px] hover:bg-primary hover:text-primary-foreground transition-all"
                      onClick={() => {
                        toast.promise(
                          new Promise((resolve) => setTimeout(resolve, 1500)),
                          {
                            loading: `Deploying ${prob.fixAction || 'Solution'}...`,
                            success: `${prob.fixAction || 'Solution'} active!`,
                            error: 'Engine failed to initialize.',
                          }
                        );
                      }}
                    >
                      {prob.fixAction || 'Apply Solution Engine'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      
      {/* Weekly Velocity */}
      <Card className="border-border/50 bg-card/50 mb-6">
        <CardHeader>
          <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
            <TrendingUp size={24} className="text-emerald-500" /> Weekly Velocity
          </CardTitle>
          <CardDescription>Trend of completed tasks vs hours studied over the last 7 days.</CardDescription>
        </CardHeader>
        <CardContent className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={weeklyVelocityData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
              <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '12px' }}
                itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="top" align="right" />
              <Bar yAxisId="left" dataKey="tasks" name="Completed Tasks" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.8} />
              <Line yAxisId="right" type="monotone" dataKey="hours" name="Study Hours" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Cross-Domain Trends */}
      <Card className="border-border/50 bg-card/50 md">
        <CardHeader>
          <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
            <TrendingUp size={24} className="text-indigo-500" /> Life Correlation Index
          </CardTitle>
          <CardDescription>Correlation between focus, wellness, and financial patterns.</CardDescription>
        </CardHeader>
        <CardContent className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={correlationData}>
              <defs>
                <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
              <XAxis dataKey="day" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="left" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis yAxisId="right" orientation="right" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '12px' }}
                itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
              />
              <Legend verticalAlign="top" align="right" />
              <Area yAxisId="left" type="monotone" dataKey="focus" name="Focus (mins)" fill="url(#focusGrad)" stroke="#10b981" strokeWidth={3} />
              <Line yAxisId="left" type="step" dataKey="wellness" name="Wellness %" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
              <Bar yAxisId="right" dataKey="spending" name="Spending (₹)" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.3} />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* AI Progress Mentor Step-by-Step */}
      <div className="space-y-6">
         <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
            <Brain size={28} className="text-primary" /> AI Progress Mentor
         </h3>
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="border-none bg-gradient-to-br from-indigo-600 to-indigo-900 text-white shadow-xl">
               <CardHeader>
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <Target size={16} className="text-emerald-300" /> Milestone 1
                  </CardTitle>
               </CardHeader>
               <CardContent className="space-y-4">
                  <p className="font-bold text-lg italic">"Calibrate your spending pattern."</p>
                  <ul className="space-y-2">
                     <li className="flex items-center gap-3 text-xs opacity-90">
                        <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-[10px]">1</div>
                        Set a weekend food budget limit (₹500).
                     </li>
                     <li className="flex items-center gap-3 text-xs opacity-90">
                        <div className="w-5 h-5 rounded-full bg-accent/50 flex items-center justify-center text-[10px]">2</div>
                        Log every small transaction in "Finance".
                     </li>
                  </ul>
                  <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl font-black uppercase tracking-widest text-[10px]">Execute Plan</Button>
               </CardContent>
            </Card>

            <Card className="border-none bg-gradient-to-br from-emerald-600 to-emerald-900 text-white shadow-xl">
               <CardHeader>
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <Zap size={16} className="text-amber-300" /> Milestone 2
                  </CardTitle>
               </CardHeader>
               <CardContent className="space-y-4">
                  <p className="font-bold text-lg italic">"Shift focus to Physics."</p>
                  <ul className="space-y-2">
                     <li className="flex items-center gap-3 text-xs opacity-90">
                        <div className="w-5 h-5 rounded-full bg-accent/50 flex items-center justify-center text-[10px]">1</div>
                        Complete 2 deep work sessions in Physics.
                     </li>
                     <li className="flex items-center gap-3 text-xs opacity-90">
                        <div className="w-5 h-5 rounded-full bg-accent/50 flex items-center justify-center text-[10px]">2</div>
                        Reach Chapter 4 milestone in curriculum.
                     </li>
                  </ul>
                  <Button variant="secondary" className="w-full rounded-xl font-black uppercase tracking-widest text-[10px]" disabled>Unlock at Level 10</Button>
               </CardContent>
            </Card>

            <Card className="border-none bg-card border border-white/5 text-white shadow-xl opacity-50">
               <CardHeader>
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <Heart size={16} /> Milestone 3
                  </CardTitle>
               </CardHeader>
               <CardContent className="flex flex-col items-center justify-center h-40">
                  <AlertCircle size={32} className="mb-4 text-muted-foreground" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Locked: Complete previous milestones</p>
               </CardContent>
            </Card>
         </div>
      </div>

      {/* Holistic Life Score */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
           { label: 'Academic Health', val: academicScore, icon: GraduationCap, color: 'text-blue-500' },
           { label: 'Financial Health', val: financialScore, icon: Wallet, color: 'text-emerald-500' },
           { label: 'Routine Health', val: routineScore, icon: Target, color: 'text-amber-500' },
         ].map((score, i) => (
           <Card key={i} className="border-none bg-card/40 backdrop-blur-md text-center py-8">
              <div className={cn("mx-auto w-16 h-16 rounded-3xl flex items-center justify-center mb-4 bg-muted/50 transition-all hover:scale-110", score.color)}>
                 <score.icon size={32} />
              </div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-1">{score.label}</h4>
              <p className="text-4xl font-black tracking-tighter">{score.val}%</p>
              <div className="max-w-[120px] mx-auto mt-4 h-1.5 bg-muted rounded-full overflow-hidden">
                 <div className={cn("h-full rounded-full transition-all duration-1000", score.color.replace('text', 'bg'))} style={{ width: `${score.val}%` }} />
              </div>
           </Card>
         ))}
      </div>
    </div>
  );
}
