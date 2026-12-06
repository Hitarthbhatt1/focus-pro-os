import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Circle, 
  ChevronLeft, 
  ChevronRight, 
  TrendingUp, 
  Calendar,
  MoreHorizontal,
  Plus,
  Target,
  Award,
  Edit2,
  Trash2,
  Settings,
  Sparkles
} from 'lucide-react';
import { Habit, HabitLog } from '../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from './ui/tooltip';
import { cn } from '../lib/utils';

interface HabitTrackerProps {
  habits: Habit[];
  habitLogs: HabitLog[];
  toggleHabitLog: (date: string, habitId: string) => void;
  deleteHabit: (id: string) => void;
  setEditingHabit: (habit: Habit) => void;
  setIsHabitModalOpen: (val: boolean) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const HabitTracker = ({ 
  habits, 
  habitLogs, 
  toggleHabitLog, 
  deleteHabit,
  setEditingHabit,
  setIsHabitModalOpen,
}: HabitTrackerProps) => {
  const [showManage, setShowManage] = React.useState(false);

  const last7Days = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  }, []);

  const last30Days = useMemo(() => {
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  }, []);

  const chartData = useMemo(() => {
    return last7Days.map(date => {
      const log = habitLogs.find(l => l.date === date);
      const completedCount = log ? Object.values(log.completions).filter(Boolean).length : 0;
      const percentage = habits.length > 0 ? (completedCount / habits.length) * 100 : 0;
      
      return {
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        percentage: Math.round(percentage)
      };
    });
  }, [last7Days, habitLogs, habits]);

  const getDayProgress = (date: string) => {
    const log = habitLogs.find(l => l.date === date);
    const completedCount = log ? Object.values(log.completions).filter(Boolean).length : 0;
    return habits.length > 0 ? (completedCount / habits.length) * 100 : 0;
  };

  const isHabitCompleted = (date: string, habitId: string) => {
    const log = habitLogs.find(l => l.date === date);
    return log?.completions[habitId] || false;
  };

  return (
    <TooltipProvider>
      <div className="space-y-8 pb-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-black tracking-tight flex items-center gap-2">
              Habit Tracker <Sparkles className="text-primary" size={24} />
            </h2>
            <p className="text-muted-foreground text-sm font-medium mt-1">Build discipline and see real progress every day</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowManage(!showManage)}
              className={cn(
                "rounded-xl font-bold uppercase tracking-widest text-[10px]",
                showManage && "border-primary text-primary bg-primary/5"
              )}
            >
              <Settings size={14} className="mr-2" /> {showManage ? 'Done Managing' : 'Manage Habits'}
            </Button>
            <Button 
              size="sm"
              onClick={() => {
                setEditingHabit(null as any);
                setIsHabitModalOpen(true);
              }}
              className="rounded-xl font-bold uppercase tracking-widest text-[10px]"
            >
              <Plus size={14} className="mr-2" /> New Habit
            </Button>
          </div>
        </div>

        {/* Weekly Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
          {last7Days.map((date, idx) => {
            const progress = getDayProgress(date);
            const isToday = date === new Date().toISOString().split('T')[0];
            
            return (
              <motion.div
                layout
                key={date}
                initial={{ opacity: 0, scale: 0.9, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: idx * 0.05, type: "spring", stiffness: 450, damping: 25 }}
              >
                <Card className={cn(
                  "h-full border-border/50 bg-card/50 shadow-sm transition-all",
                  isToday && "ring-2 ring-primary/50 border-primary/50"
                )}>
                  <CardContent className="p-4 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                          {new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                        </p>
                        <p className="text-sm font-bold">
                          {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      {progress === 100 && (
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 p-1">
                          <Award size={14} />
                        </Badge>
                      )}
                    </div>

                    <div className="flex-1 space-y-2 mb-6">
                      {habits.map(habit => (
                        <div 
                          key={habit.id}
                          className="flex items-center justify-between group"
                        >
                          <div 
                            onClick={() => !showManage && toggleHabitLog(date, habit.id)}
                            className={cn(
                              "flex items-center gap-2 flex-1",
                              showManage ? 'cursor-default' : 'cursor-pointer'
                            )}
                          >
                            <div className={cn(
                              "transition-colors",
                              isHabitCompleted(date, habit.id) ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                            )}>
                              {isHabitCompleted(date, habit.id) ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                            </div>
                            <span className={cn(
                              "text-[11px] font-medium transition-all",
                              isHabitCompleted(date, habit.id) ? 'text-muted-foreground line-through' : 'text-foreground group-hover:text-primary'
                            )}>
                              {habit.title}
                            </span>
                          </div>
                          
                          {showManage && isToday && (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6 text-muted-foreground hover:text-primary"
                                onClick={() => {
                                  setEditingHabit(habit);
                                  setIsHabitModalOpen(true);
                                }}
                              >
                                <Edit2 size={12} />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-6 w-6 text-muted-foreground hover:text-destructive"
                                onClick={() => deleteHabit(habit.id)}
                              >
                                <Trash2 size={12} />
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto pt-4 border-t border-border">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Progress</span>
                        <span className="text-[10px] font-bold text-primary">{Math.round(progress)}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          className="h-full bg-primary"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Habits 30-Day Heatmap */}
        <Card className="border-border/50 bg-card/50 shadow-sm mt-8">
          <CardHeader>
             <CardTitle className="text-xl font-bold flex items-center gap-2">
                <Target size={20} className="text-primary" /> 30-Day Completion Streak
             </CardTitle>
             <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Your consistency snapshot per habit</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {habits.map(habit => {
               // Calculate streak
               let streak = 0;
               for (let i = last30Days.length - 1; i >= 0; i--) {
                 if (isHabitCompleted(last30Days[i], habit.id)) streak++;
                 else break;
               }

               return (
                 <div key={habit.id} className="flex flex-col gap-2">
                   <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{habit.title} {streak > 0 && <span className="ml-2 text-[10px] bg-orange-500/10 text-orange-600 px-1.5 rounded-full py-0.5 border border-orange-500/20">{streak} 🔥</span>}</span>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Last 30 Days</span>
                   </div>
                   <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-none">
                     {last30Days.map(date => {
                        const completed = isHabitCompleted(date, habit.id);
                        return (
                          <Tooltip key={date}>
                            <TooltipTrigger>
                              <div 
                                className={cn(
                                  "w-3 h-8 sm:w-4 sm:h-10 rounded-sm transition-all flex-shrink-0",
                                  completed ? "bg-primary" : "bg-muted hover:bg-muted/80"
                                )}
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                               {new Date(date).toLocaleDateString()} - {completed ? 'Completed' : 'Missed'}
                            </TooltipContent>
                          </Tooltip>
                        );
                     })}
                   </div>
                 </div>
               );
            })}
            {habits.length === 0 && (
              <div className="text-center py-6 text-sm text-muted-foreground">
                 No habits to display yet. Add some habits!
              </div>
            )}
          </CardContent>
        </Card>

        {/* Chart Section */}
        <Card className="border-border/50 bg-card/50 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp size={20} className="text-primary" /> Performance Chart
                </CardTitle>
                <CardDescription className="text-[10px] uppercase font-bold tracking-widest">Consistency over the last 7 days</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-xl">
                  <ChevronLeft size={18} />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-xl">
                  <ChevronRight size={18} />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-muted/20" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 600 }}
                    className="text-muted-foreground"
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 600 }}
                    className="text-muted-foreground"
                    domain={[0, 100]}
                    tickFormatter={(val) => `${val}%`}
                  />
                  <RechartsTooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: 'hsl(var(--foreground))'
                    }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="percentage" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorProgress)" 
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12">
              <div className="p-6 rounded-2xl bg-muted/30 border border-transparent hover:border-border transition-all">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Average Consistency</p>
                <p className="text-2xl font-bold">
                  {Math.round(chartData.reduce((acc, curr) => acc + curr.percentage, 0) / chartData.length)}%
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-muted/30 border border-transparent hover:border-border transition-all">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Current Streak</p>
                <p className="text-2xl font-bold">12 Days</p>
              </div>
              <div className="p-6 rounded-2xl bg-muted/30 border border-transparent hover:border-border transition-all">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Best Day</p>
                <p className="text-2xl font-bold">100%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
};

export default React.memo(HabitTracker);
