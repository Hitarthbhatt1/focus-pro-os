import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  LayoutGrid, 
  List, 
  Trash2, 
  MapPin, 
  Edit2,
  X,
  Filter,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Calculator,
  Brain,
  Target,
  BookOpen,
  BellOff,
  Bell
} from 'lucide-react';
import { CalendarEvent, TimetableEntry, ScheduleItem, GradeItem } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from './ui/tooltip';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { cn } from '../lib/utils';

interface PlannerProps {
  events: CalendarEvent[];
  timetableEntries: TimetableEntry[];
  scheduleItems: ScheduleItem[];
  gradeItems: GradeItem[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
  onAddTimetableEntry: (entry: Omit<TimetableEntry, 'id'>) => void;
  onUpdateTimetableEntry: (entry: TimetableEntry) => void;
  onDeleteTimetableEntry: (id: string) => void;
  onAddScheduleItem: (item: Omit<ScheduleItem, 'id'>) => void;
  onDeleteScheduleItem: (id: string) => void;
  onUpdateScheduleItem: (item: ScheduleItem) => void;
  onAddGradeItem: () => void;
  onUpdateGradeItem: (id: string, field: keyof GradeItem, value: string | number) => void;
  onDeleteGradeItem: (id: string) => void;
  calculateGPA: () => string;
  theme?: 'light' | 'dark';
  accentColor?: string;
  defaultView?: 'timetable' | 'calendar' | 'agenda' | 'schedule' | 'grades' | 'stats' | 'history';
  classCheckIns: any[];
  studySessions?: any[];
  subjects?: any[];
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7 AM to 9 PM

const Planner: React.FC<PlannerProps> = ({ 
  events, 
  timetableEntries, 
  scheduleItems,
  gradeItems,
  onAddEvent, 
  onDeleteEvent, 
  onAddTimetableEntry, 
  onUpdateTimetableEntry,
  onDeleteTimetableEntry,
  onAddScheduleItem,
  onDeleteScheduleItem,
  onUpdateScheduleItem,
  onAddGradeItem,
  onUpdateGradeItem,
  onDeleteGradeItem,
  calculateGPA,
  defaultView,
  theme,
  accentColor,
  classCheckIns,
  studySessions = [],
  subjects = []
}) => {
  const [view, setView] = useState<'timetable' | 'calendar' | 'agenda' | 'schedule' | 'grades' | 'stats' | 'history'>(defaultView || 'timetable');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [scheduleFilter, setScheduleFilter] = useState('Overview');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'event' | 'class' | 'schedule'>('class');
  const [editingScheduleItem, setEditingScheduleItem] = useState<ScheduleItem | null>(null);
  
  // F3: Smart Time Allocation & Confidence
  // Locally tracking confidence (1-5) per subject for insights view
  const [subjectConfidence, setSubjectConfidence] = useLocalStorage<Record<string, number>>('subject_confidence', {});

  // Form States
  const [newEvent, setNewEvent] = useState({ title: '', date: new Date().toISOString().split('T')[0], type: 'custom' as const });
  const [newClass, setNewClass] = useState<Omit<TimetableEntry, 'id'>>({
    subject: '',
    day: 'Monday',
    startTime: '09:00',
    endTime: '10:00',
    room: '',
    color: '#22c55e'
  });
  const [newScheduleItem, setNewScheduleItem] = useState<Omit<ScheduleItem, 'id'>>({
    block: '09:00-10:00',
    activity: '',
    category: 'Study Time',
    location: 'Campus',
    energyLevel: 'Medium',
    notes: ''
  });

  const now = new Date();
  const currentDayIndex = now.getDay() === 0 ? 6 : now.getDay() - 1;
  const currentDay = DAYS[currentDayIndex];
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  const weekDates = DAYS.map((dayName, index) => {
     const date = new Date(now);
     date.setDate(date.getDate() - currentDayIndex + index);
     return { dayName: dayName.substring(0, 3).toUpperCase(), date: date.getDate(), isToday: index === currentDayIndex, fullDayName: dayName };
  });

  const isCurrentClass = (entry: TimetableEntry) => {
    return entry.day === currentDay && currentTime >= entry.startTime && currentTime <= entry.endTime;
  };

  const getEntryPosition = (startTime: string, endTime: string) => {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const startOffset = (startH - 7) * 60 + startM;
    const duration = (endH * 60 + endM) - (startH * 60 + startM);
    return {
      top: `${(startOffset / 60) * 5}rem`,
      height: `${(duration / 60) * 5}rem`
    };
  };

  const getCurrentTimeIndicatorPosition = () => {
    const [h, m] = currentTime.split(':').map(Number);
    if (h < 7 || h >= 22) return null;
    const offset = (h - 7) * 60 + m;
    return `${(offset / 60) * 5}rem`;
  };

  const timeIndicatorPos = getCurrentTimeIndicatorPosition();

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalType === 'class') {
      onAddTimetableEntry(newClass);
      setNewClass({ subject: '', day: 'Monday', startTime: '09:00', endTime: '10:00', room: '', color: '#22c55e' });
    } else if (modalType === 'schedule') {
      if (editingScheduleItem) {
        onUpdateScheduleItem({ ...newScheduleItem, id: editingScheduleItem.id });
      } else {
        onAddScheduleItem(newScheduleItem);
      }
      setNewScheduleItem({ block: '09:00-10:00', activity: '', category: 'Study Time', location: 'Campus', energyLevel: 'Medium', notes: '' });
      setEditingScheduleItem(null);
    } else {
      onAddEvent(newEvent);
      setNewEvent({ title: '', date: new Date().toISOString().split('T')[0], type: 'custom' });
    }
    setIsModalOpen(false);
  };

  const filteredScheduleItems = scheduleFilter === 'Overview' 
    ? scheduleItems 
    : scheduleItems.filter(item => item.category === scheduleFilter);

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const isToday = (dateStr: string) => {
    const today = new Date();
    const d = new Date(dateStr);
    return today.getFullYear() === d.getFullYear() && 
           today.getMonth() === d.getMonth() && 
           today.getDate() === d.getDate();
  };

  const isUpcoming = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);
    return d >= today;
  };

  return (
    <TooltipProvider>
      <div className="p-4 md:p-6 relative z-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-2">
              Academic Planner <Sparkles className="text-primary" size={24} />
            </h1>
            <p className="text-muted-foreground text-sm font-medium mt-1">Your unified schedule and weekly timetable</p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {!defaultView && (
              <Tabs value={view} onValueChange={(v) => setView(v as any)} className="w-full xl:w-auto">
                <TabsList className="flex flex-wrap w-full xl:w-auto h-auto min-h-[44px] p-1 bg-muted/50 backdrop-blur-md rounded-xl gap-1">
                  <TabsTrigger value="timetable" className="flex-1 rounded-lg text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                    <LayoutGrid size={14} className="mr-2 hidden sm:block" /> Timetable
                  </TabsTrigger>
                  <TabsTrigger value="calendar" className="flex-1 rounded-lg text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                    <CalendarIcon size={14} className="mr-2 hidden sm:block" /> Calendar
                  </TabsTrigger>
                  <TabsTrigger value="schedule" className="flex-1 rounded-lg text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                    <Clock size={14} className="mr-2 hidden sm:block" /> Schedule
                  </TabsTrigger>
                  <TabsTrigger value="agenda" className="flex-1 rounded-lg text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                    <List size={14} className="mr-2 hidden sm:block" /> Agenda
                  </TabsTrigger>
                  <TabsTrigger value="grades" className="flex-1 rounded-lg text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                    <Calculator size={14} className="mr-2 hidden sm:block" /> Grade Calc
                  </TabsTrigger>
                  <TabsTrigger value="stats" className="flex-1 rounded-lg text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                    <Brain size={14} className="mr-2 hidden sm:block" /> Insights
                  </TabsTrigger>
                  <TabsTrigger value="history" className="flex-1 rounded-lg text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                    <BookOpen size={14} className="mr-2 hidden sm:block" /> History
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            )}

            {view !== 'grades' && (
              <Button
                onClick={() => {
                  if (view === 'calendar') setModalType('event');
                  else if (view === 'schedule') setModalType('schedule');
                  else setModalType('class');
                  setIsModalOpen(true);
                }}
                className="w-full sm:w-auto rounded-xl font-bold uppercase tracking-widest text-[10px] h-11 px-6 shadow-lg shadow-primary/20"
              >
                <Plus size={16} className="mr-2" />
                Add {view === 'calendar' ? 'Event' : view === 'schedule' ? 'Item' : 'Class'}
              </Button>
            )}

            {view === 'grades' && (
              <Button
                onClick={onAddGradeItem}
                className="w-full sm:w-auto rounded-xl font-bold uppercase tracking-widest text-[10px] h-11 px-6 shadow-lg shadow-primary/20"
              >
                <Plus size={16} className="mr-2" />
                Add Course
              </Button>
            )}
          </div>
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {view === 'timetable' && (
            <motion.div 
              key="timetable"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
            >
              <Card className="border-border/50 bg-card/50 shadow-sm rounded-[2.5rem] overflow-hidden">
                <ScrollArea className="w-full">
                  <div className="min-w-[1000px] bg-background">
                    <div className="grid grid-cols-[60px_1fr_1fr_1fr_1fr_1fr_1fr_1fr] border-b border-border/40">
                      <div className="p-4 border-r border-border/40 flex flex-col justify-end text-[10px] font-medium text-muted-foreground text-center">
                        <span className="opacity-0">GMT</span>
                      </div>
                      {weekDates.map(wd => (
                        <div key={wd.dayName} className="py-3 border-r border-border/40 last:border-r-0 flex flex-col items-center gap-1">
                          <span className={cn(
                            "text-[10px] font-semibold uppercase tracking-wider",
                            wd.isToday ? "text-blue-500" : "text-muted-foreground"
                          )}>
                            {wd.dayName}
                          </span>
                          <div className={cn(
                            "w-10 h-10 flex items-center justify-center rounded-full text-xl transition-colors",
                            wd.isToday ? "bg-blue-500 text-white" : "text-foreground hover:bg-muted/50 cursor-pointer"
                          )}>
                            {wd.date}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="relative grid grid-cols-[60px_1fr_1fr_1fr_1fr_1fr_1fr_1fr]" style={{ height: `${HOURS.length * 5}rem` }}>
                      <div className="col-span-1 border-r border-border/40 bg-background">
                        {HOURS.map(hour => (
                          <div key={hour} className="h-20 pr-2 flex items-start justify-end -mt-[9px]">
                            <span className="text-[10px] text-muted-foreground font-medium">
                              {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
                            </span>
                          </div>
                        ))}
                      </div>
                      {weekDates.map(wd => (
                        <div key={wd.fullDayName} className="relative col-span-1 border-r border-border/40 last:border-r-0">
                          {HOURS.map(hour => (
                            <div key={hour} className="h-20 border-b border-border/30 relative">
                               <div className="absolute top-1/2 left-0 right-0 border-b border-border/10"></div>
                            </div>
                          ))}
                          
                          {/* Current Time Indicator */}
                          {wd.isToday && timeIndicatorPos && (
                            <div 
                              className="absolute left-0 right-0 z-30 flex items-center pointer-events-none"
                              style={{ top: timeIndicatorPos }}
                            >
                              <div className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-[5px]" />
                              <div className="flex-1 h-[2px] bg-red-500" />
                            </div>
                          )}

                          {timetableEntries.filter(e => e.day === wd.fullDayName).map(entry => {
                            const pos = getEntryPosition(entry.startTime, entry.endTime);
                            const active = isCurrentClass(entry);
                            return (
                              <motion.div
                                key={entry.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                whileHover={{ zIndex: 40 }}
                                className={cn(
                                  "absolute left-[1px] right-[1px] rounded-md p-1.5 text-white shadow-sm overflow-hidden group transition-all border border-background/20 cursor-pointer hover:brightness-110",
                                  active ? 'ring-2 ring-foreground z-20' : 'z-10'
                                )}
                                style={{ ...pos, backgroundColor: entry.color }}
                              >
                                <div className="relative z-10 h-full flex flex-col">
                                  <div className="flex justify-between items-start">
                                    <div className="flex flex-col overflow-hidden">
                                       <p className="font-semibold text-xs tracking-tight leading-tight truncate flex items-center gap-1">
                                          {entry.subject}
                                          {entry.isPaused && <BellOff size={10} className="opacity-70" />}
                                       </p>
                                       <p className="text-[10px] opacity-90">{entry.startTime} - {entry.endTime}</p>
                                       {entry.teacher && <p className="text-[9px] opacity-80 truncate">{entry.teacher}</p>}
                                       {entry.recurrence && entry.recurrence !== 'Weekly' && <p className="text-[9px] opacity-80 truncate">({entry.recurrence})</p>}
                                    </div>
                                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-1 top-1">
                                      <Button 
                                        variant="ghost" 
                                        size="icon"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onDeleteTimetableEntry(entry.id);
                                        }} 
                                        className="h-5 w-5 hover:bg-black/20 text-white shrink-0"
                                        title="Delete Class"
                                      >
                                        <Trash2 size={10} />
                                      </Button>
                                      <Button 
                                        variant="ghost" 
                                        size="icon"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onUpdateTimetableEntry({...entry, isPaused: !entry.isPaused});
                                        }} 
                                        className="h-5 w-5 hover:bg-black/20 text-white shrink-0"
                                        title={entry.isPaused ? "Resume Check-ins" : "Pause Check-ins"}
                                      >
                                        {entry.isPaused ? <Bell size={10} /> : <BellOff size={10} />}
                                      </Button>
                                    </div>
                                  </div>
                                  {entry.room && (
                                    <p className="text-[10px] font-medium opacity-90 truncate mt-auto">{entry.room}</p>
                                  )}
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollArea>
              </Card>
            </motion.div>
          )}

        {view === 'calendar' && (
          <motion.div 
            key="calendar"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
            className="space-y-6"
          >
            <Card className="border-border/50 bg-card/50 shadow-sm rounded-[2.5rem] overflow-hidden">
              <CardHeader className="p-8 border-b border-border flex flex-row items-center justify-between space-y-0">
                <div className="flex items-center gap-6">
                  <CardTitle className="text-2xl font-bold tracking-tight">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                      className="h-9 w-9 rounded-xl"
                    >
                      <ChevronLeft size={20} />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                      className="h-9 w-9 rounded-xl"
                    >
                      <ChevronRight size={20} />
                    </Button>
                  </div>
                </div>
                <Button 
                  variant="link"
                  onClick={() => setCurrentDate(new Date())}
                  className="text-[10px] font-bold text-primary uppercase tracking-widest p-0 h-auto"
                >
                  Today
                </Button>
              </CardHeader>

              <div className="grid grid-cols-7 border-b border-border bg-muted/30">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <div key={day} className="py-4 text-center text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em]">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 auto-rows-[120px]">
                {Array.from({ length: 42 }).map((_, i) => {
                  const day = i - (new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay() || 7) + 2;
                  const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                  const dateStr = date.toISOString().split('T')[0];
                  const dayEvents = events.filter(e => e.date === dateStr);
                  const isCurrentMonth = date.getMonth() === currentDate.getMonth();
                  const isToday = date.toDateString() === new Date().toDateString();

                  return (
                    <div 
                      key={i} 
                      className={cn(
                        "border-r border-b border-border/30 p-3 group transition-all cursor-pointer",
                        "hover:bg-muted/30",
                        i % 7 === 6 && "border-r-0",
                        !isCurrentMonth && "opacity-20"
                      )}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={cn(
                          "text-[10px] font-bold w-6 h-6 flex items-center justify-center rounded-full transition-colors",
                          isToday ? "bg-primary text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                        )}>
                          {date.getDate()}
                        </span>
                      </div>
                      <ScrollArea className="h-[70px]">
                        <div className="space-y-1 pr-2">
                          {dayEvents.map(event => (
                            <div key={event.id} className="group/event flex items-center justify-between text-[8px] px-2 py-1 rounded-md bg-muted/50 border border-border/50 text-foreground font-bold truncate">
                              <span className="truncate">{event.title}</span>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteEvent(event.id);
                                }}
                                className="opacity-0 group-hover/event:opacity-100 h-4 w-4 hover:text-destructive transition-all ml-1"
                              >
                                <X size={8} />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>
        )}

        {view === 'agenda' && (
          <motion.div 
            key="agenda"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <div className="lg:col-span-2 space-y-8">
              {/* Today's Classes */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold flex items-center gap-3">
                    <Clock className="text-primary" size={24} />
                    Today's Classes
                  </h3>
                  <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest">{currentDay}</Badge>
                </div>
                <div className="space-y-4">
                  {timetableEntries.filter(e => e.day === currentDay).length > 0 ? (
                    timetableEntries
                      .filter(e => e.day === currentDay)
                      .sort((a, b) => a.startTime.localeCompare(b.startTime))
                      .map(entry => (
                        <Card key={entry.id} className="relative overflow-hidden group border-border/50 bg-card/50 shadow-sm transition-all hover:border-primary/50">
                          <div className="absolute top-0 left-0 w-1.5 h-full" style={{ backgroundColor: entry.color }} />
                          <CardContent className="p-6 flex items-center gap-6">
                            <div className="text-center min-w-[80px]">
                              <p className="text-lg font-black leading-none">{entry.startTime}</p>
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Start</p>
                            </div>
                            <div className="flex-1">
                              <h4 className="text-xl font-bold mb-1">{entry.subject}</h4>
                              <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                  <Clock size={12} /> {entry.startTime} - {entry.endTime}
                                </span>
                                {entry.room && (
                                  <span className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                    <MapPin size={12} /> {entry.room}
                                  </span>
                                )}
                              </div>
                            </div>
                            {isCurrentClass(entry) && (
                              <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 uppercase tracking-widest text-[10px]">
                                Live Now
                              </Badge>
                            )}
                          </CardContent>
                        </Card>
                      ))
                  ) : (
                    <Card className="border-dashed border-2 bg-transparent">
                      <CardContent className="p-12 text-center">
                        <CheckCircle2 size={48} className="mx-auto text-muted/30 mb-4" />
                        <p className="text-muted-foreground font-medium italic">No classes scheduled for today. Enjoy your break!</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </section>

              {/* Today's Events */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold flex items-center gap-3">
                    <CalendarIcon className="text-blue-500" size={24} />
                    Today's Events
                  </h3>
                </div>
                <div className="space-y-4">
                  {events.filter(e => isToday(e.date)).length > 0 ? (
                    events
                      .filter(e => isToday(e.date))
                      .map(event => (
                        <Card key={event.id} className="group border-border/50 bg-card/50 shadow-sm transition-all hover:border-blue-500/50">
                          <CardContent className="p-6 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "w-12 h-12 rounded-2xl flex items-center justify-center",
                                event.type === 'exam' ? 'bg-red-500/10 text-red-500' :
                                event.type === 'revision' ? 'bg-orange-500/10 text-orange-500' :
                                event.type === 'assignment' ? 'bg-indigo-500/10 text-indigo-500' :
                                'bg-blue-500/10 text-blue-500'
                              )}>
                                <AlertCircle size={24} />
                              </div>
                              <div>
                                <h4 className="text-lg font-bold">{event.title}</h4>
                                <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest mt-1">{event.type}</Badge>
                              </div>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => onDeleteEvent(event.id)} 
                              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                            >
                              <Trash2 size={18} />
                            </Button>
                          </CardContent>
                        </Card>
                      ))
                  ) : (
                    <Card className="border-dashed border-2 bg-transparent">
                      <CardContent className="p-12 text-center">
                        <CalendarIcon size={48} className="mx-auto text-muted/30 mb-4" />
                        <p className="text-muted-foreground font-medium italic">No special events today.</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </section>
            </div>

            <div className="space-y-8">
              <Card className="border-border/50 bg-card/50 shadow-sm p-8">
                <CardTitle className="text-lg font-bold mb-6">Planner Stats</CardTitle>
                <div className="space-y-4">
                  <div className="p-6 rounded-3xl bg-muted/30 border border-border/50">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Weekly Classes</p>
                    <p className="text-3xl font-black">{timetableEntries.length}</p>
                  </div>
                  <div className="p-6 rounded-3xl bg-primary/10 border border-primary/20">
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Upcoming Events</p>
                    <p className="text-3xl font-black">{events.filter(e => isUpcoming(e.date)).length}</p>
                  </div>
                  <div className="p-6 rounded-3xl bg-blue-500/10 border border-blue-500/20">
                    <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Today's Load</p>
                    <p className="text-3xl font-black">
                      {timetableEntries.filter(e => e.day === currentDay).length + events.filter(e => isToday(e.date)).length}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}

        {view === 'schedule' && (
          <motion.div 
            key="schedule"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
          >
            <Card className="border-border/50 bg-card/50 shadow-sm rounded-[2.5rem] overflow-hidden">
              <div className="p-8 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl font-bold tracking-tight">Daily Schedule</CardTitle>
                  <CardDescription className="text-muted-foreground text-xs font-medium mt-1">Plan out your day hour by hour so you always know what to do and when.</CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {['Overview', 'School', 'Study Time', 'Break'].map(cat => (
                    <Button 
                      key={cat}
                      variant={scheduleFilter === cat ? "default" : "outline"}
                      onClick={() => setScheduleFilter(cat)}
                      className="h-9 rounded-xl text-[10px] font-bold uppercase tracking-widest whitespace-nowrap"
                    >
                      {cat}
                    </Button>
                  ))}
                </div>
              </div>

              <ScrollArea className="w-full">
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Block</th>
                      <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Activity</th>
                      <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Category</th>
                      <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Location</th>
                      <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Energy Level</th>
                      <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Notes</th>
                      <th className="p-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredScheduleItems.map(item => (
                      <tr key={item.id} className="border-b border-border/30 hover:bg-muted/20 transition-all group">
                        <td className="p-4">
                          <span className="text-xs font-mono font-bold text-muted-foreground">{item.block}</span>
                        </td>
                        <td className="p-4">
                          <span className="text-sm font-bold">{item.activity}</span>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest">{item.category}</Badge>
                        </td>
                        <td className="p-4">
                          <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <MapPin size={12} /> {item.location || 'N/A'}
                          </span>
                        </td>
                        <td className="p-4">
                          <Badge className={cn(
                            "text-[10px] font-bold uppercase tracking-widest",
                            item.energyLevel === 'High' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                            item.energyLevel === 'Medium' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' :
                            'bg-blue-500/10 text-blue-500 border-blue-500/20'
                          )}>
                            {item.energyLevel}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <span className="text-xs text-muted-foreground italic line-clamp-1 max-w-[150px]">{item.notes || '-'}</span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                setEditingScheduleItem(item);
                                setNewScheduleItem(item);
                                setModalType('schedule');
                                setIsModalOpen(true);
                              }}
                              className="h-8 w-8 text-muted-foreground hover:text-primary"
                            >
                              <Edit2 size={14} />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => onDeleteScheduleItem(item.id)}
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollArea>
            </Card>
          </motion.div>
        )}
        {view === 'grades' && (
          <motion.div 
            key="grades"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <div className="lg:col-span-2 space-y-6">
              <ScrollArea className="h-[calc(100dvh-400px)] min-h-[400px] lg:h-[700px] pr-4">
                <div className="space-y-4">
                  <AnimatePresence>
                    {gradeItems.map(item => (
                      <motion.div 
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="bg-card/50 shadow-sm border border-border/50 rounded-2xl p-6 flex flex-col md:flex-row gap-4 items-center group transition-all hover:border-primary/30"
                      >
                        <div className="flex-1 w-full">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Course Name</label>
                          <Input 
                            value={item.name}
                            onChange={(e) => onUpdateGradeItem(item.id, 'name', e.target.value)}
                            placeholder="e.g. Mathematics"
                            className="rounded-xl h-10"
                          />
                        </div>
                        <div className="w-full md:w-32">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Grade (%)</label>
                          <Input 
                            type="number" 
                            value={item.grade}
                            onChange={(e) => onUpdateGradeItem(item.id, 'grade', Number(e.target.value))}
                            placeholder="0"
                            className="rounded-xl h-10"
                          />
                        </div>
                        <div className="w-full md:w-32">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 block">Credits</label>
                          <Input 
                            type="number" 
                            value={item.credits}
                            onChange={(e) => onUpdateGradeItem(item.id, 'credits', Number(e.target.value))}
                            placeholder="0"
                            className="rounded-xl h-10"
                          />
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => onDeleteGradeItem(item.id)}
                          className="mt-5 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 size={18} />
                        </Button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {gradeItems.length === 0 && (
                    <div className="text-center py-20 bg-muted/10 border-2 border-dashed border-border/40 rounded-[2rem]">
                      <Calculator size={48} className="mx-auto text-muted/30 mb-4" />
                      <p className="text-muted-foreground font-bold italic">Add your courses to track your performance!</p>
                      <Button onClick={onAddGradeItem} variant="outline" className="mt-4 rounded-xl font-bold uppercase tracking-widest text-[10px]">
                        Add First Course
                      </Button>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>

            <div className="space-y-6">
              <Card className="bg-primary/10 border-primary/20 rounded-[2rem] overflow-hidden shadow-2xl relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl rounded-full -mr-16 -mt-16" />
                <CardContent className="p-8 text-center relative z-10">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary/60 mb-2">Estimated GPA</p>
                  <div className="text-7xl font-black tracking-tighter text-primary mb-2 tabular-nums">{calculateGPA()}</div>
                  <Badge variant="outline" className="bg-primary/10 border-primary/30 text-primary uppercase font-bold tracking-widest text-[10px]">
                    {gradeItems.length} courses tracked
                  </Badge>
                </CardContent>
              </Card>

              <Card className="bg-card/50 shadow-sm border-border/50 rounded-[2rem] p-8">
                <h4 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-6">Academic Summary</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/50">
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Total Credits</p>
                      <p className="text-xl font-black">{gradeItems.reduce((acc, curr) => acc + curr.credits, 0)}</p>
                    </div>
                    <Badge variant="outline" className="bg-secondary/50 uppercase font-black tracking-widest text-[8px]">Units</Badge>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-border/50">
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Distinctions</p>
                      <p className="text-xl font-black text-green-500">{gradeItems.filter(g => g.grade >= 90).length}</p>
                    </div>
                    <Sparkles size={16} className="text-green-500" />
                  </div>
                </div>
              </Card>
            </div>
          </motion.div>
        )}

        {view === 'stats' && (
          <motion.div 
            key="stats"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ type: "spring", stiffness: 450, damping: 25 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="p-6 bg-card/50 shadow-sm border-border/50 rounded-3xl">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Study Intensity</p>
                <p className="text-3xl font-black">High</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-green-500 font-bold">
                  <Sparkles size={14} /> +12% from last week
                </div>
              </Card>
              <Card className="p-6 bg-card/50 shadow-sm border-border/50 rounded-3xl">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Focus Score</p>
                <p className="text-3xl font-black">88/100</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-blue-500 font-bold">
                  <Clock size={14} /> Peak: 10 AM - 1 PM
                </div>
              </Card>
              <Card className="p-6 bg-card/50 shadow-sm border-border/50 rounded-3xl">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Tasks Completed</p>
                <p className="text-3xl font-black">24</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-purple-500 font-bold">
                  <CheckCircle2 size={14} /> 92% completion rate
                </div>
              </Card>
              <Card className="p-6 bg-card/50 shadow-sm border-border/50 rounded-3xl">
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1">Current GPA</p>
                <p className="text-3xl font-black">{calculateGPA()}</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-primary font-bold">
                  <Target size={14} /> Goal: 4.0
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2 p-8 bg-card/50 shadow-sm border-border/50 rounded-[2.5rem]">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                  <Sparkles className="text-primary" size={24} /> Academic AI Insights
                </h3>
                <div className="space-y-4">
                  {(() => {
                    const uniqueSubjects = Array.from(new Set(timetableEntries.map(e => e.subject)));
                    if (uniqueSubjects.length === 0) {
                      return (
                         <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 text-center">
                           <p className="text-sm font-bold opacity-50">Add subjects to your timetable to see insights.</p>
                         </div>
                      );
                    }
                    
                    const now = new Date();
                    const upcomingExams = events.filter(e => e.type === 'exam' && new Date(e.date) >= new Date(now.setHours(0,0,0,0)));
                    
                    const lowConfidenceSubjects = uniqueSubjects.filter(s => (subjectConfidence[s] || 3) <= 2);
                    
                    let prioritySubject = '';
                    let adviceText = '';
                    
                    if (upcomingExams.length > 0) {
                      // Prioritize exams
                      const nextExam = upcomingExams.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
                      const daysToExam = Math.ceil((new Date(nextExam.date).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                      prioritySubject = uniqueSubjects.find(s => nextExam.title.toLowerCase().includes(s.toLowerCase())) || nextExam.title;
                      
                      adviceText = `You have an exam for ${prioritySubject} in ${daysToExam} days. Based on this, we recommend allocating 50% of your self-study time this week to ${prioritySubject}.`;
                    } else if (lowConfidenceSubjects.length > 0) {
                      prioritySubject = lowConfidenceSubjects[0];
                      adviceText = `Your confidence in ${prioritySubject} is low (${subjectConfidence[prioritySubject] || 3}/5). Consider dedicating an extra 2 focus sessions to this subject this week.`;
                    } else {
                      adviceText = "You are maintaining a balanced confidence level across subjects. Keep following your standard timetable!";
                    }

                    return (
                      <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20">
                        <h4 className="font-bold text-sm mb-2">Smart Time Allocation</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">{adviceText}</p>
                      </div>
                    )
                  })()}

                  <div className="p-6 rounded-2xl bg-green-500/5 border border-green-500/20">
                    <h4 className="font-bold text-sm mb-2">Performance Projection</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Maintaining your current 4.0 GPA tracker! If you continue this trend, you're on track for the Dean's List. Keep up your consistent study blocks in the morning.
                    </p>
                  </div>
                  {(() => {
                    const uniqueSubjects = Array.from(new Set(timetableEntries.map(e => e.subject)));
                    if (uniqueSubjects.length === 0) return null;
                    
                    // Simple logic to distribute 100% time based on confidence and exams
                    const now = new Date();
                    const upcomingExams = events.filter(e => e.type === 'exam' && new Date(e.date) >= new Date(now.setHours(0,0,0,0)));
                    let prioritySubject = '';
                    if (upcomingExams.length > 0) {
                      const nextExam = upcomingExams.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
                      prioritySubject = uniqueSubjects.find(s => nextExam.title.toLowerCase().includes(s.toLowerCase())) || nextExam.title;
                    } else {
                       const lowConfidenceSubjects = uniqueSubjects.filter(s => (subjectConfidence[s] || 3) <= 2);
                       if (lowConfidenceSubjects.length > 0) prioritySubject = lowConfidenceSubjects[0];
                    }

                    return (
                      <div className="p-6 rounded-2xl bg-orange-500/5 border border-orange-500/20">
                        <h4 className="font-bold text-sm mb-2">Suggested Weekly Focus Split</h4>
                        <p className="text-xs text-muted-foreground mb-4">A light suggestion on how to divide your self-study hours this week based on your confidence and priorities.</p>
                        <div className="space-y-3">
                          {uniqueSubjects.map(subject => {
                            let percentage = Math.floor(100 / uniqueSubjects.length);
                            if (subject === prioritySubject) percentage += 20;
                            else if (uniqueSubjects.length > 1) percentage -= Math.floor(20 / (uniqueSubjects.length - 1));
                            
                            return (
                              <div key={subject} className="flex items-center gap-3 text-xs font-bold">
                                <div className="w-24 truncate">{subject}</div>
                                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                                  <div className="h-full bg-orange-500 rounded-full" style={{ width: `${percentage}%` }} />
                                </div>
                                <div className="w-8 text-right">{percentage}%</div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })()}

                  <div className="p-6 rounded-3xl bg-card text-white shadow-2xl overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-primary/40 transition-all" />
                    <div className="relative z-10">
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-4">Focus Recommendation</p>
                      <h4 className="text-xl font-bold mb-2">Next Power Hour</h4>
                      <p className="text-xs text-muted-foreground mb-6">Based on your timetable, you have a gap between 2:00 PM and 4:00 PM. Ideal for an intensive "Deep Work" session for Physics.</p>
                      <Button className="w-full bg-foreground text-background hover:bg-muted rounded-xl font-bold uppercase tracking-widest text-[10px] h-11">
                        Schedule Session
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="space-y-6">
                <Card className="p-8 bg-card/50 shadow-sm border-border/50 rounded-[2.5rem]">
                  <h3 className="text-xl font-bold mb-6">Focus Hours This Week</h3>
                  <div className="space-y-4">
                    {subjects.map(subject => {
                      const now = new Date();
                      const startOfWeek = new Date(now);
                      startOfWeek.setDate(now.getDate() - 7);
                      
                      const allSessions = studySessions.filter(s => s.subjectId === subject.id);
                      const latestSession = allSessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
                      const daysSinceLastStudied = latestSession ? Math.floor((now.getTime() - new Date(latestSession.date).getTime()) / (1000 * 3600 * 24)) : Infinity;
                      
                      const sessionsThisWeek = allSessions.filter(s => new Date(s.date) >= startOfWeek);
                      const totalMins = sessionsThisWeek.reduce((acc, curr) => acc + curr.duration, 0);
                      const hours = totalMins / 60;
                      
                      const needsAttention = daysSinceLastStudied >= 3;
                      
                      return (
                        <div key={subject.id} className={cn("flex flex-col gap-1 transition-opacity", needsAttention && "opacity-75")}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={cn("w-2 h-2 rounded-full", needsAttention && "animate-pulse")} style={{ backgroundColor: subject.color }} />
                              <span className="text-sm font-bold flex items-center gap-2">
                                {subject.name}
                                {needsAttention && <span className="text-[9px] font-black uppercase text-rose-500 bg-rose-500/10 px-1.5 py-0.5 rounded-full">Neglected</span>}
                              </span>
                            </div>
                            <Badge variant="outline" className="text-[10px] font-bold tabular-nums">
                              {hours.toFixed(1)}h
                            </Badge>
                          </div>
                          <p className="text-[10px] font-medium text-muted-foreground ml-5">
                            {daysSinceLastStudied === Infinity ? 'Never studied' : daysSinceLastStudied === 0 ? 'Studied today' : `Last studied ${daysSinceLastStudied} days ago`}
                          </p>
                        </div>
                      );
                    })}
                    {subjects.length === 0 && (
                      <p className="text-xs text-center text-muted-foreground italic py-10">No subjects added yet.</p>
                    )}
                  </div>
                </Card>

                <Card className="p-8 bg-card/50 shadow-sm border-border/50 rounded-[2.5rem]">
                  <h3 className="text-xl font-bold mb-2">Subject Confidence</h3>
                  <p className="text-xs text-muted-foreground mb-6">Rate your current confidence level (1-5) per subject. We use this to suggest study priorities.</p>
                  <div className="space-y-6">
                    {Array.from(new Set(timetableEntries.map(e => e.subject))).map(subject => {
                      const confidence = subjectConfidence[subject] || 3;
                      const subjects = timetableEntries.filter(e => e.subject === subject);
                      return (
                        <div key={subject} className="space-y-2">
                          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest">
                            <span className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: subjects[0].color }} />
                              {subject}
                            </span>
                            <span className={cn(
                              "px-2 py-0.5 rounded text-[10px]",
                              confidence >= 4 ? "bg-green-500/10 text-green-500" : confidence <= 2 ? "bg-rose-500/10 text-rose-500" : "bg-orange-500/10 text-orange-500"
                            )}>
                              {confidence}/5
                            </span>
                          </div>
                          <input 
                            type="range" 
                            min="1" 
                            max="5" 
                            value={confidence} 
                            onChange={e => setSubjectConfidence(prev => ({ ...prev, [subject]: parseInt(e.target.value) }))}
                            className="w-full accent-primary"
                          />
                        </div>
                      );
                    })}
                    {timetableEntries.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-10 text-center opacity-30">
                        <Brain size={48} className="mb-4" />
                        <p className="text-[10px] font-bold uppercase tracking-widest">No subjects tracked yet</p>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            </div>
          </motion.div>
        )}
        
        {view === 'history' && (
          <motion.div 
            key="history"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center bg-card p-6 rounded-[2rem] border border-border/50">
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2"><BookOpen className="text-primary" /> Class History</h3>
                <p className="text-sm text-muted-foreground mt-1">Review topics covered and homework logged.</p>
              </div>
            </div>

            <div className="space-y-4">
              {classCheckIns.filter(c => c.status === 'Completed' || c.status === 'DidNotHappen').length === 0 ? (
                <div className="text-center py-20 opacity-50">
                  <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="text-sm font-bold uppercase tracking-widest">No class check-ins yet.</p>
                  <p className="text-xs mt-2">Attend a class to see history here.</p>
                </div>
              ) : (
                classCheckIns.filter(c => c.status === 'Completed' || c.status === 'DidNotHappen')
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((checkIn) => {
                   const entry = timetableEntries.find(t => t.id === checkIn.timetableEntryId);
                   return (
                      <Card key={checkIn.id} className="p-5 rounded-2xl flex flex-col md:flex-row gap-4 border-border/50">
                        <div className="flex-shrink-0 w-32">
                          <div className="text-sm font-bold truncate" style={{ color: entry?.color || '#888' }}>{checkIn.subject}</div>
                          <div className="text-xs text-muted-foreground mt-1">{new Date(checkIn.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                          {checkIn.status === 'DidNotHappen' && (
                            <Badge variant="destructive" className="mt-2 text-[10px]">Did Not Happen</Badge>
                          )}
                        </div>
                        <div className="flex-1 space-y-2">
                          {checkIn.status === 'Completed' && (
                            <>
                              <div>
                                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest block mb-1">Topics Covered</span>
                                <p className="text-sm">{checkIn.coveredTopic || <span className="opacity-50 italic">No notes provided.</span>}</p>
                              </div>
                              {checkIn.homeworkAssigned && (
                                <div className="mt-3 bg-primary/10 p-3 rounded-xl border border-primary/20">
                                  <span className="text-[10px] uppercase font-bold text-primary tracking-widest block mb-1">Homework Assigned</span>
                                  <p className="text-sm font-medium">{checkIn.homeworkDetails}</p>
                                  {checkIn.estimatedMinutes && (
                                    <p className="text-xs text-primary/80 mt-1">Est. time: {checkIn.estimatedMinutes} mins</p>
                                  )}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </Card>
                   );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unified Add Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md rounded-[2rem] p-8">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold tracking-tight">
              {editingScheduleItem ? 'Edit Schedule Item' : `Add ${modalType === 'class' ? 'Class' : modalType === 'event' ? 'Event' : 'Schedule Item'}`}
            </DialogTitle>
            <DialogDescription>
              {modalType === 'class' ? 'Add a new class to your weekly timetable.' : 
               modalType === 'event' ? 'Add a new event to your academic calendar.' : 
               'Add a new item to your daily schedule.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddSubmit} className="space-y-6 mt-4">
            {modalType === 'class' ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject Name</Label>
                  <Input
                    id="subject"
                    required
                    value={newClass.subject}
                    onChange={e => setNewClass({ ...newClass, subject: e.target.value })}
                    placeholder="e.g. Mathematics"
                    className="rounded-2xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="teacher">Teacher (Optional)</Label>
                  <Input
                    id="teacher"
                    value={newClass.teacher || ''}
                    onChange={e => setNewClass({ ...newClass, teacher: e.target.value })}
                    placeholder="e.g. Dr. Smith"
                    className="rounded-2xl h-12"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="day">Day of Week</Label>
                    <Select 
                      value={newClass.day} 
                      onValueChange={(v) => setNewClass({ ...newClass, day: v as any })}
                    >
                      <SelectTrigger id="day" className="rounded-2xl h-12">
                        <SelectValue placeholder="Select day" />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map(day => (
                          <SelectItem key={day} value={day}>{day}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="recurrence">Recurrence</Label>
                    <Select 
                      value={newClass.recurrence || 'Weekly'} 
                      onValueChange={(v) => setNewClass({ ...newClass, recurrence: v as any })}
                    >
                      <SelectTrigger id="recurrence" className="rounded-2xl h-12">
                        <SelectValue placeholder="Select recurrence" />
                      </SelectTrigger>
                      <SelectContent>
                        {['Weekly', 'Week A', 'Week B', 'Odd Days', 'Even Days'].map(r => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      type="time"
                      required
                      value={newClass.startTime}
                      onChange={e => setNewClass({ ...newClass, startTime: e.target.value })}
                      className="rounded-2xl h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endTime">End Time</Label>
                    <Input
                      id="endTime"
                      type="time"
                      required
                      value={newClass.endTime}
                      onChange={e => setNewClass({ ...newClass, endTime: e.target.value })}
                      className="rounded-2xl h-12"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="color">Color Theme</Label>
                  <div className="flex gap-3">
                    {['#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b'].map(color => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setNewClass({ ...newClass, color })}
                        className={cn(
                          "w-10 h-10 rounded-full border-2 transition-all",
                          newClass.color === color ? "border-primary scale-110" : "border-transparent"
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : modalType === 'schedule' ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="block">Time Block</Label>
                    <Input
                      id="block"
                      required
                      value={newScheduleItem.block}
                      onChange={e => setNewScheduleItem({ ...newScheduleItem, block: e.target.value })}
                      placeholder="e.g. 07:00-08:00"
                      className="rounded-2xl h-12"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select 
                      value={newScheduleItem.category} 
                      onValueChange={(v) => setNewScheduleItem({ ...newScheduleItem, category: v as any })}
                    >
                      <SelectTrigger id="category" className="rounded-2xl h-12">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {['Break', 'School', 'Study Time', 'Other'].map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="activity">Activity</Label>
                  <Input
                    id="activity"
                    required
                    value={newScheduleItem.activity}
                    onChange={e => setNewScheduleItem({ ...newScheduleItem, activity: e.target.value })}
                    placeholder="e.g. Morning routine ☕"
                    className="rounded-2xl h-12"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Select 
                      value={newScheduleItem.location} 
                      onValueChange={(v) => setNewScheduleItem({ ...newScheduleItem, location: v as any })}
                    >
                      <SelectTrigger id="location" className="rounded-2xl h-12">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {['Home', 'Campus', 'Park', 'Library', 'Gym', 'Other'].map(loc => (
                          <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="energyLevel">Energy Level</Label>
                    <Select 
                      value={newScheduleItem.energyLevel} 
                      onValueChange={(v) => setNewScheduleItem({ ...newScheduleItem, energyLevel: v as any })}
                    >
                      <SelectTrigger id="energyLevel" className="rounded-2xl h-12">
                        <SelectValue placeholder="Select energy" />
                      </SelectTrigger>
                      <SelectContent>
                        {['Low', 'Medium', 'High'].map(lvl => (
                          <SelectItem key={lvl} value={lvl}>{lvl}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Input
                    id="notes"
                    value={newScheduleItem.notes}
                    onChange={e => setNewScheduleItem({ ...newScheduleItem, notes: e.target.value })}
                    placeholder="e.g. Shower, breakfast etc."
                    className="rounded-2xl h-12"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="eventTitle">Event Title</Label>
                  <Input
                    id="eventTitle"
                    required
                    value={newEvent.title}
                    onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                    placeholder="e.g. Exam or Study Session"
                    className="rounded-2xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventDate">Date</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    required
                    value={newEvent.date}
                    onChange={e => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="rounded-2xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventType">Type</Label>
                  <Select 
                    value={newEvent.type} 
                    onValueChange={(v) => setNewEvent({ ...newEvent, type: v as any })}
                  >
                    <SelectTrigger id="eventType" className="rounded-2xl h-12">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="custom">Custom Event</SelectItem>
                      <SelectItem value="exam">Exam</SelectItem>
                      <SelectItem value="assignment">Assignment</SelectItem>
                      <SelectItem value="task">Task</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <DialogFooter className="pt-4">
              <Button 
                type="submit"
                className="w-full rounded-2xl h-14 font-bold shadow-lg shadow-primary/20 text-lg"
              >
                {editingScheduleItem ? 'Update' : 'Save'} {modalType === 'class' ? 'Class' : modalType === 'schedule' ? 'Item' : 'Event'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  </TooltipProvider>
  );
};

export default React.memo(Planner);
