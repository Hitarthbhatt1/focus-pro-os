import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  Brain,
  ChevronRight,
  Plus,
  Target,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Circle,
  MapPin,
  GraduationCap,
  Sparkles,
  TrendingUp,
  Zap,
  Mic,
  MicOff,
  Wallet,
  Crown,
  Users,
  BookOpen,
  Wand2,
  Loader2,
  Trophy,
  ArrowUpRight,
  Flame,
  StickyNote,
  X,
  Check,
  ListTodo
} from 'lucide-react';
import { FocusTimerCard } from './FocusTimerCard';
import HabitCard from './HabitCard';
import { PlanMyDayModal } from './PlanMyDayModal';
import {
  Task,
  FocusItem,
  Habit,
  HabitLog,
  BrainDump,
  CalendarEvent,
  ScheduleItem,
  Assignment,
  Subject,
  Transaction,
  StudySession,
  TaskPriority,
  FlashcardDeck,
  Note
} from '../types';
import { summarizeData, extractTasksFromText } from '../services/geminiService';
import { ProblemDetectionService } from '../services/ProblemDetectionService';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { cn } from '../lib/utils';

interface DashboardProps {
  updateTimerPreset: (work: number, breakTime: number) => void;
  setIsFocusModalOpen: (val: boolean) => void;
  setIsSummaryModalOpen: (val: boolean) => void;
  setDailySummary: (val: string) => void;
  focusItems: FocusItem[];
  toggleFocus: (id: string) => void;
  deleteFocusItem: (id: string) => void;
  filteredTasks: Task[];
  assignments: Assignment[];
  subjects: Subject[];
  handleSpeak: (text: string) => void;
  cycleTaskStatus: (id: string) => void;
  deleteTask: (id: string) => void;
  updateTask?: (task: Task) => void;
  setIsTaskModalOpen: (val: boolean) => void;
  habits: Habit[];
  habitLogs?: HabitLog[];
  updateHabit: (id: string, delta: number) => void;
  brainDumps: BrainDump[];
  addBrainDump: (content: string) => void;
  deleteBrainDump: (id: string) => void;
  addTask: (title: string, status: any, priority: TaskPriority, dueDate?: string) => void;
  searchQuery: string;
  formatTime: (time: number) => string;
  calendarEvents: CalendarEvent[];
  scheduleItems: ScheduleItem[];
  transactions: Transaction[];
  studySessions: StudySession[];
  userProfile: any;
  theme?: 'light' | 'dark';
  accentColor?: string;
  smartSuggestion: { title: string; text: string; icon: React.ReactNode };
  toggleVoiceAssistant: () => void;
  isListening: boolean;
  setActiveTab: (tab: string) => void;
  addTransaction?: (txn: Omit<Transaction, 'id' | 'date'>) => void;
  addHabit?: (title: string, goal: number, icon: string, color: string) => void;
  appSettings?: any;
  decks: FlashcardDeck[];
  startFocusSession?: (topic: string) => void;
  notes?: Note[];
  addNote?: (note: Omit<Note, 'id'>) => void;
}

const Dashboard = ({
  updateTimerPreset,
  setIsFocusModalOpen,
  setIsSummaryModalOpen,
  setDailySummary,
  filteredTasks,
  assignments,
  subjects,
  cycleTaskStatus,
  deleteTask,
  setIsTaskModalOpen,
  habits,
  habitLogs = [],
  updateHabit,
  brainDumps,
  addBrainDump,
  deleteBrainDump,
  addTask,
  calendarEvents,
  transactions,
  studySessions,
  userProfile,
  theme,
  accentColor,
  smartSuggestion,
  toggleVoiceAssistant,
  isListening,
  updateTask,
  setActiveTab,
  addTransaction,
  appSettings,
  decks,
  notes = [],
  addNote
}: DashboardProps) => {
  const [isExtracting, setIsExtracting] = useState(false);
  const [localNow, setLocalNow] = useState(new Date());
  const [brainDumpInput, setBrainDumpInput] = useState('');
  const [quickExpenseTitle, setQuickExpenseTitle] = useState('');
  const [quickExpenseAmount, setQuickExpenseAmount] = useState('');
  const [isPlanMyDayModalOpen, setIsPlanMyDayModalOpen] = useState(false);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  // Floating Quick Note Scratchpad State (auto-persisted draft)
  const [isQuickNoteOpen, setIsQuickNoteOpen] = useState(false);
  const [quickNoteTitle, setQuickNoteTitle] = useLocalStorage<string>('quick_note_title_draft', '');
  const [quickNoteDraft, setQuickNoteDraft] = useLocalStorage<string>('quick_note_body_draft', '');
  const [quickNoteTag, setQuickNoteTag] = useState<string>('QuickThought');
  const [isDictatingQuickNote, setIsDictatingQuickNote] = useState(false);
  const quickNoteRecognitionRef = useRef<any>(null);

  // Dashboard Task Queue Category Filter & Inline Subtask State
  const [dashboardCategoryFilter, setDashboardCategoryFilter] = useState<string>('All');
  const [dashboardSubtaskInputId, setDashboardSubtaskInputId] = useState<string | null>(null);
  const [dashboardSubtaskDraft, setDashboardSubtaskDraft] = useState<string>('');

  const dashboardCategories = useMemo(() => {
    const cats = filteredTasks
      .map((t) => t.category || 'Personal')
      .filter(Boolean);
    return ['All', ...Array.from(new Set(cats))];
  }, [filteredTasks]);

  const dashboardVisibleTasks = useMemo(() => {
    if (dashboardCategoryFilter === 'All') return filteredTasks;
    return filteredTasks.filter((t) => (t.category || 'Personal') === dashboardCategoryFilter);
  }, [filteredTasks, dashboardCategoryFilter]);

  const toggleQuickNoteVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.info('Voice dictation is not supported in this browser.');
      return;
    }
    if (isDictatingQuickNote && quickNoteRecognitionRef.current) {
      quickNoteRecognitionRef.current.stop();
      setIsDictatingQuickNote(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setQuickNoteDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
      setIsDictatingQuickNote(false);
    };
    recognition.onerror = () => setIsDictatingQuickNote(false);
    recognition.onend = () => setIsDictatingQuickNote(false);
    quickNoteRecognitionRef.current = recognition;
    recognition.start();
    setIsDictatingQuickNote(true);
    toast.info('Listening... dictate your quick note.');
  };

  const handleSaveQuickNote = (convertToTask = false) => {
    const content = quickNoteDraft.trim();
    if (!content) {
      toast.error('Jot down a thought first!');
      return;
    }

    const derivedTitle =
      quickNoteTitle.trim() ||
      content.split('\n')[0].replace(/[#*-]/g, '').trim().slice(0, 48) ||
      'Quick Dashboard Note';

    if (convertToTask) {
      addTask(derivedTitle, 'Not started', 'Medium');
      toast.success(`Converted thought to task: "${derivedTitle}"`);
    } else {
      if (addNote) {
        addNote({
          title: derivedTitle,
          content,
          date: new Date().toISOString(),
          tags: [quickNoteTag, 'QuickNote']
        });
      }
      addBrainDump(content);
      toast.success(`Quick Note saved: "${derivedTitle}"`, {
        action: {
          label: 'View Notes',
          onClick: () => setActiveTab('Lecture Notes')
        }
      });
    }

    setQuickNoteTitle('');
    setQuickNoteDraft('');
  };

  const [topPriorities, setTopPriorities] = useLocalStorage<{ id: string; text: string; completed: boolean }[]>(
    'top_priorities',
    [
      { id: '1', text: 'Complete Problem Set & Lecture Summary', completed: false },
      { id: '2', text: 'Run two 25-min Deep Focus Pomodoro blocks', completed: false },
      { id: '3', text: 'Review 20 due spaced-repetition flashcards', completed: false }
    ]
  );
  const [editingPriorityId, setEditingPriorityId] = useState<string | null>(null);
  const [priorityEditText, setPriorityEditText] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setLocalNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetch('/api/community/leaderboard')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.leaderboard) setLeaderboard(data.leaderboard.slice(0, 5));
      })
      .catch(() => {});
  }, [userProfile?.xp]);

  const togglePriority = (id: string) => {
    setTopPriorities((prev) => prev.map((p) => (p.id === id ? { ...p, completed: !p.completed } : p)));
  };

  const savePriority = (id: string, newText: string) => {
    setTopPriorities((prev) => prev.map((p) => (p.id === id ? { ...p, text: newText } : p)));
    setEditingPriorityId(null);
  };

  const monthlySpent = useMemo(() => {
    return transactions
      .filter((t) => t.type === 'expense' && new Date(t.date).getMonth() === localNow.getMonth())
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions, localNow]);

  const monthlyIncome = useMemo(() => {
    return transactions
      .filter((t) => t.type === 'income' && new Date(t.date).getMonth() === localNow.getMonth())
      .reduce((acc, t) => acc + t.amount, 0);
  }, [transactions, localNow]);

  const cardsDue = useMemo(() => {
    return decks.reduce((acc, deck) => {
      return acc + deck.cards.filter((c) => !c.nextReview || new Date(c.nextReview) <= localNow).length;
    }, 0);
  }, [decks, localNow]);

  const quickStats = useMemo(() => {
    const today = new Date(localNow);
    const startOfThisWeek = new Date(today);
    startOfThisWeek.setDate(today.getDate() - 7);

    const focusMinutesThisWeek = studySessions
      .filter((s) => new Date(s.date) >= startOfThisWeek && new Date(s.date) <= today)
      .reduce((acc, curr) => acc + curr.duration, 0);

    const tasksCompletedCount = filteredTasks.filter((t) => t.status === 'Completed').length;
    const pendingAssignmentsCount = assignments.filter((a) => a.status !== 'Done').length;
    const upcomingExamsCount = calendarEvents.filter(
      (e) => e.type === 'exam' && new Date(e.date) >= new Date(new Date().setHours(0, 0, 0, 0))
    ).length;

    return [
      {
        label: 'Weekly Focus',
        value: `${(focusMinutesThisWeek / 60).toFixed(1)}h`,
        sub: `${studySessions.length} sessions logged`,
        tab: 'Academic Planner'
      },
      {
        label: 'Tasks Completed',
        value: `${tasksCompletedCount}/${filteredTasks.length}`,
        sub: `${filteredTasks.length - tasksCompletedCount} open tasks`,
        tab: 'To Do List'
      },
      {
        label: 'Due Assignments',
        value: pendingAssignmentsCount.toString(),
        sub: 'Active coursework',
        tab: 'Assignment Tracker'
      },
      {
        label: 'Upcoming Exams',
        value: upcomingExamsCount.toString(),
        sub: 'Scheduled assessments',
        tab: 'Exam Tracker'
      },
      {
        label: 'Flashcards Due',
        value: cardsDue.toString(),
        sub: `${decks.length} active decks`,
        tab: 'Flashcards'
      }
    ];
  }, [localNow, studySessions, filteredTasks, assignments, calendarEvents, cardsDue, decks.length]);

  const dynamicGreeting = useMemo(() => {
    const hour = localNow.getHours();
    let timeOfDay = 'Good morning';
    if (hour >= 12 && hour < 17) timeOfDay = 'Good afternoon';
    else if (hour >= 17) timeOfDay = 'Good evening';
    const firstName = (userProfile?.name || 'Student').split(' ')[0];
    return `${timeOfDay}, ${firstName}.`;
  }, [localNow, userProfile?.name]);

  const timedItems = useMemo(() => {
    const todayStr = new Date().toDateString();
    const items: Array<{
      id: string;
      title: string;
      timeHour?: number;
      timeMinute?: number;
      type: 'class' | 'task';
      location?: string;
    }> = [];

    calendarEvents
      .filter((e) => new Date(e.date).toDateString() === todayStr)
      .forEach((e) => {
        const [h, m] = e.time ? e.time.split(':').map(Number) : [10, 0];
        items.push({
          id: e.id,
          title: e.title,
          timeHour: h,
          timeMinute: m,
          type: 'class',
          location: e.location
        });
      });

    filteredTasks
      .filter((t) => t.status !== 'Completed' && t.dueDate)
      .slice(0, 4)
      .forEach((t, idx) => {
        items.push({
          id: t.id,
          title: t.title,
          timeHour: 14 + idx * 2,
          timeMinute: 0,
          type: 'task'
        });
      });

    return items.sort((a, b) => (a.timeHour || 0) - (b.timeHour || 0));
  }, [calendarEvents, filteredTasks]);

  const handleExtractTasks = async () => {
    if (brainDumps.length === 0) {
      toast.error('Add a brain dump thought first to extract tasks.');
      return;
    }
    setIsExtracting(true);
    const text = brainDumps.map((d) => d.content).join('\n');
    try {
      const extracted = await extractTasksFromText(text);
      if (extracted && extracted.length > 0) {
        extracted.forEach((t: any) => {
          addTask(t.title, 'Not started', t.priority || 'Medium');
        });
        toast.success(`Converted ${extracted.length} thoughts into actionable tasks!`);
      }
    } catch {
      toast.error('Failed to extract tasks.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleGenerateBriefing = async () => {
    setIsSummaryModalOpen(true);
    const report = await summarizeData({
      tasks: filteredTasks,
      assignments,
      habits
    });
    setDailySummary(report);
  };

  const handleQuickExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickExpenseTitle.trim() || !quickExpenseAmount) return;
    addTransaction?.({
      title: quickExpenseTitle.trim(),
      amount: parseFloat(quickExpenseAmount),
      type: 'expense',
      category: 'Food'
    });
    setQuickExpenseTitle('');
    setQuickExpenseAmount('');
  };

  return (
    <div className="flex flex-col gap-8 pb-20 w-full relative">
      {/* Top Greeting & Primary Daily Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-1">
            <span>Level {userProfile?.level || 1} Scholar</span>
            <span>·</span>
            <span className="font-mono tabular-nums">{userProfile?.xp || 250} XP</span>
            <span>·</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              {userProfile?.plan || 'Free Trial'}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold font-display tracking-tight">
            {dynamicGreeting}
          </h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
            {smartSuggestion.icon}
            <span>
              <strong>{smartSuggestion.title}:</strong> {smartSuggestion.text}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            onClick={() => setIsPlanMyDayModalOpen(true)}
            className="h-10 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Sparkles size={15} className="mr-1.5" />
            Plan My Day
          </Button>
          <Button
            variant="outline"
            onClick={handleGenerateBriefing}
            className="h-10 px-4 rounded-xl font-bold text-xs"
          >
            <Brain size={15} className="mr-1.5 text-indigo-500" />
            Daily Briefing
          </Button>
          <Button
            variant="outline"
            onClick={() => setActiveTab('Collab Study')}
            className="h-10 px-4 rounded-xl font-bold text-xs"
          >
            <Users size={15} className="mr-1.5 text-emerald-500" />
            Join Live Study Room
          </Button>
        </div>
      </div>

      {/* 5-Column Daily Academic Metric Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {quickStats.map((stat) => (
          <button
            key={stat.label}
            onClick={() => setActiveTab(stat.tab)}
            className="text-left p-5 rounded-2xl bg-card border border-border hover:border-emerald-500/40 transition-all group"
          >
            <p className="text-xs font-semibold text-muted-foreground">{stat.label}</p>
            <p className="text-2xl md:text-3xl font-extrabold font-mono tabular-nums mt-1 group-hover:text-emerald-500 transition-colors">
              {stat.value}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
          </button>
        ))}
      </div>

      {/* Row 1: Focus Timer + Top 3 Daily Priorities + Campus Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live Pomodoro Focus Engine (4 cols) */}
        <div className="lg:col-span-4">
          <FocusTimerCard
            appSettings={appSettings || { pomodoroWork: 25, pomodoroBreak: 5 }}
            updateTimerPreset={updateTimerPreset}
            setIsFocusModalOpen={setIsFocusModalOpen}
          />
        </div>

        {/* Today's Top 3 High-Impact Priorities (4 cols) */}
        <div className="lg:col-span-4 bg-card border border-border rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                  <Flame size={18} className="text-amber-500" />
                  Today's Top 3 Priorities
                </h3>
                <p className="text-xs text-muted-foreground">Lock in your 3 non-negotiable daily wins</p>
              </div>
              <span className="text-xs font-mono font-bold text-muted-foreground tabular-nums">
                {topPriorities.filter((p) => p.completed).length}/3 Done
              </span>
            </div>

            <div className="space-y-3">
              {topPriorities.map((item, index) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-background/70 border border-border flex items-start gap-3"
                >
                  <button
                    onClick={() => togglePriority(item.id)}
                    className={cn(
                      'mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors',
                      item.completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-muted-foreground/40 hover:border-emerald-500'
                    )}
                  >
                    {item.completed && <CheckCircle2 size={13} />}
                  </button>

                  <div className="flex-1 min-w-0">
                    {editingPriorityId === item.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          savePriority(item.id, priorityEditText);
                        }}
                        className="flex gap-1.5"
                      >
                        <Input
                          value={priorityEditText}
                          onChange={(e) => setPriorityEditText(e.target.value)}
                          className="h-7 text-xs"
                          autoFocus
                        />
                        <Button type="submit" size="sm" className="h-7 px-2 text-xs">
                          Save
                        </Button>
                      </form>
                    ) : (
                      <div
                        onClick={() => {
                          setEditingPriorityId(item.id);
                          setPriorityEditText(item.text);
                        }}
                        className="cursor-pointer"
                      >
                        <p
                          className={cn(
                            'text-xs font-semibold leading-snug',
                            item.completed && 'line-through text-muted-foreground'
                          )}
                        >
                          {item.text || `Set Priority #${index + 1}...`}
                        </p>
                        <span className="text-[10px] text-muted-foreground">Click to edit</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Need a structured study block?</span>
            <button
              onClick={() => setActiveTab('Academic Tools')}
              className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Open Syllabus Analyzer →
            </button>
          </div>
        </div>

        {/* Multi-User Campus Study Leaderboard (4 cols) */}
        <div className="lg:col-span-4 bg-card border border-border rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                  <Trophy size={18} className="text-amber-500" />
                  Campus Scholar Leaderboard
                </h3>
                <p className="text-xs text-muted-foreground">Live multi-user XP & study streak rankings</p>
              </div>
              <button
                onClick={() => setActiveTab('Collab Study')}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Study Together
              </button>
            </div>

            <div className="space-y-2.5">
              {leaderboard.map((peer, idx) => (
                <div
                  key={peer.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-background/70 border border-border/70"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-mono font-bold text-muted-foreground w-4 tabular-nums">
                      0{idx + 1}
                    </span>
                    <img
                      src={peer.avatar}
                      alt={peer.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-cover border border-border shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{peer.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {peer.plan} · {peer.streak}d streak
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {peer.xp.toLocaleString()} XP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Complete tasks (+100 XP) & focus sessions</span>
            <span className="font-mono font-bold tabular-nums">{userProfile?.xp || 250} XP</span>
          </div>
        </div>
      </div>

      {/* New AI Academic Power-Tools Quick Launch Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: 'AI Exam & Quiz Simulator',
            desc: 'Generate 5-question practice exams on any subject with instant grading',
            badge: 'New · Gemini AI',
            color: 'text-amber-500 border-amber-500/30 bg-amber-500/10',
            onClick: () => setActiveTab('Academic Tools')
          },
          {
            title: 'Feynman Concept Coach',
            desc: 'Explain any topic by voice or text & get a 0–100% Mastery Score',
            badge: 'Voice + AI',
            color: 'text-rose-500 border-rose-500/30 bg-rose-500/10',
            onClick: () => setActiveTab('Academic Tools')
          },
          {
            title: 'What-If Final Grade Calc',
            desc: 'Calculate the exact final exam score required to hit your target grade',
            badge: 'Forecaster',
            color: 'text-cyan-500 border-cyan-500/30 bg-cyan-500/10',
            onClick: () => setActiveTab('Academic Tools')
          },
          {
            title: 'Live Multiplayer Study Room',
            desc: 'Join real-time WebSocket study rooms with synchronized Pomodoro timers',
            badge: 'Live Collab',
            color: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10',
            onClick: () => setActiveTab('Collab Study')
          }
        ].map((tool, idx) => (
          <div
            key={idx}
            onClick={tool.onClick}
            className="bg-card border border-border hover:border-emerald-500/50 rounded-2xl p-4 cursor-pointer transition-all hover:shadow-md flex flex-col justify-between gap-3 group"
          >
            <div className="flex items-center justify-between">
              <span className={cn('text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md border', tool.color)}>
                {tool.badge}
              </span>
              <ArrowUpRight size={15} className="text-muted-foreground group-hover:text-emerald-500 transition-colors" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold tracking-tight group-hover:text-emerald-500 transition-colors">
                {tool.title}
              </h4>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tool.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Row 2: Interactive Tasks Queue & Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Task Queue (7 cols) */}
        <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 flex flex-col h-[460px]">
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-border shrink-0">
            <div>
              <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                <Target className="text-emerald-500" size={20} />
                Actionable Task Queue
              </h3>
              <p className="text-xs text-muted-foreground">Filter by category, toggle subtasks & earn quest XP</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl font-bold text-xs h-9"
                onClick={() => setActiveTab('To Do List')}
              >
                Quest Arena
              </Button>
              <Button
                size="sm"
                className="rounded-xl font-bold text-xs h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => setIsTaskModalOpen(true)}
              >
                <Plus size={14} className="mr-1" /> Add Task
              </Button>
            </div>
          </div>

          {/* Interactive Category Filter Segmented Control */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 mb-1 shrink-0 custom-scrollbar">
            {dashboardCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setDashboardCategoryFilter(cat)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap border',
                  dashboardCategoryFilter === cat
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-background/70 text-muted-foreground border-border/60 hover:text-foreground'
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 overflow-y-auto custom-scrollbar flex-1 pr-2">
            {dashboardVisibleTasks.length > 0 ? (
              dashboardVisibleTasks.map((task) => {
                const isDone = task.status === 'Completed';
                const subtasks = task.subtasks || [];
                const completedSubCount = subtasks.filter((s) => s.completed).length;
                const taskXp =
                  (task.xpReward || (task.priority === 'High' ? 200 : task.priority === 'Medium' ? 120 : 80)) +
                  completedSubCount * 20;

                const priorityBorder =
                  task.priority === 'High'
                    ? 'border-l-4 border-l-rose-500 border-rose-500/25 hover:border-rose-500/50 bg-rose-500/[0.02]'
                    : task.priority === 'Medium'
                    ? 'border-l-4 border-l-amber-500 border-amber-500/25 hover:border-amber-500/50 bg-amber-500/[0.02]'
                    : 'border-l-4 border-l-emerald-500 border-emerald-500/25 hover:border-emerald-500/50 bg-emerald-500/[0.02]';

                const priorityBadge =
                  task.priority === 'High'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                    : task.priority === 'Medium'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';

                const priorityDot =
                  task.priority === 'High'
                    ? 'bg-rose-500'
                    : task.priority === 'Medium'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500';

                return (
                  <div
                    key={task.id}
                    className={cn(
                      'flex flex-col gap-2.5 p-3.5 rounded-xl bg-background/60 border transition-all group',
                      priorityBorder,
                      isDone && 'opacity-75'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <button
                          onClick={() => cycleTaskStatus(task.id)}
                          className={cn(
                            'w-5 h-5 rounded-full flex items-center justify-center border transition-colors shrink-0 mt-0.5',
                            isDone
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : task.status === 'In progress'
                              ? 'border-amber-500 text-amber-500'
                              : 'border-muted-foreground/40 hover:border-emerald-500'
                          )}
                          title={`Current status: ${task.status}. Click to advance.`}
                        >
                          {isDone ? <CheckCircle2 size={13} /> : <Circle size={12} />}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p
                              className={cn(
                                'text-sm font-bold truncate',
                                isDone && 'line-through text-muted-foreground'
                              )}
                            >
                              {task.title}
                            </p>
                            <span
                              className={cn(
                                'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-extrabold uppercase tracking-wider',
                                priorityBadge
                              )}
                            >
                              <span className={cn('w-1.5 h-1.5 rounded-full', priorityDot)} />
                              {task.priority}
                            </span>
                            {subtasks.length > 0 && (
                              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                                {completedSubCount}/{subtasks.length} steps
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
                            <span>{task.category || 'Personal'}</span>
                            {task.subCategory && (
                              <>
                                <span>/</span>
                                <span className="font-semibold text-foreground/80">#{task.subCategory}</span>
                              </>
                            )}
                            <span>·</span>
                            <span>{task.status}</span>
                            <span>·</span>
                            <span className="font-mono font-bold text-amber-500">+{taskXp} XP</span>
                            {task.dueDate && (
                              <>
                                <span>·</span>
                                <span className="tabular-nums">
                                  Due {new Date(task.dueDate).toLocaleDateString()}
                                </span>
                              </>
                            )}
                            {updateTask && (
                              <button
                                type="button"
                                onClick={() => {
                                  setDashboardSubtaskInputId((prev) => (prev === task.id ? null : task.id));
                                  setDashboardSubtaskDraft('');
                                }}
                                className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline ml-1"
                              >
                                + Subtask
                              </button>
                            )}
                          </div>

                          {/* Nested Subtasks on Dashboard */}
                          {(subtasks.length > 0 || dashboardSubtaskInputId === task.id) && (
                            <div className="mt-2.5 pl-2 border-l-2 border-border/60 space-y-1.5">
                              {subtasks.map((sub) => (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() => {
                                    if (updateTask) {
                                      const updatedSubs = subtasks.map((s) =>
                                        s.id === sub.id ? { ...s, completed: !s.completed } : s
                                      );
                                      updateTask({ ...task, subtasks: updatedSubs });
                                    }
                                  }}
                                  className="flex items-center gap-2 text-left w-full group/sub py-0.5"
                                >
                                  <span
                                    className={cn(
                                      'w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors shrink-0',
                                      sub.completed
                                        ? 'bg-emerald-600 border-emerald-600 text-white'
                                        : 'border-muted-foreground/40 bg-background group-hover/sub:border-emerald-500'
                                    )}
                                  >
                                    {sub.completed && <Check size={9} className="text-white" />}
                                  </span>
                                  <span
                                    className={cn(
                                      'text-xs font-medium truncate',
                                      sub.completed
                                        ? 'line-through text-muted-foreground opacity-70'
                                        : 'text-foreground'
                                    )}
                                  >
                                    {sub.title}
                                  </span>
                                </button>
                              ))}

                              {dashboardSubtaskInputId === task.id && updateTask && (
                                <div className="flex items-center gap-1.5 pt-1">
                                  <input
                                    type="text"
                                    value={dashboardSubtaskDraft}
                                    onChange={(e) => setDashboardSubtaskDraft(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' && dashboardSubtaskDraft.trim()) {
                                        e.preventDefault();
                                        updateTask({
                                          ...task,
                                          subtasks: [
                                            ...subtasks,
                                            {
                                              id: `sub_${Date.now()}`,
                                              title: dashboardSubtaskDraft.trim(),
                                              completed: false
                                            }
                                          ]
                                        });
                                        setDashboardSubtaskDraft('');
                                      } else if (e.key === 'Escape') {
                                        setDashboardSubtaskInputId(null);
                                      }
                                    }}
                                    placeholder="Add subtask step... (Enter)"
                                    className="flex-1 h-7 px-2 rounded-lg text-xs bg-background border border-border/70 focus:outline-none focus:border-emerald-500"
                                    autoFocus
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!dashboardSubtaskDraft.trim()) return;
                                      updateTask({
                                        ...task,
                                        subtasks: [
                                          ...subtasks,
                                          {
                                            id: `sub_${Date.now()}`,
                                            title: dashboardSubtaskDraft.trim(),
                                            completed: false
                                          }
                                        ]
                                      });
                                      setDashboardSubtaskDraft('');
                                    }}
                                    className="h-7 px-2 rounded-lg bg-emerald-600 text-white text-[11px] font-bold"
                                  >
                                    Add
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-muted-foreground hover:text-rose-500 transition-opacity shrink-0"
                        title="Delete task"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                <Target size={36} className="opacity-20 mb-2" />
                <p className="text-sm font-semibold">No tasks in "{dashboardCategoryFilter}"</p>
              </div>
            )}
          </div>
        </div>

        {/* Today's Lectures & Timeline (5 cols) */}
        <div className="lg:col-span-5 bg-card border border-border rounded-2xl p-6 flex flex-col h-[460px]">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-border shrink-0">
            <div>
              <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                <GraduationCap className="text-indigo-500" size={20} />
                Today's Academic Timeline
              </h3>
              <p className="text-xs text-muted-foreground">Scheduled lectures, labs & study blocks</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl font-bold text-xs h-9"
              onClick={() => setActiveTab('Academic Planner')}
            >
              Timetable <ChevronRight size={14} className="ml-1" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3">
            {timedItems.length > 0 ? (
              timedItems.map((item, i) => (
                <div
                  key={item.id + i}
                  className="flex items-center gap-4 p-3.5 rounded-xl bg-background/60 border border-border/70"
                >
                  <div className="text-sm font-mono font-extrabold text-emerald-600 dark:text-emerald-400 w-14 shrink-0 tabular-nums">
                    {item.timeHour?.toString().padStart(2, '0')}:{item.timeMinute?.toString().padStart(2, '0')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold truncate">{item.title}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span className="capitalize">{item.type}</span>
                      {item.location && (
                        <>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <MapPin size={11} /> {item.location}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                <GraduationCap size={36} className="opacity-20 mb-2" />
                <p className="text-sm font-semibold">No classes left today</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Daily Habit Consistency + Brain Dump to AI Tasks + Quick Expense Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Habits (5 cols) */}
        <div className="lg:col-span-5 bg-card border border-border rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold tracking-tight">Daily Habit Consistency</h3>
                <p className="text-xs text-muted-foreground">Increment today's health & study rituals</p>
              </div>
              <button
                onClick={() => setActiveTab('Habit Tracker')}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Full Matrix →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {habits.slice(0, 4).map((habit) => (
                <HabitCard key={habit.id} habit={habit} onUpdate={updateHabit} theme={theme} accentColor={accentColor} />
              ))}
            </div>
          </div>
        </div>

        {/* Rapid Brain Dump & AI Task Extractor (4 cols) */}
        <div className="lg:col-span-4 bg-card border border-border rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-extrabold tracking-tight">Quick Brain Dump</h3>
                <p className="text-xs text-muted-foreground">Capture raw thoughts & convert them into tasks</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={isExtracting || brainDumps.length === 0}
                onClick={handleExtractTasks}
                className="h-8 text-xs font-bold rounded-xl gap-1.5"
              >
                {isExtracting ? <Loader2 size={13} className="animate-spin" /> : <Wand2 size={13} />}
                Extract Tasks
              </Button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!brainDumpInput.trim()) return;
                addBrainDump(brainDumpInput.trim());
                setBrainDumpInput('');
              }}
              className="flex gap-2 mb-3"
            >
              <Input
                value={brainDumpInput}
                onChange={(e) => setBrainDumpInput(e.target.value)}
                placeholder="Jot down a quick assignment or idea..."
                className="h-9 text-xs"
              />
              <Button type="submit" size="sm" className="h-9 px-3 text-xs font-bold shrink-0">
                Save
              </Button>
            </form>

            <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1 custom-scrollbar">
              {brainDumps.length > 0 ? (
                brainDumps.map((dump) => (
                  <div
                    key={dump.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-background/60 border border-border/60 text-xs"
                  >
                    <span className="truncate">{dump.content}</span>
                    <button
                      onClick={() => deleteBrainDump(dump.id)}
                      className="text-muted-foreground hover:text-rose-500 shrink-0"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground py-6 text-center">
                  No brain dumps yet. Type any raw thought above!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Student Wallet & Quick Expense Pulse (3 cols) */}
        <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                <Wallet size={18} className="text-emerald-500" />
                Student Wallet
              </h3>
              <button
                onClick={() => setActiveTab('Finance')}
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Ledger →
              </button>
            </div>

            <div className="space-y-2 mb-4">
              <div className="p-3 rounded-xl bg-background/60 border border-border/60 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Monthly Inflow</span>
                <span className="text-sm font-mono font-bold text-emerald-500 tabular-nums">
                  ₹{monthlyIncome.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-background/60 border border-border/60 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Monthly Spent</span>
                <span className="text-sm font-mono font-bold text-rose-500 tabular-nums">
                  ₹{monthlySpent.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <form onSubmit={handleQuickExpense} className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground">Log Rapid Expense</p>
              <Input
                value={quickExpenseTitle}
                onChange={(e) => setQuickExpenseTitle(e.target.value)}
                placeholder="Coffee, Books, Transit..."
                className="h-8 text-xs"
              />
              <div className="flex gap-2">
                <Input
                  type="number"
                  value={quickExpenseAmount}
                  onChange={(e) => setQuickExpenseAmount(e.target.value)}
                  placeholder="Amount (₹)"
                  className="h-8 text-xs font-mono"
                />
                <Button type="submit" size="sm" className="h-8 px-3 text-xs font-bold shrink-0">
                  Log
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <PlanMyDayModal
        isOpen={isPlanMyDayModalOpen}
        onClose={() => setIsPlanMyDayModalOpen(false)}
        tasks={filteredTasks}
        calendarEvents={calendarEvents}
        onAccept={(updatedTasks) => {
          updatedTasks.forEach((t) => updateTask?.(t));
          setIsPlanMyDayModalOpen(false);
        }}
      />

      {/* Floating Quick Note Action & Scratchpad Popover */}
      <div className="fixed bottom-6 right-24 z-50 flex flex-col items-end">
        <AnimatePresence>
          {isQuickNoteOpen && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="mb-3 w-[340px] sm:w-[370px] rounded-2xl bg-card/95 backdrop-blur-xl border-2 border-amber-500/30 shadow-2xl overflow-hidden"
            >
              {/* Scratchpad Header */}
              <div className="px-4 py-3 bg-amber-500/10 border-b border-border/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-sm">
                    <StickyNote size={15} />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold tracking-tight">Quick Note Scratchpad</h4>
                    <p className="text-[10px] text-muted-foreground">Auto-saves draft · Syncs to Lecture Notes</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleQuickNoteVoice}
                    className={cn(
                      'p-1.5 rounded-lg transition-colors',
                      isDictatingQuickNote
                        ? 'bg-rose-500/20 text-rose-500 animate-pulse'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    )}
                    title="Dictate Quick Note by voice"
                  >
                    {isDictatingQuickNote ? <MicOff size={14} /> : <Mic size={14} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsQuickNoteOpen(false)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    title="Minimize Quick Note"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Scratchpad Body */}
              <div className="p-4 space-y-3">
                <Input
                  value={quickNoteTitle}
                  onChange={(e) => setQuickNoteTitle(e.target.value)}
                  placeholder="Optional title (or auto-named from thought)..."
                  className="h-8 text-xs font-semibold bg-background/60"
                />

                <textarea
                  value={quickNoteDraft}
                  onChange={(e) => setQuickNoteDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      e.preventDefault();
                      handleSaveQuickNote(false);
                    }
                  }}
                  placeholder="Jot down a fleeting lecture insight, formula, reminder, or idea... (Ctrl/Cmd + Enter to save)"
                  className="w-full h-28 p-3 rounded-xl bg-background/70 border border-border/70 focus:border-amber-500/50 outline-none resize-none text-xs leading-relaxed"
                  autoFocus
                />

                {/* Quick Tag Selector */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
                  {['QuickThought', 'Lecture', 'Formula', 'ExamTip', 'Idea'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuickNoteTag(tag)}
                      className={cn(
                        'text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all whitespace-nowrap',
                        quickNoteTag === tag
                          ? 'bg-amber-500/15 border-amber-500/50 text-amber-500'
                          : 'bg-muted/40 border-border/50 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleSaveQuickNote(true)}
                    disabled={!quickNoteDraft.trim()}
                    className="h-9 rounded-xl text-xs font-bold flex-1"
                  >
                    <ListTodo size={13} className="mr-1.5 text-emerald-500" />
                    As Task
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleSaveQuickNote(false)}
                    disabled={!quickNoteDraft.trim()}
                    className="h-9 rounded-xl text-xs font-bold flex-1 bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
                  >
                    <Check size={13} className="mr-1.5" />
                    Save Note
                  </Button>
                </div>

                {/* Recent Fleeting Notes Strip */}
                {(notes.length > 0 || brainDumps.length > 0) && (
                  <div className="pt-2.5 border-t border-border/60 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        Recent Quick Captures
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('Lecture Notes')}
                        className="text-[10px] font-bold text-amber-500 hover:underline"
                      >
                        Open All Notes →
                      </button>
                    </div>
                    <div className="space-y-1 max-h-24 overflow-y-auto pr-1 custom-scrollbar">
                      {notes.slice(0, 2).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => setActiveTab('Lecture Notes')}
                          className="p-2 rounded-lg bg-muted/40 hover:bg-muted/70 border border-border/40 cursor-pointer transition-colors flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold truncate">{n.title}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{n.content}</p>
                          </div>
                          <ArrowUpRight size={12} className="text-muted-foreground shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Trigger Button */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setIsQuickNoteOpen((prev) => !prev)}
          className={cn(
            'h-12 px-4 rounded-full shadow-xl flex items-center gap-2 font-extrabold text-xs transition-all border',
            isQuickNoteOpen
              ? 'bg-amber-500 text-white border-amber-400 shadow-amber-500/25'
              : 'bg-card/95 backdrop-blur-md text-foreground border-amber-500/40 hover:border-amber-500 shadow-black/20'
          )}
        >
          <StickyNote size={16} className={isQuickNoteOpen ? 'text-white' : 'text-amber-500'} />
          <span>Quick Note</span>
          {quickNoteDraft.trim().length > 0 && !isQuickNoteOpen && (
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" title="Unsaved draft" />
          )}
        </motion.button>
      </div>
    </div>
  );
};

export default React.memo(Dashboard);
