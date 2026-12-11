import { ClassCheckInModal } from './components/ClassCheckInModal';
import { CrossPlatformAppModal } from './components/CrossPlatformAppModal';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Popover, PopoverContent, PopoverTrigger } from './components/ui/popover';

import React, { useState, useEffect, useMemo } from 'react';
import Markdown from 'react-markdown';
import { 
  Download,
  Upload,
  Save,
  CheckCircle2, 
  Circle, 
  Plus, 
  Minus, 
  Book, 
  Droplets, 
  Dumbbell, 
  Calendar as CalendarIcon, 
  Clock, 
  LayoutDashboard, 
  LayoutGrid,
  BookOpen, 
  Target, 
  ListTodo, 
  Settings as SettingsIcon,
  ChevronRight,
  ChevronsUpDown,
  Search,
  Bell,
  CloudSun,
  Sun,
  Moon,
  Palette,
  X,
  Trash2,
  Check,
  GraduationCap,
  ClipboardList,
  AlertTriangle,
  Timer,
  ExternalLink,
  Edit2,
  Minimize2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Brain,
  Music,
  Coffee,
  Calculator,
  Volume2,
  Bot,
  Loader2,
  Square,
  ShieldCheck,
  Menu,
  Sparkles,
  Mail,
  BarChart3,
  Wallet,
  Mic,
  Lightbulb,
  Briefcase,
  Zap,
  Leaf,
  TrendingUp,
  Lock,
  Megaphone,
  Users,
  User,
  FolderGit2,
  Building2,
  Receipt,
  Package,
  ClipboardCheck,
  Factory,
  Cpu,
  Database,
  ShoppingCart,
  Truck,
  LifeBuoy,
  FileText,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ErrorBoundary } from 'react-error-boundary';
import { Task, Project, Habit, FocusItem, TaskStatus, TaskPriority, Subject, Chapter, Assignment, Exam, BrainDump, Grade, GradeItem, CalendarEvent, TimetableEntry, ClassCheckIn, FlashcardDeck, Note, ScheduleItem, SubmissionStatus, HabitLog, Transaction, Budget, InternalMail, StudySession, PlacementApplication, ApplicationStatus, WorkspaceMode, ClientDeal, BusinessInvoice, InventoryItem, TeamMember, OperationSOP, ClientPortalMessage, IndustrialWorkOrder, PlantMachineAsset, QualityInspectionLog } from './types';
import { INITIAL_TASKS, INITIAL_HABITS, INITIAL_FOCUS, INITIAL_SUBJECTS, INITIAL_ASSIGNMENTS, INITIAL_EXAMS, INITIAL_TIMETABLE, INITIAL_DECKS, INITIAL_NOTES, INITIAL_SCHEDULE, INITIAL_HABIT_LOGS, INITIAL_TRANSACTIONS, INITIAL_MAIL, INITIAL_STUDY_SESSIONS, INITIAL_APPLICATIONS, INITIAL_CLIENTS, INITIAL_INVOICES, INITIAL_INVENTORY, INITIAL_TEAM, INITIAL_SOPS, INITIAL_PROJECTS, INITIAL_CLIENT_MESSAGES, INITIAL_WORK_ORDERS, INITIAL_MACHINES, INITIAL_QA_LOGS } from './constants';

import { PomodoroEngine } from './components/PomodoroEngine';
import { usePomodoroStore } from './store/usePomodoroStore';
import { processAICommand, createVoiceSession, speakText, processLocalCommand, summarizeData } from './services/geminiService';
import type { LiveServerMessage } from '@google/genai';

import { TooltipProvider } from './components/ui/tooltip';
import { Toaster, toast } from 'sonner';

import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from './components/ui/sheet';
import { Separator } from './components/ui/separator';
import { ScrollArea } from './components/ui/scroll-area';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Slider } from './components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from './components/ui/tooltip';
import { cn } from './lib/utils';

// --- Components ---
import SidebarLink from './components/SidebarLink';
import StatusBadge from './components/StatusBadge';
import HabitCard from './components/HabitCard';
import FlipClock from './components/FlipClock';
import Modal from './components/Modal';
import ErrorFallback from './components/ErrorFallback';
const TaskModal = React.lazy(() => import('./components/modals/TaskModal').then(m => ({ default: m.TaskModal })));
const HabitModal = React.lazy(() => import('./components/modals/HabitModal').then(m => ({ default: m.HabitModal })));
const SubjectModal = React.lazy(() => import('./components/modals/SubjectModal').then(m => ({ default: m.SubjectModal })));
const EditSubjectModal = React.lazy(() => import('./components/modals/EditSubjectModal').then(m => ({ default: m.EditSubjectModal })));
const ChapterModal = React.lazy(() => import('./components/modals/ChapterModal').then(m => ({ default: m.ChapterModal })));
const AssignmentModal = React.lazy(() => import('./components/modals/AssignmentModal').then(m => ({ default: m.AssignmentModal })));
const ExamModal = React.lazy(() => import('./components/modals/ExamModal').then(m => ({ default: m.ExamModal })));
const GradeModal = React.lazy(() => import('./components/modals/GradeModal').then(m => ({ default: m.GradeModal })));
const FocusModal = React.lazy(() => import('./components/modals/FocusModal').then(m => ({ default: m.FocusModal })));
const ProfileModal = React.lazy(() => import('./components/modals/ProfileModal').then(m => ({ default: m.ProfileModal })));

import Dashboard from './components/Dashboard';
const FocusSession = React.lazy(() => import('./components/FocusSession'));
const CourseTracker = React.lazy(() => import('./components/CourseTracker'));
const AssignmentTracker = React.lazy(() => import('./components/AssignmentTracker'));
const ProjectTracker = React.lazy(() => import("./components/ProjectTracker"));
const ExamTracker = React.lazy(() => import('./components/ExamTracker'));
const ToDoList = React.lazy(() => import('./components/ToDoList'));
const Planner = React.lazy(() => import('./components/Planner'));
const Flashcards = React.lazy(() => import('./components/Flashcards'));
const Notes = React.lazy(() => import('./components/Notes'));
const HabitTracker = React.lazy(() => import('./components/HabitTracker'));
const Inbox = React.lazy(() => import('./components/Inbox'));
const PerformanceTracker = React.lazy(() => import('./components/PerformanceTracker'));
const FinanceTracker = React.lazy(() => import('./components/FinanceTracker'));
const PlacementTracker = React.lazy(() => import('./components/PlacementTracker'));
const StudentHub = React.lazy(() => import('./components/StudentHub'));
const AIAssistant = React.lazy(() => import('./components/AIAssistant'));
const AcademicToolbox = React.lazy(() => import('./components/AcademicToolbox'));
const DistractionTracker = React.lazy(() => import('./components/DistractionTracker'));
const InsightsHub = React.lazy(() => import('./components/InsightsHub'));
const CollabStudyRoom = React.lazy(() => import('./components/CollabStudyRoom'));
const ZenCenter = React.lazy(() => import('./components/ZenCenter'));
const CareerEngine = React.lazy(() => import('./components/CareerEngine'));
const CollaborativePad = React.lazy(() => import('./components/CollaborativePad').then(m => ({ default: m.CollaborativePad })));
const BusinessOperationsHub = React.lazy(() => import('./components/BusinessOperationsHub').then(m => ({ default: m.BusinessOperationsHub })));
const EnterpriseERPSuite = React.lazy(() => import('./components/EnterpriseERPSuite').then(m => ({ default: m.EnterpriseERPSuite })));
const OneBusinessOSBlueprint = React.lazy(() => import('./components/OneBusinessOSBlueprint').then(m => ({ default: m.OneBusinessOSBlueprint })));
const ClientPortalView = React.lazy(() => import('./components/ClientPortalView').then(m => ({ default: m.ClientPortalView })));
const WorkspaceHub = React.lazy(() => import('./components/WorkspaceHub').then(m => ({ default: m.WorkspaceHub })));
import { LocalEngineResponse } from './services/LocalAIEngine';

import { ProblemDetectionService } from './services/ProblemDetectionService';
import { NotificationService } from './services/NotificationService';

// --- Main App ---

const AdminDashboard = React.lazy(() => import('./components/AdminDashboard'));

const CommandPalette = React.lazy(() => import('./components/CommandPalette').then(m => ({ default: m.CommandPalette })));

import AuthScreen from './components/AuthScreen';
export default function App() {
  const [currentUser, setCurrentUser] = useLocalStorage<any>('current_user', null);

  if (!currentUser) {
    return (
      <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
        <Toaster position="bottom-right" richColors />
        <AuthScreen onLogin={setCurrentUser} />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
      <TooltipProvider>
        <FocusApp currentUser={currentUser} onLogout={() => setCurrentUser(null)} />
        <Toaster position="bottom-right" richColors />
      </TooltipProvider>
    </ErrorBoundary>
  );
}

const ACCENT_THEMES: Record<string, { bg: string, text: string, softBg: string, shadow: string, border: string, focus: string }> = {
  green: {
    bg: 'bg-emerald-500',
    text: 'text-emerald-500',
    softBg: 'bg-emerald-500/10',
    shadow: 'shadow-[0_0_20px_rgba(16,185,129,0.2)]',
    border: 'border-emerald-500/30',
    focus: 'focus:border-green-500/50'
  },
  blue: {
    bg: 'bg-indigo-500',
    text: 'text-indigo-500',
    softBg: 'bg-indigo-500/10',
    shadow: 'shadow-[0_0_20px_rgba(99,102,241,0.2)]',
    border: 'border-indigo-500/30',
    focus: 'focus:border-blue-500/50'
  },
  purple: {
    bg: 'bg-violet-500',
    text: 'text-violet-500',
    softBg: 'bg-violet-500/10',
    shadow: 'shadow-[0_0_20px_rgba(139,92,246,0.2)]',
    border: 'border-violet-500/30',
    focus: 'focus:border-purple-500/50'
  },
  red: {
    bg: 'bg-rose-500',
    text: 'text-rose-500',
    softBg: 'bg-rose-500/10',
    shadow: 'shadow-[0_0_20px_rgba(244,63,94,0.2)]',
    border: 'border-rose-500/30',
    focus: 'focus:border-red-500/50'
  },
  orange: {
    bg: 'bg-amber-500',
    text: 'text-amber-500',
    softBg: 'bg-amber-500/10',
    shadow: 'shadow-[0_0_20px_rgba(245,158,11,0.2)]',
    border: 'border-amber-500/30',
    focus: 'focus:border-orange-500/50'
  },
  cyan: {
    bg: 'bg-cyan-500',
    text: 'text-cyan-500',
    softBg: 'bg-cyan-500/10',
    shadow: 'shadow-[0_0_20px_rgba(6,182,212,0.2)]',
    border: 'border-cyan-500/30',
    focus: 'focus:border-cyan-500/50'
  },
  pink: {
    bg: 'bg-fuchsia-500',
    text: 'text-fuchsia-500',
    softBg: 'bg-fuchsia-500/10',
    shadow: 'shadow-[0_0_20px_rgba(217,70,239,0.2)]',
    border: 'border-fuchsia-500/30',
    focus: 'focus:border-fuchsia-500/50'
  },
  zinc: {
    bg: 'bg-zinc-600',
    text: 'text-foreground',
    softBg: 'bg-zinc-600/10',
    shadow: 'shadow-[0_0_20px_rgba(113,113,122,0.2)]',
    border: 'border-zinc-500/30',
    focus: 'focus:border-zinc-500/50'
  }
};

// Compatibility for existing components
const accentColors = Object.fromEntries(Object.entries(ACCENT_THEMES).map(([k, v]) => [k, v.bg]));
const accentTextColors = Object.fromEntries(Object.entries(ACCENT_THEMES).map(([k, v]) => [k, v.text]));
const accentBgColors = Object.fromEntries(Object.entries(ACCENT_THEMES).map(([k, v]) => [k, v.softBg]));

const HeaderClock = React.memo(() => {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-3 mt-1 text-muted-foreground font-medium">
      <div className="flex items-center gap-1.5 text-xs">
        <CalendarIcon size={14} />
        <span>{now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
      </div>
      <Separator orientation="vertical" className="h-3" />
      <div className="flex items-center gap-1.5 text-xs">
        <Clock size={14} />
        <span>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  );
});

function FocusApp({ currentUser, onLogout }: { currentUser: any; onLogout?: () => void }) {
  
  // Non-destructive workspace initialization
  const [demoVersion, setDemoVersion] = useLocalStorage('demo_v6', true);

  const [activeProfileId, setActiveProfileId] = useLocalStorage<string>(currentUser ? `${currentUser.id}_active_profile` : `active_profile`, 'default');
  const [focusProfiles, setFocusProfiles] = useLocalStorage<any[]>('focus_profiles', [
    { id: 'default', name: 'Main Profile', icon: 'User', color: 'green' }
  ]);
  const [activeTab, setActiveTab] = useLocalStorage('focus-active-tab', 'Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCommandPaletteOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [isEditSubjectModalOpen, setIsEditSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [isChapterModalOpen, setIsChapterModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [isCrossPlatformModalOpen, setIsCrossPlatformModalOpen] = useState(false);
  const { isInstallable, isInstalled, isOnline, install: installPWA } = usePWAInstall();
  const [dailySummary, setDailySummary] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('focus-theme', 'dark');

  const [appSettings, setAppSettings] = useLocalStorage('focus-settings', {
    pomodoroWork: 25,
    pomodoroBreak: 5,
    accentColor: 'green',
    showNotifications: true,
    autoStartBreaks: false,
    autoStartWork: false,
    autoHideToolbar: false,
    autoHideHeader: false,
    quoteEnabled: true,
    dynamicTheme: true,
    smartTaskSurfacing: true,
    dailyAffirmation: true,
    persona: 'motivational' as 'motivational' | 'neutral' | 'drill-sergeant',
    widgetVisibility: {
      focus: true,
      shape: true,
      calendar: true,
      tasks: true,
      mentor: true,
      systems: true,
      intelligence: true,
      universe: true,
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-morning', 'theme-afternoon', 'theme-evening');
    
    if (theme === 'dark') {
      root.classList.add('dark');
    }

    if (appSettings.dynamicTheme) {
      const hour = new Date().getHours();
      if (hour >= 6 && hour < 12) {
        root.classList.add('theme-morning');
      } else if (hour >= 12 && hour < 18) {
        root.classList.add('theme-afternoon');
      } else {
        root.classList.add('theme-evening');
      }
    }
  }, [theme, appSettings.dynamicTheme]);

  const [notifications, setNotifications] = useState<string[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [projects, setProjects] = useLocalStorage<Project[]>("projects", INITIAL_PROJECTS);
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', INITIAL_TASKS);
  const [habits, setHabits] = useLocalStorage<Habit[]>('habits', INITIAL_HABITS);
  const [focusItems, setFocusItems] = useLocalStorage<FocusItem[]>('items', INITIAL_FOCUS);
  const [subjects, setSubjects] = useLocalStorage<Subject[]>('subjects', INITIAL_SUBJECTS);
  const [assignments, setAssignments] = useLocalStorage<Assignment[]>('assignments', INITIAL_ASSIGNMENTS);
  const [exams, setExams] = useLocalStorage<Exam[]>('exams', INITIAL_EXAMS);
  const [timetableEntries, setTimetableEntries] = useLocalStorage<TimetableEntry[]>('timetable', INITIAL_TIMETABLE);
  const [classCheckIns, setClassCheckIns] = useLocalStorage<ClassCheckIn[]>('class_checkins', []);
  const [decks, setDecks] = useLocalStorage<FlashcardDeck[]>('decks', INITIAL_DECKS);
  const [notes, setNotes] = useLocalStorage<Note[]>('notes', INITIAL_NOTES);
  const [scheduleItems, setScheduleItems] = useLocalStorage<ScheduleItem[]>('schedule', INITIAL_SCHEDULE);
  const [habitLogs, setHabitLogs] = useLocalStorage<HabitLog[]>('habit_logs', INITIAL_HABIT_LOGS);
  const [customEvents, setCustomEvents] = useLocalStorage<CalendarEvent[]>('custom_events', []);
  const [brainDumps, setBrainDumps] = useLocalStorage<BrainDump[]>('dumps', []);
  const [grades, setGrades] = useLocalStorage<Grade[]>('grades', []);
  const [gradeItems, setGradeItems] = useLocalStorage<GradeItem[]>('grade_items', []);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', INITIAL_TRANSACTIONS);
  const [budgets, setBudgets] = useLocalStorage<Budget[]>('budgets', []);
  const [mails, setMails] = useLocalStorage<InternalMail[]>('mails', INITIAL_MAIL);
  const [studySessions, setStudySessions] = useLocalStorage<StudySession[]>('study_sessions', INITIAL_STUDY_SESSIONS);
  const [applications, setApplications] = useLocalStorage<PlacementApplication[]>('applications', INITIAL_APPLICATIONS);
  const validWorkspaceModes: WorkspaceMode[] = ['student', 'business', 'company', 'industrial', 'personal'];
  const initialLoginWorkspace: WorkspaceMode = validWorkspaceModes.includes(currentUser?.workspaceMode as WorkspaceMode)
    ? (currentUser.workspaceMode as WorkspaceMode)
    : currentUser?.role === 'student'
    ? 'student'
    : 'business';

  const [workspaceMode, setWorkspaceMode] = useLocalStorage<WorkspaceMode>(
    'management_workspace_mode',
    initialLoginWorkspace
  );

  // When a person signs in with a selected role, automatically organize the app for that person
  useEffect(() => {
    const loginMode = currentUser?.workspaceMode as WorkspaceMode | undefined;
    if (loginMode && validWorkspaceModes.includes(loginMode)) {
      setWorkspaceMode(loginMode);
      setActiveTab('Dashboard');
    }
  }, [currentUser?.id, currentUser?.workspaceMode]);

  const activeWorkspace: WorkspaceMode = validWorkspaceModes.includes(workspaceMode as WorkspaceMode)
    ? workspaceMode
    : initialLoginWorkspace;

  const workspaceLabels: Record<WorkspaceMode, string> = {
    student: 'Student · Student OS',
    business: 'Business Owner · Business OS',
    company: 'Company Leader · ERP',
    industrial: 'Plant Manager · MES',
    personal: 'Individual · Personal Life'
  };

  useEffect(() => {
    if (!validWorkspaceModes.includes(workspaceMode as WorkspaceMode)) {
      setWorkspaceMode(currentUser?.role === 'student' ? 'student' : 'business');
    }
  }, [workspaceMode, currentUser?.role]);

  const handleSwitchWorkspace = (mode: WorkspaceMode, targetTab = 'Dashboard') => {
    setWorkspaceMode(mode);
    setActiveTab(targetTab);
    setIsSidebarOpen(false);
    toast.success(`Switched to ${workspaceLabels[mode]}`);
  };

  const [workOrders, setWorkOrders] = useLocalStorage<IndustrialWorkOrder[]>('ind_work_orders', INITIAL_WORK_ORDERS);
  const [machines, setMachines] = useLocalStorage<PlantMachineAsset[]>('ind_machines', INITIAL_MACHINES);
  const [qaLogs, setQaLogs] = useLocalStorage<QualityInspectionLog[]>('ind_qa_logs', INITIAL_QA_LOGS);
  const [clients, setClients] = useLocalStorage<ClientDeal[]>('biz_clients', INITIAL_CLIENTS);
  const [invoices, setInvoices] = useLocalStorage<BusinessInvoice[]>('biz_invoices', INITIAL_INVOICES);
  const [inventory, setInventory] = useLocalStorage<InventoryItem[]>('biz_inventory', INITIAL_INVENTORY);
  const [team, setTeam] = useLocalStorage<TeamMember[]>('biz_team', INITIAL_TEAM);
  const [sops, setSops] = useLocalStorage<OperationSOP[]>('biz_sops', INITIAL_SOPS);
  const [clientMessages, setClientMessages] = useLocalStorage<ClientPortalMessage[]>('biz_client_messages', INITIAL_CLIENT_MESSAGES);
  const [selectedPortalClientId, setSelectedPortalClientId] = useState<string | null>(
    currentUser?.role === 'client' ? currentUser?.clientId || 'cli-1' : null
  );

  // Ensure existing empty localStorage projects array seeds with rich client projects once
  useEffect(() => {
    if (!projects || projects.length === 0) {
      setProjects(INITIAL_PROJECTS);
    }
  }, []);

  // Automatically direct customer accounts straight into the Client Portal view
  useEffect(() => {
    if (currentUser?.role === 'client') {
      setSelectedPortalClientId(currentUser.clientId || 'cli-1');
      setActiveTab('Client Portal');
    }
  }, [currentUser?.id, currentUser?.role]);

  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [aiCommand, setAICommand] = useState('');
  const [isAILoading, setIsAILoading] = useState(false);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);

  // --- Consolidated AI & Voice State ---
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + Shift + A for AI Assistant
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsAIChatOpen(prev => !prev);
      }
      
      // Cmd/Ctrl + 1-9 for tab navigation
      if ((e.ctrlKey || e.metaKey) && /^[1-9]$/.test(e.key)) {
        e.preventDefault();
        const tabsList = [
          'Dashboard', 'To Do List', 'Academic Planner', 'My Courses', 
          'Assignment Tracker', 'Lecture Notes', 'Habit Tracker', 'Insights', 'Settings'
        ];
        const tabIndex = parseInt(e.key) - 1;
        if (tabIndex < tabsList.length) {
          setActiveTab(tabsList[tabIndex]);
          setIsSidebarOpen(false);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  const [isListening, setIsListening] = useState(false);
  const [autoStartVoice, setAutoStartVoice] = useState(false);

  const toggleVoiceAssistant = () => {
    setAutoStartVoice(true);
    setIsAIChatOpen(true);
  };

  const defaultSvgAvatar = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#10b981"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="44">ST</text></svg>')}`;

  const [userProfile, setUserProfile] = useLocalStorage('profile', {
    name: currentUser?.name || 'Student Learner',
    username: (currentUser?.name || 'student').toLowerCase().replace(/\s+/g, '_'),
    userId: currentUser?.id || 'stu-1',
    photo: (currentUser?.avatar && !currentUser.avatar.includes('picsum.photos')) ? currentUser.avatar : defaultSvgAvatar,
    role: currentUser?.role || 'student',
    plan: currentUser?.plan || 'Free Trial',
    isAdmin: currentUser?.role === 'admin',
    streak: currentUser?.streak || 1,
    xp: currentUser?.xp || 250,
    level: Math.floor((currentUser?.xp || 250) / 1000) + 1
  });

  useEffect(() => {
    if (currentUser) {
      const cleanPhoto = (currentUser.avatar && !currentUser.avatar.includes('picsum.photos'))
        ? currentUser.avatar
        : defaultSvgAvatar;
      setUserProfile(prev => ({
        ...prev,
        name: currentUser.name || prev.name,
        username: (currentUser.name || prev.name || 'student').toLowerCase().replace(/\s+/g, '_'),
        userId: currentUser.id || prev.userId,
        photo: cleanPhoto,
        role: currentUser.role || prev.role,
        plan: currentUser.plan || prev.plan || 'Free Trial',
        isAdmin: currentUser.role === 'admin',
        xp: Math.max(prev.xp || 0, currentUser.xp || 100),
        streak: Math.max(prev.streak || 1, currentUser.streak || 1),
        level: Math.floor(Math.max(prev.xp || 0, currentUser.xp || 100) / 1000) + 1
      }));
    }
  }, [currentUser?.id, currentUser?.role, currentUser?.name, currentUser?.plan]);

  useEffect(() => {
    setFocusProfiles(prev => {
      const active = prev.find(p => p.id === activeProfileId);
      if (active && (active.name !== userProfile.name || active.photo !== userProfile.photo)) {
         return prev.map(p => p.id === activeProfileId ? { ...p, name: userProfile.name, photo: userProfile.photo } : p);
      }
      return prev;
    });
  }, [userProfile.name, userProfile.photo, activeProfileId]);

  // Multi-user Cloud Workspace Sync with Backend Database
  useEffect(() => {
    if (!currentUser?.id) return;
    const syncTimer = setTimeout(() => {
      const totalFocusMinutes = (studySessions || []).reduce((acc, s) => acc + (s.duration || 0), 0);
      fetch(`/api/user/sync/${encodeURIComponent(currentUser.id)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspace: {
            tasks,
            habits,
            notes,
            exams,
            assignments,
            subjects,
            transactions
          },
          stats: {
            xp: userProfile.xp || 100,
            streak: userProfile.streak || 1,
            focusMinutes: totalFocusMinutes,
            name: userProfile.name,
            avatar: userProfile.photo
          }
        })
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(syncTimer);
  }, [currentUser?.id, tasks, habits, notes, exams, assignments, studySessions, userProfile.xp, userProfile.name]);

  const [currentAudioIndex, setCurrentAudioIndex] = useState(0);
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [systemAnnouncement, setSystemAnnouncement] = useLocalStorage<string>('system_announcement', '');
  const ambientSounds = [
    { name: 'Lo-fi Study', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', icon: '🌱' },
    { name: 'Rainy Cafe', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', icon: '☕' },
    { name: 'Deep Space', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', icon: '🚀' },
  ];

  useEffect(() => {
    const problems = ProblemDetectionService.detectProblems(transactions, studySessions, habits, tasks);
    if (problems.length > 0 && Math.random() > 0.7) { 
      const randomProblem = problems[Math.floor(Math.random() * problems.length)];
      toast(randomProblem.title, {
        description: randomProblem.problem,
        icon: '🧠',
        action: {
          label: "Solve",
          onClick: () => setActiveTab('Insights')
        }
      });
    }
  }, [transactions.length, studySessions.length, habits.length, tasks.length]);

  useEffect(() => {
    // Fetch active system announcement broadcast from command deck
    const fetchBroadcast = async () => {
      try {
        const res = await fetch('/api/admin/broadcast');
        if (res.ok) {
          const data = await res.json();
          setSystemAnnouncement(data.announcement || '');
        }
      } catch (e) {
        console.warn("Offline environment detected - skipping administration announcement sync.", e);
      }
    };
    fetchBroadcast();

    // Unregister any existing service workers to prevent caching issues
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then(registrations => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
    }
  }, []);

  // Pomodoro Logic
  const lastTickRef = React.useRef(Date.now());
  
  // Reminder Logic
  useEffect(() => {
    const checkReminders = () => {
      const current = new Date();
      const today = new Date(current.getFullYear(), current.getMonth(), current.getDate());
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      
      const formatDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      
      const todayStr = formatDate(today);
      const tomorrowStr = formatDate(tomorrow);
      
      assignments.forEach(a => {
        if (a.status !== 'Done') {
          if (a.dueDate === todayStr) {
            addNotification(`URGENT: Assignment "${a.title}" is due TODAY!`);
          } else if (a.dueDate === tomorrowStr) {
            addNotification(`REMINDER: Assignment "${a.title}" is due tomorrow.`);
          }
        }
      });

      exams.forEach(e => {
        if (!e.completed) {
          if (e.date === todayStr) {
            addNotification(`URGENT: Exam "${e.title}" is TODAY!`);
          } else if (e.date === tomorrowStr) {
            addNotification(`REMINDER: Exam "${e.title}" is tomorrow.`);
          }
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 1000 * 60 * 60); // Check every hour
    return () => clearInterval(interval);
  }, [assignments, exams]);

  // Class Check-in Logic
  useEffect(() => {
    const checkClasses = () => {
      const current = new Date();
      const currentDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][current.getDay()];
      const currentTimeStr = `${String(current.getHours()).padStart(2, '0')}:${String(current.getMinutes()).padStart(2, '0')}`;
      const todayStr = current.toISOString().split('T')[0];

      timetableEntries.forEach(entry => {
        if (entry.isPaused) return;

        // Simplify for weekly classes
        // For 'recurrence', we will implement basic week handling later if needed.
        if (entry.day === currentDay) {
          // If class just ended (endTime matches currentTime OR is past but no checkin exists for today)
          if (currentTimeStr >= entry.endTime) {
            const hasCheckInToday = classCheckIns.some(c => c.timetableEntryId === entry.id && c.date === todayStr);
            if (!hasCheckInToday) {
              const newCheckIn: ClassCheckIn = {
                id: crypto.randomUUID(),
                timetableEntryId: entry.id,
                subject: entry.subject,
                date: todayStr,
                coveredTopic: '',
                homeworkAssigned: false,
                status: 'Pending'
              };
              setClassCheckIns(prev => [...prev, newCheckIn]);
            }
          }
        }
      });
    };

    checkClasses(); // Run immediately
    const interval = setInterval(checkClasses, 1000 * 60); // Check every minute
    return () => clearInterval(interval);
  }, [timetableEntries, classCheckIns, setClassCheckIns]);

  const activeCheckIn = classCheckIns.find(c => c.status === 'Pending' && (!c.snoozeUntil || c.snoozeUntil < Date.now()));
  const activeCheckInTimetableEntry = activeCheckIn ? timetableEntries.find(t => t.id === activeCheckIn.timetableEntryId) : undefined;

  const handleCheckInSubmit = (updatedCheckIn: ClassCheckIn, homeworkTask?: Omit<Task, 'id'>, createFlashcard?: boolean) => {
    setClassCheckIns(prev => prev.map(c => c.id === updatedCheckIn.id ? updatedCheckIn : c));
    
    if (createFlashcard && updatedCheckIn.coveredTopic) {
      setDecks(prev => {
        let newDecks = [...prev];
        let deck = newDecks.find(d => d.name === updatedCheckIn.subject);
        if (!deck) {
           deck = { id: crypto.randomUUID(), name: updatedCheckIn.subject, color: 'blue', cards: [] };
           newDecks.push(deck);
        }
        deck.cards.push({
           id: crypto.randomUUID(),
           front: `What was covered in ${updatedCheckIn.subject} on ${new Date().toLocaleDateString()}?`,
           back: updatedCheckIn.coveredTopic,
           level: 0
        });
        return newDecks;
      });
    }

    if (homeworkTask) {
      // Find next occurrence of the subject
      const subjectEntries = timetableEntries.filter(t => t.subject === updatedCheckIn.subject && !t.isPaused);
      let nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + 1); // default to tomorrow if something fails
      
      if (subjectEntries.length > 0) {
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        let daysToNext = 7;
        const currentDayIndex = new Date().getDay();
        
        subjectEntries.forEach(entry => {
           const targetIndex = daysOfWeek.indexOf(entry.day);
           let diff = targetIndex - currentDayIndex;
           if (diff <= 0) diff += 7;
           if (diff < daysToNext) daysToNext = diff;
        });
        
        nextDate = new Date();
        nextDate.setDate(nextDate.getDate() + daysToNext);
      }

      addTask(
        homeworkTask.title || `Homework: ${updatedCheckIn.subject}`,
        homeworkTask.status || 'Not started',
        homeworkTask.priority || 'Medium',
        nextDate.toISOString().split('T')[0]
      );
      addNotification(`Homework logged & scheduled for next ${updatedCheckIn.subject} class!`);
    } else {
      addNotification(`Class notes saved! No homework.`);
    }
  };

  const handleCheckInSnooze = (id: string, hours: number) => {
    setClassCheckIns(prev => prev.map(c => c.id === id ? { ...c, snoozeUntil: Date.now() + hours * 3600000 } : c));
    addNotification('Check-in snoozed.');
  };

  const handleCheckInDidNotHappen = (id: string) => {
    setClassCheckIns(prev => prev.map(c => c.id === id ? { ...c, status: 'DidNotHappen' } : c));
  };

  const handlePauseSubject = (subjectName: string) => {
    setTimetableEntries(prev => prev.map(t => t.subject === subjectName ? { ...t, isPaused: true } : t));
    addNotification(`Check-ins for ${subjectName} are now paused.`);
    // Also mark current pending checkin as dismissed
    setClassCheckIns(prev => prev.map(c => c.subject === subjectName && c.status === 'Pending' ? { ...c, status: 'Dismissed' } : c));
  };

  const toggleHabitLog = (date: string, habitId: string) => {
    setHabitLogs(prev => {
      const existingLog = prev.find(l => l.date === date);
      if (existingLog) {
        return prev.map(l => l.date === date ? {
          ...l,
          completions: { ...l.completions, [habitId]: !l.completions[habitId] }
        } : l);
      } else {
        return [...prev, { date, completions: { [habitId]: true } }];
      }
    });
  };

  const handleSpeak = async (text: string) => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    const audioBlob = await speakText(text);
    if (audioBlob) {
      const url = URL.createObjectURL(audioBlob);
      const audio = new Audio(url);
      audio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(url);
      };
      audio.play();
    } else {
      setIsSpeaking(false);
    }
  };

  const reorderTasks = React.useCallback((newTasks: Task[]) => {
    setTasks(newTasks);
  }, []);

  const updateHabitProgress = (id: string, delta: number) => {
    setHabits(prev => prev.map(h => {
      if (h.id === id) {
        return { ...h, current: Math.max(0, Math.min(h.goal, h.current + delta)) };
      }
      return h;
    }));
  };

  const addHabit = (title: string, goal: number, icon: string, color: string) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      title,
      goal,
      current: 0,
      icon,
      color
    };
    setHabits(prev => [...prev, newHabit]);
    setIsHabitModalOpen(false);
    addNotification(`New habit added: ${title}`);
  };

  const editHabit = (id: string, title: string, goal: number, icon: string, color: string) => {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, title, goal, icon, color } : h));
    setIsHabitModalOpen(false);
    setEditingHabit(null);
    addNotification(`Habit updated: ${title}`);
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    // Also clean up logs
    setHabitLogs(prev => prev.map(log => {
      const { [id]: _, ...rest } = log.completions;
      return { ...log, completions: rest };
    }));
    addNotification('Habit deleted');
  };

  const calendarEvents = useMemo(() => {
    const events: CalendarEvent[] = [];
    
    (tasks || []).forEach(t => {
      const eventDate = t.dueDate ? t.dueDate.split('T')[0] : t.date;
      if (eventDate) {
        events.push({
          id: `task-${t.id}`,
          title: t.title,
          date: eventDate,
          type: 'task'
        });
      }
    });

    (assignments || []).forEach(a => {
      events.push({
        id: `assignment-${a.id}`,
        title: a.title,
        date: a.dueDate,
        type: 'assignment'
      });
    });

    (exams || []).forEach(e => {
      events.push({
        id: `exam-${e.id}`,
        title: e.title,
        date: e.date,
        type: 'exam'
      });
    });

    (customEvents || []).forEach(e => {
      events.push(e);
    });

    return events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [tasks, assignments, exams, customEvents]);

  useEffect(() => {
    if (appSettings.showNotifications) {
      NotificationService.requestPermission()
        .then(granted => {
           if (granted) {
             NotificationService.checkAndTriggerNotifications(assignments, calendarEvents);
           }
        })
        .catch(console.error);
    }
  }, [assignments, calendarEvents, appSettings.showNotifications]);

  const toggleFocus = (id: string) => {
    setFocusItems(prev => prev.map(f => f.id === id ? { ...f, completed: !f.completed } : f));
  };

  const deleteAssignment = (id: string) => {
    setAssignments(prev => prev.filter(a => a.id !== id));
    addNotification('Assignment deleted');
  };

  const toggleAssignment = (id: string, forceDone?: boolean) => {
    setAssignments(prev => prev.map(a => {
      if (a.id === id) {
        if (forceDone !== undefined) return { ...a, status: forceDone ? 'Done' : 'Not started' };
        const statuses: SubmissionStatus[] = ['Not started', 'In progress', 'Done'];
        const currentIndex = statuses.indexOf(a.status);
        const nextStatus = statuses[(currentIndex + 1) % statuses.length];
        return { ...a, status: nextStatus };
      }
      return a;
    }));
  };

  const deleteExam = (id: string) => {
    setExams(prev => prev.filter(e => e.id !== id));
    addNotification('Exam deleted');
  };

  const toggleExam = (id: string) => {
    setExams(prev => prev.map(e => e.id === id ? { ...e, completed: !e.completed } : e));
  };

  const addGradeItem = () => {
    const newItem: GradeItem = {
      id: Date.now().toString(),
      name: '',
      grade: 0,
      credits: 0
    };
    setGradeItems(prev => [...prev, newItem]);
  };

  const updateGradeItem = (id: string, field: keyof GradeItem, value: string | number) => {
    setGradeItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const deleteGradeItem = (id: string) => {
    setGradeItems(prev => prev.filter(item => item.id !== id));
  };

  const calculateGPA = () => {
    if (gradeItems.length === 0) return '0.0';
    let totalPoints = 0;
    let totalCredits = 0;
    gradeItems.forEach(item => {
      let points = 0;
      if (item.grade >= 90) points = 4.0;
      else if (item.grade >= 80) points = 3.0;
      else if (item.grade >= 70) points = 2.0;
      else if (item.grade >= 60) points = 1.0;
      totalPoints += points * item.credits;
      totalCredits += item.credits;
    });
    return totalCredits === 0 ? '0.0' : (totalPoints / totalCredits).toFixed(2);
  };

  const addTask = (
    title: string,
    status: TaskStatus,
    priority: TaskPriority,
    dueDate?: string,
    estimatedDuration?: number,
    subtasks?: { id: string; title: string; completed: boolean }[],
    category?: string,
    subCategory?: string
  ) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      status,
      priority,
      date: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`,
      dueDate,
      estimatedDuration,
      subtasks: subtasks && subtasks.length > 0 ? subtasks : [],
      category: category || 'Academic',
      subCategory: subCategory?.trim() || undefined,
      xpReward: priority === 'High' ? 200 : priority === 'Medium' ? 120 : 80
    };
    setTasks(prev => [newTask, ...prev]);
    setIsTaskModalOpen(false);
    addNotification(`New task added: ${title}`);
  };

  const addBrainDump = (content: string) => {
    const newDump: BrainDump = {
      id: Date.now().toString(),
      content,
      timestamp: Date.now()
    };
    setBrainDumps(prev => [newDump, ...prev]);
    addNotification('Thought captured!');
  };

  const deleteBrainDump = (id: string) => {
    setBrainDumps(prev => prev.filter(d => d.id !== id));
  };

  const addGrade = (grade: Omit<Grade, 'id'>) => {
    const newGrade: Grade = {
      id: Date.now().toString(),
      ...grade
    };
    setGrades(prev => [...prev, newGrade]);
    addNotification('Grade added');
  };

  const deleteGrade = (id: string) => {
    setGrades(prev => prev.filter(g => g.id !== id));
    addNotification('Grade deleted');
  };

  const addFocusItem = (title: string) => {
    const newItem: FocusItem = {
      id: Date.now().toString(),
      title,
      completed: false
    };
    setFocusItems(prev => [newItem, ...prev]);
    setIsFocusModalOpen(false);
    addNotification(`New focus item added: ${title}`);
  };

  const startFocusSession = (topic: string) => {
    // Attempt to match the topic to an existing subject
    const matchedSubject = subjects.find(s => topic.toLowerCase().includes(s.name.toLowerCase()));
    if (matchedSubject) {
      setActiveSubjectId(matchedSubject.id);
    } else {
      setActiveSubjectId('other');
    }

    if (!focusItems.find(i => i.title === topic)) {
      setFocusItems(prev => [{ id: Date.now().toString(), title: topic, completed: false }, ...prev]);
    }
    
    // Start pomodoro directly
        setIsFocusModalOpen(true);
    addNotification(`Focus session started: ${topic}`);
  };

  const addStudySession = (subjectId: string, duration: number, customDate?: string) => {
    const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
    const newSession: StudySession = {
      id: `session_${Date.now()}`,
      subjectId: subjectId || 'dfs',
      duration: Math.max(1, duration),
      date: customDate || todayStr,
      mode: 'work'
    };
    setStudySessions(prev => [newSession, ...prev]);
    gainXP(50);
    addNotification(`Logged ${duration}m focus session (+50 XP)`);
  };

  const addSubject = (name: string, resourceLink?: string) => {
    const colors = [
      'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      'bg-green-500/10 text-green-400 border-green-500/20',
      'bg-amber-500/10 text-amber-400 border-amber-500/20',
      'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      'bg-purple-500/10 text-purple-400 border-purple-500/20',
    ];
    const newSubject: Subject = {
      id: Date.now().toString(),
      name,
      chapters: [],
      color: colors[subjects.length % colors.length],
      resourceLink
    };
    setSubjects(prev => [...prev, newSubject]);
    setIsSubjectModalOpen(false);
    addNotification(`New subject added: ${name}`);
  };

  const updateSubject = (id: string, name: string, resourceLink?: string, certificate?: string) => {
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, name, resourceLink, certificate } : s));
    setIsEditSubjectModalOpen(false);
    setEditingSubject(null);
    addNotification(`Subject updated: ${name}`);
  };

  const addChapter = (subjectId: string, name: string) => {
    setSubjects(prev => prev.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          chapters: [...s.chapters, { id: Date.now().toString(), name, completed: false }]
        };
      }
      return s;
    }));
    setIsChapterModalOpen(false);
    addNotification(`New chapter added: ${name}`);
  };

  const toggleChapter = (subjectId: string, chapterId: string) => {
    setSubjects(prev => prev.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          chapters: s.chapters.map(c => c.id === chapterId ? { ...c, completed: !c.completed } : c)
        };
      }
      return s;
    }));
  };

  const deleteChapter = (subjectId: string, chapterId: string) => {
    setSubjects(prev => prev.map(s => {
      if (s.id === subjectId) {
        return {
          ...s,
          chapters: s.chapters.filter(c => c.id !== chapterId)
        };
      }
      return s;
    }));
    addNotification('Chapter deleted');
  };

  const addAssignment = (assignment: Omit<Assignment, 'id'>) => {
    const newAssignment: Assignment = {
      id: Date.now().toString(),
      ...assignment
    };
    setAssignments(prev => [...prev, newAssignment]);
    setIsAssignmentModalOpen(false);
    addNotification(`New assignment added: ${assignment.title}`);
  };

  const addExam = (title: string, subjectId: string, date: string) => {
    const newExam: Exam = {
      id: Date.now().toString(),
      title,
      subjectId,
      date,
      completed: false
    };
    setExams(prev => [...prev, newExam]);
    setIsExamModalOpen(false);
    addNotification(`New exam added: ${title}`);
  };

  const addCalendarEvent = (event: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
      id: Date.now().toString(),
      ...event
    };
    
    let revisionEvents: CalendarEvent[] = [];
    if (event.type === 'exam') {
      // Auto-generate revision schedule
      const examDate = new Date(event.date);
      const today = new Date();
      const daysUntil = Math.ceil((examDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
      
      if (daysUntil > 1) {
        // Generate up to 3 revision blocks
        const numBlocks = Math.min(3, Math.floor(daysUntil / 2));
        for (let i = 1; i <= numBlocks; i++) {
          const revDate = new Date(examDate);
          revDate.setDate(revDate.getDate() - (i * 2)); // spaced backwards by 2 days
          if (revDate >= today) {
            revisionEvents.push({
              id: Date.now().toString() + `-rev-${i}`,
              title: `Revise for ${event.title}`,
              date: revDate.toISOString().split('T')[0],
              type: 'revision',
              color: 'orange' // accent color for revisions
            });
          }
        }
      }
    }
    
    setCustomEvents(prev => [...prev, newEvent, ...revisionEvents]);
    
    if (revisionEvents.length > 0) {
      addNotification(`Event added, and ${revisionEvents.length} revision blocks automatically scheduled.`);
    } else {
      addNotification(`New event added: ${event.title}`);
    }
  };

  const deleteCalendarEvent = (id: string) => {
    setCustomEvents(prev => prev.filter(e => e.id !== id));
    addNotification('Event removed from planner');
  };

  const addTimetableEntry = (entry: Omit<TimetableEntry, 'id'>) => {
    const newEntry: TimetableEntry = {
      id: Date.now().toString(),
      ...entry
    };
    setTimetableEntries(prev => [...prev, newEntry]);
    addNotification(`Class added: ${entry.subject}`);
  };

  const deleteTimetableEntry = (id: string) => {
    setTimetableEntries(prev => prev.filter(e => e.id !== id));
    addNotification('Class removed from timetable');
  };

  const addScheduleItem = (item: Omit<ScheduleItem, 'id'>) => {
    const newItem = { ...item, id: Date.now().toString() };
    setScheduleItems(prev => [...prev, newItem]);
    addNotification(`Schedule item added: ${item.activity}`);
  };

  const deleteScheduleItem = (id: string) => {
    setScheduleItems(prev => prev.filter(item => item.id !== id));
    addNotification('Schedule item removed');
  };

  const updateScheduleItem = (updatedItem: ScheduleItem) => {
    setScheduleItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    addNotification('Schedule updated');
  };

  const addDeck = (deck: Omit<FlashcardDeck, 'id'>) => {
    const newDeck: FlashcardDeck = {
      id: Date.now().toString(),
      ...deck
    };
    setDecks(prev => [...prev, newDeck]);
    addNotification(`New deck created: ${deck.name}`);
  };

  const deleteDeck = (id: string) => {
    setDecks(prev => prev.filter(d => d.id !== id));
    addNotification('Deck deleted');
  };

  const updateDeck = (updatedDeck: FlashcardDeck) => {
    setDecks(prev => prev.map(d => d.id === updatedDeck.id ? updatedDeck : d));
  };

  const addNote = (note: Omit<Note, 'id'>) => {
    const newNote: Note = {
      id: Date.now().toString(),
      ...note
    };
    setNotes(prev => [newNote, ...prev]);
    addNotification('New note created');
  };

  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    addNotification('Note deleted');
  };

  const updateNote = (updatedNote: Note) => {
    setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
  };

  const toggleNote = (id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isPinned: !n.isPinned } : n));
  };

  const addTransaction = (txn: Omit<Transaction, 'id' | 'date'>) => {
    const newTxn: Transaction = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      ...txn
    };
    setTransactions(prev => [newTxn, ...prev]);
    addNotification(`Recorded ${txn.type}: ₹${txn.amount}`);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    addNotification('Transaction deleted');
  };

  const addPlacementApplication = (app: Omit<PlacementApplication, 'id'>) => {
    const newApp: PlacementApplication = {
      id: Date.now().toString(),
      ...app
    };
    setApplications(prev => [newApp, ...prev]);
    addNotification(`Added application: ${app.company}`);
  };

  const deletePlacementApplication = (id: string) => {
    setApplications(prev => prev.filter(a => a.id !== id));
    addNotification('Application removed');
  };

  const updatePlacementStatus = (id: string, status: ApplicationStatus) => {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    addNotification(`Status updated for application`);
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    addNotification('Task deleted');
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  const deleteSubject = (id: string) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    addNotification('Subject deleted');
  };

  const deleteFocusItem = (id: string) => {
    setFocusItems(prev => prev.filter(f => f.id !== id));
    addNotification('Focus item deleted');
  };

  const gainXP = (amount: number) => {
    setUserProfile(prev => {
      const newXP = (prev.xp || 0) + amount;
      const newLevel = Math.floor(newXP / 1000) + 1;
      if (newLevel > (prev.level || 0)) {
        toast.success(`LEVEL UP! You reached Level ${newLevel}`, {
          icon: '👑',
          description: "Focus Master rank increased!"
        });
      }
      return { ...prev, xp: newXP, level: newLevel };
    });
  };

  const cycleTaskStatus = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const statuses: TaskStatus[] = ['Not started', 'In progress', 'Urgent', 'Completed'];
        const currentIndex = statuses.indexOf(t.status);
        const nextIndex = (currentIndex + 1) % statuses.length;
        const nextStatus = statuses[nextIndex];
        
        if (nextStatus === 'Completed') {
          gainXP(100);
          toast.success("Task completed! +100 XP gained.");
        }

        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const aiContextData = useMemo(() => ({
    pendingTasks: (tasks || []).filter(t => t.status !== 'Completed').map(t => ({ title: t.title, priority: t.priority, dueDate: t.dueDate })),
    pendingAssignments: (assignments || []).filter(a => a.status !== 'Done').map(a => ({ title: a.title, subjectId: a.subjectId, dueDate: a.dueDate })),
    upcomingExams: (exams || []).filter(e => !e.completed).map(e => ({ title: e.title, subjectId: e.subjectId, date: e.date })),
    habits: (habits || []).map(h => ({ title: h.title, current: h.current, goal: h.goal })),
    todaySchedule: scheduleItems
  }), [tasks, assignments, exams, habits, scheduleItems]);

  const handleAIAssistantOpen = React.useCallback((open: boolean) => {
    setIsAIChatOpen(open);
    if (!open) setAutoStartVoice(false);
  }, []);

  const addNotification = (msg: string) => {
    setNotifications(prev => [msg, ...prev].slice(0, 5));
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n !== msg));
    }, 5000);
  };

  const filteredTasks = useMemo(() => {
    return (tasks || []).filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [tasks, searchQuery]);

  const weeklyProgress = useMemo(() => {
    const completed = (tasks || []).filter(t => t.status === 'Completed').length;
    const total = (tasks || []).length;
    return total === 0 ? 0 : Math.round((completed / total) * 100);
  }, [tasks]);

  const chartData = useMemo(() => {
    return subjects.map(s => {
      const completed = s.chapters.filter(c => c.completed).length;
      const total = s.chapters.length;
      return {
        name: s.name,
        percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
        color: s.color.split(' ')[1].replace('text-', '') // Extract color name
      };
    });
  }, [subjects]);

  const smartSuggestion = useMemo(() => {
    const hour = new Date().getHours();
    const pendingTasks = (tasks || []).filter(t => t.status !== 'Completed').length;
    const urgentTasks = (tasks || []).filter(t => t.priority === 'High' && t.status !== 'Completed').length;
    const morningHabits = (habits || []).filter(h => h.current < h.goal).length;

    if (activeWorkspace === 'business') {
      const overdueCount = (invoices || []).filter(i => i.status === 'Overdue').length;
      const lowStock = (inventory || []).filter(i => i.quantity <= i.minStock).length;
      if (overdueCount > 0) {
        return { title: "Billing Follow-Up", text: `${overdueCount} overdue invoice${overdueCount > 1 ? 's need' : ' needs'} a payment reminder today.`, icon: <Receipt className="text-amber-500" size={16} /> };
      }
      if (lowStock > 0) {
        return { title: "Restock Alert", text: `${lowStock} inventory SKU${lowStock > 1 ? 's are' : ' is'} below minimum stock level.`, icon: <Package className="text-amber-500" size={16} /> };
      }
      return { title: "Pipeline Momentum", text: `Review active client deals and clear ${pendingTasks} open operations task${pendingTasks === 1 ? '' : 's'}.`, icon: <Briefcase className="text-blue-500" size={16} /> };
    }

    if (activeWorkspace === 'company') {
      return {
        title: "Executive Focus",
        text: urgentTasks > 0
          ? `${urgentTasks} high-priority action item${urgentTasks > 1 ? 's' : ''} ready across company departments.`
          : "Check pending ERP approvals, HR payroll status, and quarterly sales reports.",
        icon: <Building2 className="text-indigo-500" size={16} />
      };
    }

    if (activeWorkspace === 'industrial') {
      const maintAlerts = (machines || []).filter(m => m.status === 'Maintenance' || m.status === 'Fault').length;
      const activeBatches = (workOrders || []).filter(w => w.status === 'In Production').length;
      if (maintAlerts > 0) {
        return { title: "Shop-Floor Alert", text: `${maintAlerts} machine${maintAlerts > 1 ? 's require' : ' requires'} maintenance attention on the plant floor.`, icon: <AlertTriangle className="text-amber-500" size={16} /> };
      }
      return { title: "Production Shift", text: `${activeBatches} active MES work order${activeBatches === 1 ? '' : 's'} running — verify ISO batch quality checks.`, icon: <Factory className="text-amber-500" size={16} /> };
    }

    if (activeWorkspace === 'personal') {
      if (morningHabits > 0 && hour < 14) {
        return { title: "Daily Rituals", text: `Keep your streak alive — ${morningHabits} daily habit${morningHabits === 1 ? '' : 's'} left today.`, icon: <Sun className="text-orange-500" size={16} /> };
      }
      return {
        title: hour >= 18 ? "Evening Wind-Down" : "Personal Clarity",
        text: pendingTasks > 0
          ? `${pendingTasks} personal task${pendingTasks === 1 ? '' : 's'} open. Knock out one quick win now.`
          : "All caught up — take time for reflection or a calm session in Zen Center.",
        icon: <Leaf className="text-emerald-500" size={16} />
      };
    }

    // Student workspace suggestions
    const dueAssignments = (assignments || []).filter(a => a.status !== 'Done').length;
    if (hour >= 5 && hour < 11) {
      if (dueAssignments > 0) return { title: "Morning Study Block", text: `Your focus is sharpest now — tackle one of your ${dueAssignments} pending assignments.`, icon: <Brain className="text-primary" size={16} /> };
      return { title: "Early Bird Focus", text: "Review your flashcards and plan your top 3 study wins for today.", icon: <Sun className="text-orange-500" size={16} /> };
    }
    if (hour >= 11 && hour < 17) {
      if (urgentTasks > 0) return { title: "High Priority Study", text: `You have ${urgentTasks} high-priority study task${urgentTasks === 1 ? '' : 's'} to finish before evening.`, icon: <AlertTriangle className="text-red-500" size={16} /> };
      return { title: "Afternoon Momentum", text: "Run a 25-minute Pomodoro block and lock in your lecture notes.", icon: <Timer className="text-blue-500" size={16} /> };
    }
    if (hour >= 17 && hour < 22) {
      if (pendingTasks > 3) return { title: "Evening Review", text: `${pendingTasks} tasks remaining — pick the easiest two to finish strong.`, icon: <Moon className="text-indigo-400" size={16} /> };
      return { title: "Memory Lock-In", text: "Spend 10 minutes reviewing today's lecture notes and flashcards.", icon: <BookOpen className="text-emerald-500" size={16} /> };
    }
    return { title: "Night Recovery", text: "Rest well — good sleep consolidates everything you studied today.", icon: <Moon className="text-slate-400" size={16} /> };
  }, [activeWorkspace, tasks, habits, assignments, invoices, inventory, machines, workOrders]);

  const audioRef = React.useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      if (isAudioPlaying) {
        audioRef.current.play().catch(() => setIsAudioPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isAudioPlaying]);

  // Remove the global 'now' that triggers app-wide re-renders

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

    
  const updateTimerPreset = (work: number, breakTime: number) => {
    setAppSettings(prev => ({ ...prev, pomodoroWork: work, pomodoroBreak: breakTime }));
    usePomodoroStore.getState().reset(work, breakTime);
    toast.success(`Timer set to ${work}/${breakTime} mins`);
  };

  const [pendingAIPrompt, setPendingAIPrompt] = useState<string | null>(null);
  const handlePendingPromptHandled = React.useCallback(() => {
    setPendingAIPrompt(null);
  }, []);

  const handleAICommand = async (e: React.FormEvent | string) => {
    if (typeof e !== 'string') e.preventDefault();
    const commandToProcess = (typeof e === 'string' ? e : aiCommand).trim();
    if (!commandToProcess || isAILoading) return;

    setAICommand('');
    setIsAIChatOpen(true);
    setPendingAIPrompt(commandToProcess);
  };

  const handleLocalActionImpl = (response: LocalEngineResponse) => {
    switch (response.actionIntent) {
      case 'ADD_TASK':
        addTask(response.actionData.title, 'Not started', response.actionData.priority || 'Medium', undefined);
        toast.success(`Locally added task: ${response.actionData.title}`);
        break;
      case 'ADD_TRANSACTION':
        addTransaction({
          title: response.actionData.title,
          amount: response.actionData.amount,
          type: response.actionData.type,
          category: response.actionData.category
        });
        toast.success(`Recorded ₹${response.actionData.amount} (${response.actionData.type})`);
        break;
      case 'ADD_ASSIGNMENT': {
        const sub = subjects.find(s => s.name.toLowerCase().includes(response.actionData.subjectName.toLowerCase()));
        if (sub) {
          addAssignment({
            title: response.actionData.title,
            subjectId: sub.id,
            dueDate: response.actionData.dueDate || new Date().toISOString().split('T')[0],
            type: 'Homework',
            status: 'Not started',
            priority: 'Medium'
          });
          toast.success(`Assignment added to ${sub.name}`);
        } else {
          toast.error(`Subject "${response.actionData.subjectName}" not found.`);
        }
        break;
      }
      case 'ADD_CHAPTER': {
        const sub = subjects.find(s => s.name.toLowerCase().includes(response.actionData.subjectName.toLowerCase()));
        if (sub) {
          addChapter(sub.id, response.actionData.name);
          toast.success(`Chapter added to ${sub.name}`);
        } else {
          toast.error(`Subject "${response.actionData.subjectName}" not found.`);
        }
        break;
      }
      case 'SET_TIMER':
        const dur = response.actionData.duration || 25;
        usePomodoroStore.getState().setPomodoro(prev => ({ 
          ...prev, 
          time: dur * 60,
          isActive: true 
        }));
        toast.success(`Timer started: ${dur} minutes`);
        break;
      case 'SET_TIMER_PRESET':
        updateTimerPreset(response.actionData.work, response.actionData.break);
        break;
      case 'TOGGLE_TIMER':
        usePomodoroStore.getState().toggle();
        toast.info(usePomodoroStore.getState().isActive ? "Timer paused." : "Timer started.");
        break;
      case 'STOP_TIMER':
        usePomodoroStore.getState().reset(appSettings.pomodoroWork, appSettings.pomodoroBreak);
        toast.info("Timer reset.");
        break;
      case 'SCHEDULE_EXAM':
        addExam(response.actionData.title, response.actionData.subject || 'General', response.actionData.date);
        setActiveTab('Exam Tracker');
        toast.info("Exam scheduled successfully!");
        break;
      case 'NAVIGATE_TAB':
        setActiveTab(response.actionData.tabName);
        break;
      case 'SUMMARIZE':
        toast.success(`Project Summary Logged!`, {
          description: `Topic: ${response.actionData.topic} | Deadline: ${response.actionData.deadline} | Priority: ${response.actionData.importance}`
        });
        
        let priority: 'Low' | 'Medium' | 'High' = 'Medium';
        if (response.actionData.importance && typeof response.actionData.importance === 'string') {
          const imp = response.actionData.importance.toLowerCase();
          if (imp.includes('high')) priority = 'High';
          if (imp.includes('low')) priority = 'Low';
        }

        addTask(
          `Summary Project: ${response.actionData.topic}`,
          'Not started',
          priority,
          response.actionData.deadline
        );
        break;
      case 'CREATE_FLASHCARDS': {
        const { deckTitle, subject, cards } = response.actionData;
        const mappedCards = cards.map((c: any) => ({
          id: `card_${Math.random()}`,
          front: c.front,
          back: c.back,
          reviewDate: new Date().toISOString(),
          interval: 1,
          easeFactor: 2.5
        }));
        
        addDeck({
          name: deckTitle,
          subjectId: subject || 'General',
          cards: mappedCards,
          color: '#6366f1'
        });
        
        toast.success(`Generated flashcard deck: ${deckTitle}`);
        setActiveTab('Flashcards');
        break;
      }
      case 'SOLVE_PROBLEMS':
        setActiveTab('Insights');
        toast.info("Analyzing your life metrics...", {
          description: "Relocating you to the Insights Hub for detailed solutions."
        });
        break;
      case 'OPEN_CAREER_HUB':
        setActiveTab('Career Hub');
        toast.success("Career Intelligence Engine active.");
        break;
      case 'ADD_NOTE':
        addNote({
          title: response.actionData.title,
          content: response.actionData.content,
          date: new Date().toISOString(),
          tags: ['AI-Generated']
        });
        toast.success(`Locally saved note: ${response.actionData.title}`);
        break;
      case 'DELETE_TASK': {
        const taskToDelete = tasks.find(t => t.title.toLowerCase().includes(response.actionData.title.toLowerCase()));
        if (taskToDelete) {
          deleteTask(taskToDelete.id);
          toast.success(`Task "${taskToDelete.title}" removed.`);
        } else {
          toast.error(`Task "${response.actionData.title}" not found.`);
        }
        break;
      }
      case 'DELETE_ASSIGNMENT': {
        const assignmentToDelete = assignments.find(a => a.title.toLowerCase().includes(response.actionData.title.toLowerCase()));
        if (assignmentToDelete) {
          deleteAssignment(assignmentToDelete.id);
          toast.success(`Assignment "${assignmentToDelete.title}" removed.`);
        } else {
          toast.error(`Assignment "${response.actionData.title}" not found.`);
        }
        break;
      }
      case 'UPDATE_HABIT': {
        const habit = habits.find(h => h.title.toLowerCase().includes(response.actionData.habitName.toLowerCase()));
        if (habit) {
          updateHabitProgress(habit.id, response.actionData.increment || 1);
          toast.success(`Updated progress for ${habit.title}!`);
        } else {
          toast.error(`Habit "${response.actionData.habitName}" not found.`);
        }
        break;
      }
    }
  };

  const handleLocalActionRef = React.useRef(handleLocalActionImpl);
  React.useEffect(() => {
    handleLocalActionRef.current = handleLocalActionImpl;
  });
  const handleLocalAction = React.useCallback((response: LocalEngineResponse) => {
    handleLocalActionRef.current(response);
  }, []);

  useEffect(() => {
    if (!usePomodoroStore.getState().isActive) {
          }
  }, [appSettings.pomodoroWork, appSettings.pomodoroBreak]);

  const activeWorkspaceMeta = {
    student: { person: 'Student', label: 'Student OS', sub: 'Courses, exams & focus', icon: GraduationCap, badge: 'bg-emerald-600' },
    business: { person: 'Business Owner', label: 'Business OS', sub: 'Clients, billing & stock', icon: Briefcase, badge: 'bg-blue-600' },
    company: { person: 'Company Leader', label: 'Company & ERP', sub: '12-module enterprise ERP', icon: Building2, badge: 'bg-indigo-600' },
    industrial: { person: 'Plant Manager', label: 'Industrial Plant', sub: 'MES, OEE & quality', icon: Factory, badge: 'bg-amber-600' },
    personal: { person: 'Individual', label: 'Personal Life', sub: 'Habits, notes & wallet', icon: User, badge: 'bg-violet-600' },
  }[activeWorkspace];

  const ActiveWsIcon = activeWorkspaceMeta.icon;

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-4 bg-background/90 backdrop-blur-xl">
      {/* Compact Brand Row + Command Palette Trigger */}
      <div className="flex items-center justify-between px-4 mb-3">
        <button
          type="button"
          onClick={() => { setActiveTab('Dashboard'); setIsSidebarOpen(false); }}
          className="flex items-center gap-2.5 group"
        >
          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-sm", ACCENT_THEMES[appSettings.accentColor]?.bg || 'bg-emerald-600')}>
            <Target size={17} strokeWidth={2.5} />
          </div>
          <div className="text-left">
            <h1 className="text-base font-extrabold tracking-tight leading-none">ONE Focus</h1>
            <span className="text-[10px] font-medium text-muted-foreground">Organized by Person</span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setIsCommandPaletteOpen(true)}
          title="Quick Search & Commands (⌘K)"
          className="h-8 px-2 rounded-lg border border-border/70 bg-muted/40 hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 text-[11px] font-medium"
        >
          <Search size={13} />
          <kbd className="font-mono text-[10px]">⌘K</kbd>
        </button>
      </div>

      {/* Single Unified Person / Role Switcher */}
      <div className="px-3 mb-3">
        <Popover>
          <PopoverTrigger className="w-full text-left bg-transparent border-0 p-0 cursor-pointer">
            <div className="w-full p-2.5 rounded-xl bg-muted/40 border border-border/70 hover:border-primary/40 hover:bg-muted/70 transition-all flex items-center gap-2.5">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0", activeWorkspaceMeta.badge)}>
                <ActiveWsIcon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate leading-tight">{activeWorkspaceMeta.person}</p>
                <p className="text-[11px] text-muted-foreground truncate leading-tight mt-0.5">{activeWorkspaceMeta.label} · {activeWorkspaceMeta.sub}</p>
              </div>
              <ChevronsUpDown size={14} className="text-muted-foreground shrink-0" />
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-2 rounded-xl border-border/70 ml-3 shadow-xl">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 pt-1 pb-1">Who are you? (Switch Role)</p>
              {(
                [
                  { id: 'student', person: 'Student', sub: 'Courses, exams & study', icon: GraduationCap, badge: 'bg-emerald-600' },
                  { id: 'business', person: 'Business Owner', sub: 'Clients, invoices & stock', icon: Briefcase, badge: 'bg-blue-600' },
                  { id: 'company', person: 'Company Leader', sub: '12-module ERP & RBAC', icon: Building2, badge: 'bg-indigo-600' },
                  { id: 'industrial', person: 'Plant Manager', sub: 'Shop floor MES & OEE', icon: Factory, badge: 'bg-amber-600' },
                  { id: 'personal', person: 'Individual', sub: 'Habits, notes & finance', icon: User, badge: 'bg-violet-600' },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const isSelected = activeWorkspace === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSwitchWorkspace(m.id, 'Dashboard')}
                    className={cn(
                      "w-full flex items-center gap-2.5 p-2 rounded-lg text-left transition-colors",
                      isSelected ? "bg-accent text-foreground" : "hover:bg-muted text-foreground/90"
                    )}
                  >
                    <div className={cn("w-7 h-7 rounded-md flex items-center justify-center text-white shrink-0", m.badge)}>
                      <Icon size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate leading-tight">{m.person}</p>
                      <p className="text-[10px] text-muted-foreground truncate leading-tight mt-0.5">{m.sub}</p>
                    </div>
                    {isSelected && <CheckCircle2 size={14} className="text-primary shrink-0" />}
                  </button>
                );
              })}

              <div className="pt-1.5 mt-1.5 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('Workspaces');
                    setIsSidebarOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors",
                    activeTab === 'Workspaces' ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <LayoutGrid size={14} />
                    Explore All Roles &amp; Tools
                  </span>
                  <ChevronRight size={13} />
                </button>
              </div>

              <div className="pt-1.5 mt-1.5 border-t border-border/60 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 pt-0.5">Profiles</p>
                {focusProfiles.map(profile => (
                  <div
                    key={profile.id}
                    onClick={() => {
                      if (activeProfileId !== profile.id) {
                        setActiveProfileId(profile.id);
                        window.location.reload();
                      } else {
                        setIsProfileModalOpen(true);
                      }
                    }}
                    className={cn(
                      "flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer transition-colors",
                      activeProfileId === profile.id ? "bg-accent" : "hover:bg-muted"
                    )}
                  >
                    <div className={cn("w-6 h-6 rounded-md overflow-hidden flex items-center justify-center text-white shrink-0", ACCENT_THEMES[profile.color || 'green']?.bg || 'bg-emerald-500')}>
                      {profile.photo ? (
                        <img src={profile.photo} className="w-full h-full object-cover" />
                      ) : (
                        profile.icon === 'User' ? <User size={12} /> : <GraduationCap size={12} />
                      )}
                    </div>
                    <span className="text-xs font-semibold truncate flex-1">{profile.name}</span>
                    {profile.id !== 'default' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Delete "${profile.name}" and all its data? This is permanent.`)) {
                            setFocusProfiles(prev => prev.filter(p => p.id !== profile.id));
                            if (activeProfileId === profile.id) {
                              setActiveProfileId('default');
                              window.location.reload();
                            }
                          }
                        }}
                        className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:bg-destructive/15 hover:text-destructive transition-colors shrink-0"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                    {activeProfileId === profile.id && <CheckCircle2 size={13} className="text-primary shrink-0" />}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const newId = 'profile_' + Date.now();
                    setFocusProfiles(prev => [...prev, { id: newId, name: 'New Profile', icon: 'User', color: 'blue' }]);
                    setActiveProfileId(newId);
                    window.location.reload();
                  }}
                  className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors text-xs font-semibold"
                >
                  <Plus size={13} />
                  <span>Create Profile</span>
                </button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <ScrollArea className="flex-1 px-3 min-h-0">
        <div className="space-y-4 pb-3">
          {activeWorkspace === 'student' && (
            <>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Core</p>
                <div className="space-y-1">
                  <SidebarLink icon={LayoutDashboard} label="Dashboard" active={activeTab === 'Dashboard'} onClick={() => { setActiveTab('Dashboard'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={CalendarIcon} label="Academic Planner" active={activeTab === 'Academic Planner'} onClick={() => { setActiveTab('Academic Planner'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Mail} label="Campus Inbox" active={activeTab === 'Inbox'} onClick={() => { setActiveTab('Inbox'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={mails.filter(m => !m.read).length || undefined} />
                  <SidebarLink icon={ListTodo} label="Study Tasks" active={activeTab === 'To Do List'} onClick={() => { setActiveTab('To Do List'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Courses &amp; Study</p>
                <div className="space-y-1">
                  <SidebarLink icon={BookOpen} label="Academic Tools" active={activeTab === 'Academic Tools'} onClick={() => { setActiveTab('Academic Tools'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={ClipboardList} label="Assignments" active={activeTab === 'Assignment Tracker'} onClick={() => { setActiveTab('Assignment Tracker'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={GraduationCap} label="Coursework" active={activeTab === 'My Courses'} onClick={() => { setActiveTab('My Courses'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Clock} label="Exam Tracker" active={activeTab === 'Exam Tracker'} onClick={() => { setActiveTab('Exam Tracker'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Brain} label="Flashcards" active={activeTab === 'Flashcards'} onClick={() => { setActiveTab('Flashcards'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Book} label="Lecture Notes" active={activeTab === 'Lecture Notes'} onClick={() => { setActiveTab('Lecture Notes'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Campus &amp; Career</p>
                <div className="space-y-1">
                  <SidebarLink icon={TrendingUp} label="Career Hub" active={activeTab === 'Career Hub'} onClick={() => { setActiveTab('Career Hub'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Users} label="Collab Study" active={activeTab === 'Collab Study'} onClick={() => { setActiveTab('Collab Study'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={FileText} label="Shared Pad" active={activeTab === 'Shared Pad'} onClick={() => { setActiveTab('Shared Pad'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Wallet} label="Student Wallet" active={activeTab === 'Finance'} onClick={() => { setActiveTab('Finance'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>
            </>
          )}

          {activeWorkspace === 'business' && (
            <>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Core</p>
                <div className="space-y-1">
                  <SidebarLink icon={LayoutDashboard} label="Dashboard" active={activeTab === 'Dashboard'} onClick={() => { setActiveTab('Dashboard'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Mail} label="Business Inbox" active={activeTab === 'Inbox'} onClick={() => { setActiveTab('Inbox'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={mails.filter(m => !m.read).length || undefined} />
                  <SidebarLink icon={ListTodo} label="Operations Tasks" active={activeTab === 'To Do List'} onClick={() => { setActiveTab('To Do List'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={CalendarIcon} label="Schedule" active={activeTab === 'Academic Planner'} onClick={() => { setActiveTab('Academic Planner'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Clients &amp; Billing</p>
                <div className="space-y-1">
                  <SidebarLink icon={ShieldCheck} label="Client Portal" active={activeTab === 'Client Portal'} onClick={() => { setActiveTab('Client Portal'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Building2} label="Clients & CRM" active={activeTab === 'Clients & CRM'} onClick={() => { setActiveTab('Clients & CRM'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Receipt} label="Invoices & Billing" active={activeTab === 'Invoices & Billing'} onClick={() => { setActiveTab('Invoices & Billing'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={invoices.filter(i => i.status === 'Overdue').length || undefined} />
                  <SidebarLink icon={FolderGit2} label="Projects" active={activeTab === 'Projects'} onClick={() => { setActiveTab('Projects'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Operations</p>
                <div className="space-y-1">
                  <SidebarLink icon={Wallet} label="Business Finance" active={activeTab === 'Finance'} onClick={() => { setActiveTab('Finance'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Package} label="Inventory & Stock" active={activeTab === 'Inventory & Assets'} onClick={() => { setActiveTab('Inventory & Assets'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={inventory.filter(i => i.quantity <= i.minStock).length || undefined} />
                  <SidebarLink icon={ClipboardCheck} label="Team & SOPs" active={activeTab === 'Team & SOPs'} onClick={() => { setActiveTab('Team & SOPs'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>
            </>
          )}

          {activeWorkspace === 'company' && (
            <>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Corporate Platform</p>
                <div className="space-y-1">
                  <SidebarLink icon={LayoutDashboard} label="Executive Dashboard" active={activeTab === 'Dashboard'} onClick={() => { setActiveTab('Dashboard'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Globe} label="12-Module ERP Suite" active={activeTab === 'Enterprise ERP Suite'} onClick={() => { setActiveTab('Enterprise ERP Suite'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={12} />
                  <SidebarLink icon={Briefcase} label="ONE Business OS" active={activeTab === 'ONE Business OS'} onClick={() => { setActiveTab('ONE Business OS'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">ERP Departments</p>
                <div className="space-y-1">
                  <SidebarLink icon={FileText} label="Document Vault (DMS)" active={activeTab === 'Document Management'} onClick={() => { setActiveTab('Document Management'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Lock} label="ERP Admin & RBAC" active={activeTab === 'ERP Admin & RBAC'} onClick={() => { setActiveTab('ERP Admin & RBAC'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Users} label="HR & Payroll" active={activeTab === 'HR & Payroll'} onClick={() => { setActiveTab('HR & Payroll'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Megaphone} label="Marketing" active={activeTab === 'Marketing & Campaigns'} onClick={() => { setActiveTab('Marketing & Campaigns'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Truck} label="Purchase & Vendors" active={activeTab === 'Purchase & Vendors'} onClick={() => { setActiveTab('Purchase & Vendors'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={ShoppingCart} label="Sales & Quotations" active={activeTab === 'Sales & Quotations'} onClick={() => { setActiveTab('Sales & Quotations'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={LifeBuoy} label="Support & Helpdesk" active={activeTab === 'Support & Helpdesk'} onClick={() => { setActiveTab('Support & Helpdesk'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Finance &amp; Analytics</p>
                <div className="space-y-1">
                  <SidebarLink icon={Wallet} label="Corporate Finance" active={activeTab === 'Finance'} onClick={() => { setActiveTab('Finance'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Sparkles} label="Executive Analytics" active={activeTab === 'Insights'} onClick={() => { setActiveTab('Insights'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>
            </>
          )}

          {activeWorkspace === 'industrial' && (
            <>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Shop Floor &amp; MES</p>
                <div className="space-y-1">
                  <SidebarLink icon={LayoutDashboard} label="Plant Dashboard" active={activeTab === 'Dashboard'} onClick={() => { setActiveTab('Dashboard'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Cpu} label="Machine OEE" active={activeTab === 'Plant & Machine OEE'} onClick={() => { setActiveTab('Plant & Machine OEE'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={machines.filter(m => m.status === 'Maintenance' || m.status === 'Fault').length || undefined} />
                  <SidebarLink icon={Factory} label="Production & MES" active={activeTab === 'Production & MES'} onClick={() => { setActiveTab('Production & MES'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={workOrders.filter(w => w.status === 'In Production').length || undefined} />
                  <SidebarLink icon={ShieldCheck} label="Quality Control" active={activeTab === 'Quality Control'} onClick={() => { setActiveTab('Quality Control'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Database} label="Scale & Bulk Engine" active={activeTab === 'Scale & Bulk Engine'} onClick={() => { setActiveTab('Scale & Bulk Engine'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Plant Resources</p>
                <div className="space-y-1">
                  <SidebarLink icon={ClipboardCheck} label="Operators & SOPs" active={activeTab === 'Team & SOPs'} onClick={() => { setActiveTab('Team & SOPs'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={CalendarIcon} label="Shift Schedule" active={activeTab === 'Academic Planner'} onClick={() => { setActiveTab('Academic Planner'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={ListTodo} label="Shift Tasks" active={activeTab === 'To Do List'} onClick={() => { setActiveTab('To Do List'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Package} label="Spare Parts Stock" active={activeTab === 'Inventory & Assets'} onClick={() => { setActiveTab('Inventory & Assets'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={inventory.filter(i => i.quantity <= i.minStock).length || undefined} />
                  <SidebarLink icon={Truck} label="Suppliers & POs" active={activeTab === 'Purchase & Vendors'} onClick={() => { setActiveTab('Purchase & Vendors'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>
            </>
          )}

          {activeWorkspace === 'personal' && (
            <>
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Daily Focus</p>
                <div className="space-y-1">
                  <SidebarLink icon={LayoutDashboard} label="Personal Dashboard" active={activeTab === 'Dashboard'} onClick={() => { setActiveTab('Dashboard'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={CalendarIcon} label="Daily Planner" active={activeTab === 'Academic Planner'} onClick={() => { setActiveTab('Academic Planner'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Target} label="Habit Tracker" active={activeTab === 'Habit Tracker'} onClick={() => { setActiveTab('Habit Tracker'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={ListTodo} label="To Do List" active={activeTab === 'To Do List'} onClick={() => { setActiveTab('To Do List'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-4 mb-3">Mind &amp; Money</p>
                <div className="space-y-1">
                  <SidebarLink icon={Mail} label="Inbox" active={activeTab === 'Inbox'} onClick={() => { setActiveTab('Inbox'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} badge={mails.filter(m => !m.read).length || undefined} />
                  <SidebarLink icon={Sparkles} label="Insights" active={activeTab === 'Insights'} onClick={() => { setActiveTab('Insights'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Book} label="Notes & Journal" active={activeTab === 'Lecture Notes'} onClick={() => { setActiveTab('Lecture Notes'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Wallet} label="Personal Finance" active={activeTab === 'Finance'} onClick={() => { setActiveTab('Finance'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                  <SidebarLink icon={Leaf} label="Zen Center" active={activeTab === 'Zen Center'} onClick={() => { setActiveTab('Zen Center'); setIsSidebarOpen(false); }} theme={theme} accentColor={appSettings.accentColor} />
                </div>
              </div>
            </>
          )}
        </div>
      </ScrollArea>

      <div className="px-3 mt-auto pt-3 border-t border-border space-y-1">
        <SidebarLink
          icon={Download}
          label="Desktop & Mobile App"
          active={false}
          onClick={() => { setIsCrossPlatformModalOpen(true); setIsSidebarOpen(false); }}
          theme={theme}
          accentColor={appSettings.accentColor}
        />
        <SidebarLink
          icon={SettingsIcon}
          label="Settings"
          active={activeTab === 'Settings'}
          onClick={() => { setActiveTab('Settings'); setIsSidebarOpen(false); }}
          theme={theme}
          accentColor={appSettings.accentColor}
        />

        {(activeWorkspace === 'student' || activeWorkspace === 'personal') && (
          <div className="mt-2 p-3 rounded-xl bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Weekly Goal</p>
              <span className="text-xs font-mono font-bold tabular-nums">{weeklyProgress}%</span>
            </div>
            <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${weeklyProgress}%` }}
                className={cn("h-full", ACCENT_THEMES[appSettings.accentColor]?.bg || 'bg-emerald-500')}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (isAdminDashboardOpen && userProfile?.isAdmin) {
    return <React.Suspense fallback={<div className="flex h-screen w-screen items-center justify-center bg-background"><div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" /></div>}><AdminDashboard onLogout={() => setIsAdminDashboardOpen(false)} /></React.Suspense>;
  }

  return (
    <div className={cn(
      "h-[100dvh] transition-colors duration-300 flex overflow-hidden relative",
      "bg-background text-foreground"
    )}>
      <div className="absolute inset-0 bg-background z-0" />
      
      {systemAnnouncement && (
        <div className="absolute top-0 left-0 w-full bg-primary text-primary-foreground py-2 px-10 text-center text-sm font-medium z-[200] flex justify-center items-center shadow-lg group">
           <Megaphone size={16} className="mr-2" />
           {systemAnnouncement}
           <button 
             className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-black/20 dark:hover:bg-white/20 rounded-full transition-colors"
             onClick={() => setSystemAnnouncement("")}
           >
             <X size={16} />
           </button>
        </div>
      )}
      
      {/* Desktop Sidebar */}
      <>
        {appSettings.autoHideToolbar && (
            <div 
              className="fixed left-0 top-0 bottom-0 w-2 z-[100]"
              onMouseEnter={() => setIsSidebarHovered(true)}
            />
          )}
          <aside 
            onMouseEnter={() => setIsSidebarHovered(true)}
            onMouseLeave={() => setIsSidebarHovered(false)}
            className={cn(
              "hidden lg:flex h-full border-r border-border bg-card flex-col shrink-0 transition-all duration-300 ease-in-out z-40 overflow-hidden",
              appSettings.autoHideToolbar 
                ? (isSidebarHovered ? "w-72 opacity-100" : "w-12 opacity-50")
                : "w-72 opacity-100"
            )}
          >
            <div className={cn(
              "w-72 flex flex-col h-full transition-opacity duration-300",
              appSettings.autoHideToolbar && !isSidebarHovered && "opacity-0 pointer-events-none"
            )}>
              {SidebarContent()}
            </div>
            {appSettings.autoHideToolbar && !isSidebarHovered && (
                <div className="absolute inset-y-0 left-0 w-12 flex flex-col items-center py-6 gap-6">
                    <Target size={20} className="text-primary opacity-50" />
                    <div className="w-8 h-8 rounded-full bg-muted/50" />
                </div>
            )}
          </aside>
        </>

      {/* Main Content */}
      <main className={cn(
        "flex-1 min-w-0 overflow-y-auto overflow-x-hidden relative z-10 custom-scrollbar",
        "pb-24 lg:pb-8",
        "p-4 md:p-8"
      )}>
        
        {/* Header */}
        <div className="relative">
          {appSettings.autoHideHeader && (
            <div 
              className="fixed top-0 left-0 right-0 h-2 z-[100]"
              onMouseEnter={() => setIsHeaderHovered(true)}
            />
          )}
          <header
            onMouseEnter={() => setIsHeaderHovered(true)}
            onMouseLeave={() => setIsHeaderHovered(false)}
            className={cn(
              "flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/60 relative z-20 transition-all duration-300 ease-in-out",
              appSettings.autoHideHeader
                ? (isHeaderHovered ? "opacity-100 translate-y-0 mb-6 h-auto" : "opacity-0 -translate-y-full mb-0 h-0 pointer-events-none")
                : "mb-6"
            )}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
                <SheetTrigger render={
                  <Button variant="outline" size="icon" className="lg:hidden rounded-xl h-9 w-9 shrink-0">
                    <Menu size={18} />
                  </Button>
                } />
                <SheetContent side="left" className="p-0 w-72 h-full flex flex-col">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Navigation Menu</SheetTitle>
                  </SheetHeader>
                  {SidebarContent()}
                </SheetContent>
              </Sheet>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => setActiveTab('Workspaces')}
                    className="font-semibold hover:text-foreground transition-colors whitespace-nowrap"
                  >
                    {workspaceLabels[activeWorkspace]}
                  </button>
                  <span aria-hidden="true">/</span>
                  <span className="text-foreground/80 font-medium truncate">{activeTab}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-0.5">
                  <h2 className="text-xl md:text-2xl font-bold font-display tracking-tight text-foreground truncate">
                    {activeTab}
                  </h2>
                  <PomodoroEngine appSettings={appSettings} activeSubjectId={activeSubjectId} setStudySessions={setStudySessions} gainXP={gainXP} addNotification={addNotification} />
                  <HeaderClock />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <form onSubmit={handleAICommand} className="relative hidden xl:block group">
                <Bot className={cn(
                  "absolute left-3 top-1/2 -translate-y-1/2 transition-colors",
                  isAILoading ? "text-primary animate-pulse" : "text-muted-foreground"
                )} size={15} />
                <Input
                  placeholder="Ask AI or run a command..."
                  value={aiCommand}
                  onChange={(e) => setAICommand(e.target.value)}
                  disabled={isAILoading}
                  className="w-72 pl-9 pr-14 h-9 rounded-xl bg-card border-border text-xs focus-visible:ring-primary/20"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={toggleVoiceAssistant}
                    className={cn(
                      "h-6 w-6 rounded-lg hover:bg-primary/10 transition-all",
                      isListening ? "text-primary bg-primary/20 animate-pulse" : "text-muted-foreground"
                    )}
                  >
                    <Mic size={13} />
                  </Button>
                  {isAILoading && <Loader2 size={13} className="animate-spin text-primary" />}
                </div>
              </form>

              {isInstallable && !isInstalled && (
                <Button
                  onClick={installPWA}
                  className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 px-3 h-9 font-semibold text-xs whitespace-nowrap"
                >
                  <Sparkles size={13} />
                  <span>Install</span>
                </Button>
              )}

              <Button
                onClick={() => setIsTaskModalOpen(true)}
                className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-1.5 px-3 sm:px-3.5 h-9 text-xs font-semibold whitespace-nowrap"
              >
                <Plus size={14} /> <span className="hidden sm:inline">Quick Add</span>
              </Button>

              {userProfile.isAdmin && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAdminDashboardOpen(true)}
                  className="h-9 rounded-xl px-3 text-xs font-semibold border-indigo-500/30 text-indigo-500 hover:bg-indigo-500/10 hidden md:flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ShieldCheck size={14} /> Admin
                </Button>
              )}

              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                className="flex items-center gap-2 pl-1 pr-2.5 h-9 rounded-xl bg-card border border-border hover:border-primary/40 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg overflow-hidden border border-border shrink-0">
                  <img
                    src={userProfile.photo}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="hidden sm:flex flex-col items-start leading-none">
                  <span className="text-xs font-semibold">{userProfile.name || 'Account'}</span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">
                    {userProfile.isAdmin ? 'Admin' : userProfile.plan || 'Pro'}
                  </span>
                </div>
              </button>
            </div>
          </header>
      </div>

      <AnimatePresence mode="wait">
      <motion.div
         key={activeTab}
         initial={{ opacity: 0, y: 15 }}
         animate={{ opacity: 1, y: 0 }}
         exit={{ opacity: 0, y: -15 }}
         transition={{ type: "spring", stiffness: 300, damping: 25 }}
         className="pb-12"
      >
        
        <React.Suspense fallback={<div className="flex flex-col items-center justify-center h-full min-h-[60vh] animate-in fade-in duration-500"><div className="w-16 h-16 rounded-3xl bg-primary/20 flex items-center justify-center mb-6 shadow-2xl shadow-primary/20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div><span className="text-xs font-black text-muted-foreground uppercase tracking-[0.3em]">Loading Module</span></div>}>
      {activeTab === 'Workspaces' ? (
          <WorkspaceHub
            activeWorkspace={activeWorkspace}
            onSelectWorkspace={handleSwitchWorkspace}
          />
        ) : activeTab === 'Dashboard' ? (
          <Dashboard 
            updateTimerPreset={updateTimerPreset}
            setIsFocusModalOpen={setIsFocusModalOpen}
            setIsSummaryModalOpen={setIsSummaryModalOpen}
            setDailySummary={setDailySummary}
            focusItems={focusItems}
            toggleFocus={toggleFocus}
            deleteFocusItem={deleteFocusItem}
            filteredTasks={filteredTasks}
            assignments={assignments}
            subjects={subjects}
            handleSpeak={handleSpeak}
            cycleTaskStatus={cycleTaskStatus}
            deleteTask={deleteTask}
            updateTask={updateTask}
            setIsTaskModalOpen={setIsTaskModalOpen}
            habits={habits}
            habitLogs={habitLogs}
            updateHabit={updateHabitProgress}
            brainDumps={brainDumps}
            addBrainDump={addBrainDump}
            deleteBrainDump={deleteBrainDump}
            addTask={addTask}
            searchQuery={searchQuery}
            formatTime={formatTime}
            calendarEvents={calendarEvents}
            scheduleItems={scheduleItems}
            transactions={transactions}
            studySessions={studySessions}
            userProfile={userProfile}
            
            theme={theme}
            accentColor={appSettings.accentColor}
            smartSuggestion={smartSuggestion}
            toggleVoiceAssistant={toggleVoiceAssistant}
            isListening={isListening}
            setActiveTab={setActiveTab}
            addTransaction={addTransaction}
            addHabit={addHabit}
            appSettings={appSettings}
            decks={decks}
            startFocusSession={startFocusSession}
            notes={notes}
            addNote={addNote}
            addStudySession={addStudySession}
            exams={exams}
            workspaceMode={activeWorkspace}
            setWorkspaceMode={(mode) => handleSwitchWorkspace(mode, 'Dashboard')}
            workOrders={workOrders}
            machines={machines}
            qaLogs={qaLogs}
            clients={clients}
            invoices={invoices}
            inventory={inventory}
            team={team}
            sops={sops}
          />
        ) : activeTab === 'Client Portal' ? (
          <ClientPortalView
            clients={clients}
            projects={projects}
            setProjects={setProjects}
            invoices={invoices}
            setInvoices={setInvoices}
            messages={clientMessages}
            setMessages={setClientMessages}
            preselectedClientId={selectedPortalClientId}
            isStandaloneCustomerSession={currentUser?.role === 'client'}
            onExitStandaloneSession={onLogout}
            onAddTransaction={addTransaction}
            onAddTask={addTask}
          />
        ) : activeTab === 'ONE Business OS' ? (
          <OneBusinessOSBlueprint
            clients={clients}
            setClients={setClients}
            invoices={invoices}
            setInvoices={setInvoices}
            inventory={inventory}
            setInventory={setInventory}
            team={team}
            projects={projects}
            transactions={transactions}
            onAddTransaction={addTransaction}
            onAddTask={addTask}
            onNavigateTab={setActiveTab}
          />
        ) : activeTab === 'Enterprise ERP Suite' || activeTab === 'HR & Payroll' || activeTab === 'Sales & Quotations' || activeTab === 'Purchase & Vendors' || activeTab === 'Marketing & Campaigns' || activeTab === 'Support & Helpdesk' || activeTab === 'Document Management' || activeTab === 'ERP Admin & RBAC' ? (
          <EnterpriseERPSuite
            showModuleTabs={activeTab === 'Enterprise ERP Suite'}
            initialModule={
              activeTab === 'HR & Payroll'
                ? 'hr'
                : activeTab === 'Sales & Quotations'
                ? 'sales'
                : activeTab === 'Purchase & Vendors'
                ? 'purchase'
                : activeTab === 'Marketing & Campaigns'
                ? 'marketing'
                : activeTab === 'Support & Helpdesk'
                ? 'support'
                : activeTab === 'Document Management'
                ? 'documents'
                : activeTab === 'ERP Admin & RBAC'
                ? 'admin'
                : 'analytics'
            }
            currentUser={currentUser}
            clients={clients}
            setClients={setClients}
            invoices={invoices}
            setInvoices={setInvoices}
            inventory={inventory}
            setInventory={setInventory}
            team={team}
            setTeam={setTeam}
            projects={projects}
            setProjects={setProjects}
            transactions={transactions}
            onAddTransaction={addTransaction}
            budgets={budgets}
            onAddTask={addTask}
            onNavigateTab={setActiveTab}
          />
        ) : activeTab === 'Production & MES' || activeTab === 'Plant & Machine OEE' || activeTab === 'Quality Control' || activeTab === 'Scale & Bulk Engine' || activeTab === 'Clients & CRM' || activeTab === 'Invoices & Billing' || activeTab === 'Inventory & Assets' || activeTab === 'Team & SOPs' ? (
          <BusinessOperationsHub
            scope={activeWorkspace === 'industrial' ? 'industrial' : 'business'}
            initialSection={
              activeTab === 'Production & MES'
                ? 'production'
                : activeTab === 'Plant & Machine OEE'
                ? 'machines'
                : activeTab === 'Quality Control'
                ? 'quality'
                : activeTab === 'Scale & Bulk Engine'
                ? 'scale'
                : activeTab === 'Invoices & Billing'
                ? 'invoices'
                : activeTab === 'Inventory & Assets'
                ? 'inventory'
                : activeTab === 'Team & SOPs'
                ? 'team'
                : 'crm'
            }
            workOrders={workOrders}
            setWorkOrders={setWorkOrders}
            machines={machines}
            setMachines={setMachines}
            qaLogs={qaLogs}
            setQaLogs={setQaLogs}
            clients={clients}
            setClients={setClients}
            invoices={invoices}
            setInvoices={setInvoices}
            inventory={inventory}
            setInventory={setInventory}
            team={team}
            setTeam={setTeam}
            sops={sops}
            setSops={setSops}
            onAddTask={addTask}
            onAddTransaction={addTransaction}
            onOpenClientPortal={(clientId) => {
              setSelectedPortalClientId(clientId);
              setActiveTab('Client Portal');
            }}
          />
        ) : activeTab === 'Habit Tracker' ? (
          <HabitTracker 
            habits={habits}
            habitLogs={habitLogs}
            toggleHabitLog={toggleHabitLog}
            deleteHabit={deleteHabit}
            setEditingHabit={setEditingHabit}
            setIsHabitModalOpen={setIsHabitModalOpen}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Academic Planner' ? (
          <Planner 
            events={calendarEvents} 
            timetableEntries={timetableEntries}
            scheduleItems={scheduleItems}
            gradeItems={gradeItems}
            studySessions={studySessions}
            subjects={subjects}
            onAddEvent={addCalendarEvent}
            onDeleteEvent={deleteCalendarEvent}
            onAddTimetableEntry={addTimetableEntry}
            onUpdateTimetableEntry={(entry) => {
              setTimetableEntries(prev => prev.map(t => t.id === entry.id ? entry : t));
            }}
            onDeleteTimetableEntry={deleteTimetableEntry}
            onAddScheduleItem={addScheduleItem}
            onDeleteScheduleItem={deleteScheduleItem}
            onUpdateScheduleItem={updateScheduleItem}
            onAddGradeItem={addGradeItem}
            onUpdateGradeItem={updateGradeItem}
            onDeleteGradeItem={deleteGradeItem}
            calculateGPA={calculateGPA}
            theme={theme}
            accentColor={appSettings.accentColor}
            classCheckIns={classCheckIns}
          />
        ) : activeTab === 'Flashcards' ? (
          <Flashcards 
            decks={decks} 
            onAddDeck={addDeck} 
            onDeleteDeck={deleteDeck} 
            onUpdateDeck={updateDeck} 
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Lecture Notes' ? (
          <Notes 
            notes={notes} 
            onAddNote={addNote} 
            onDeleteNote={deleteNote} 
            onUpdateNote={updateNote} 
            onAddTask={addTask}
            onAddDeck={addDeck}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'My Courses' ? (
          <CourseTracker 
            subjects={subjects}
            setIsSubjectModalOpen={setIsSubjectModalOpen}
            setEditingSubject={setEditingSubject}
            setIsEditSubjectModalOpen={setIsEditSubjectModalOpen}
            deleteSubject={deleteSubject}
            toggleChapter={toggleChapter}
            setSelectedSubjectId={setSelectedSubjectId}
            setIsChapterModalOpen={setIsChapterModalOpen}
            chartData={chartData}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Assignment Tracker' ? (
          <AssignmentTracker 
            assignments={assignments}
            subjects={subjects}
            setIsAssignmentModalOpen={setIsAssignmentModalOpen}
            deleteAssignment={deleteAssignment}
            cycleAssignmentStatus={toggleAssignment}
            onAddTask={addTask}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Exam Tracker' ? (
          <ExamTracker 
            exams={exams}
            subjects={subjects}
            setIsExamModalOpen={setIsExamModalOpen}
            deleteExam={deleteExam}
            cycleExamStatus={toggleExam}
            onAddTask={addTask}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'To Do List' ? (
          <ToDoList 
            tasks={tasks}
            setIsTaskModalOpen={setIsTaskModalOpen}
            deleteTask={deleteTask}
            updateTask={updateTask}
            cycleTaskStatus={cycleTaskStatus}
            handleSpeak={handleSpeak}
            searchQuery={searchQuery}
            theme={theme}
            accentColor={appSettings.accentColor}
            reorderTasks={reorderTasks}
          />
        ) : activeTab === 'Inbox' ? (
          <Inbox 
            mails={mails}
            setMails={setMails}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Success Hub' ? (
           <StudentHub theme={theme} />
        ) : activeTab === 'Placements' ? (
          <PlacementTracker 
            applications={applications}
            onAddApplication={addPlacementApplication}
            onDeleteApplication={deletePlacementApplication}
            onUpdateStatus={updatePlacementStatus}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Performance' ? (
          <PerformanceTracker 
            studySessions={studySessions}
            subjects={subjects}
            tasks={tasks}
            assignments={assignments}
            habitLogs={habitLogs}
            userProfile={userProfile}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Finance' ? (
          <FinanceTracker 
            transactions={transactions}
            onAddTransaction={addTransaction}
            onDeleteTransaction={deleteTransaction}
            budgets={budgets}
            setBudgets={setBudgets}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Academic Tools' ? (
           <div className="pb-20">
             <AcademicToolbox 
               onAddAssignment={addAssignment}
               onAddExam={addExam}
               onAddNote={addNote}
               onAddTask={addTask}
               subjects={subjects}
             />
           </div>
        ) : activeTab === 'Distractions' ? (
           <div className="pb-20">
             <DistractionTracker />
           </div>
        ) : activeTab === "Projects" ? (
          <ProjectTracker 
            projects={projects}
            setProjects={setProjects}
            theme={theme}
            accentColor={appSettings.accentColor}
          />
        ) : activeTab === 'Zen Center' ? (
           <div className="pb-20">
             <ZenCenter />
           </div>
        ) : activeTab === 'Career Hub' ? (
          <div className="pb-20">
            <CareerEngine studySessions={studySessions} tasks={tasks} />
          </div>
        ) : activeTab === 'Insights' ? (
           <div className="pb-20">
             <InsightsHub 
               transactions={transactions}
               habits={habits}
               studySessions={studySessions}
               tasks={tasks}
               userProfile={userProfile}
             />
           </div>
        ) : activeTab === 'Collab Study' ? (
           <div className="pb-20">
             <CollabStudyRoom userProfile={userProfile} accentColor={appSettings.accentColor} />
           </div>
        ) : activeTab === 'Shared Pad' ? (
           <div className="pb-20">
             <CollaborativePad userProfile={userProfile} />
           </div>
        ) : (
          <div className="max-w-4xl mx-auto pb-20">
            <div className="flex items-center gap-4 mb-12">
              <div className="p-4 rounded-3xl bg-primary/10 text-primary">
                <SettingsIcon size={40} />
              </div>
              <div>
                <h3 className="text-4xl font-black tracking-tighter">Settings</h3>
                <p className="text-muted-foreground font-medium">Customize your focus experience</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Person & Role Selection */}
              <Card className="border-border bg-card/50 backdrop-blur-sm md:col-span-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Users size={14} /> My Role &amp; Organized Workspace
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Select who you are so navigation, dashboard KPIs, search, and suggestions only show what fits your role.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    {(
                      [
                        { id: 'student', person: 'Student', sub: 'Courses & exams', icon: GraduationCap, badge: 'bg-emerald-600' },
                        { id: 'business', person: 'Business Owner', sub: 'CRM & invoices', icon: Briefcase, badge: 'bg-blue-600' },
                        { id: 'company', person: 'Company Leader', sub: '12-module ERP', icon: Building2, badge: 'bg-indigo-600' },
                        { id: 'industrial', person: 'Plant Manager', sub: 'MES & OEE', icon: Factory, badge: 'bg-amber-600' },
                        { id: 'personal', person: 'Individual', sub: 'Habits & notes', icon: User, badge: 'bg-violet-600' }
                      ] as const
                    ).map((role) => {
                      const RoleIcon = role.icon;
                      const isCurrent = activeWorkspace === role.id;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          onClick={() => handleSwitchWorkspace(role.id, 'Settings')}
                          className={cn(
                            'p-3 rounded-xl border text-left transition-all flex items-center gap-2.5',
                            isCurrent
                              ? 'border-primary bg-primary/10 shadow-sm'
                              : 'border-border bg-background/60 hover:bg-muted'
                          )}
                        >
                          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0', role.badge)}>
                            <RoleIcon size={15} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{role.person}</p>
                            <p className="text-[11px] text-muted-foreground truncate">{role.sub}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Appearance */}
              <Card className="border-border bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Palette size={14} /> Appearance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold">Auto-hide Sidebar</p>
                        <p className="text-xs text-muted-foreground">Hide sidebar when not in use</p>
                      </div>
                      <Button
                        variant={appSettings.autoHideToolbar ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setAppSettings((prev: any) => ({ ...prev, autoHideToolbar: !prev.autoHideToolbar }))}
                        className="rounded-xl w-24"
                      >
                        {appSettings.autoHideToolbar ? 'Active' : 'Disabled'}
                      </Button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-sm font-bold">Auto-hide Header</p>
                        <p className="text-xs text-muted-foreground">Focus more on your content</p>
                      </div>
                      <Button
                        variant={appSettings.autoHideHeader ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setAppSettings((prev: any) => ({ ...prev, autoHideHeader: !prev.autoHideHeader }))}
                        className="rounded-xl w-24"
                      >
                        {appSettings.autoHideHeader ? 'Active' : 'Disabled'}
                      </Button>
                    </div>

                    <p className="text-sm font-bold pt-4">Theme Mode</p>
                    <div className="flex p-1 bg-muted/50 rounded-xl border border-border">
                      <Button 
                        variant={theme === 'light' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setTheme('light')}
                        className="flex-1 gap-2 rounded-lg h-9"
                      >
                        <Sun size={14} /> Light
                      </Button>
                      <Button 
                        variant={theme === 'dark' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setTheme('dark')}
                        className="flex-1 gap-2 rounded-lg h-9"
                      >
                        <Moon size={14} /> Dark
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-sm font-bold">Accent Color</p>
                    <div className="flex flex-wrap gap-3">
                      {Object.keys(accentColors).map((color) => (
                        <button 
                          key={color}
                          onClick={() => setAppSettings((prev: any) => ({ ...prev, accentColor: color }))}
                          className={cn(
                            "w-10 h-10 rounded-full border-4 transition-all hover:scale-110",
                            accentColors[color as keyof typeof accentColors],
                            appSettings.accentColor === color ? "border-primary ring-2 ring-primary/20" : "border-transparent opacity-60"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Pomodoro Timer */}
              <Card className="border-border bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Timer size={14} /> Pomodoro Timer
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-10">
                  <div className="space-y-6">
                    <div className="flex justify-between items-end">
                      <p className="text-sm font-bold">Work Duration</p>
                      <span className="text-2xl font-black text-primary">{appSettings.pomodoroWork}<span className="text-xs ml-1 text-muted-foreground uppercase">min</span></span>
                    </div>
                    <Slider 
                      min={5} 
                      max={60} 
                      step={5}
                      value={[appSettings.pomodoroWork]}
                      onValueChange={(val) => setAppSettings((prev: any) => ({ ...prev, pomodoroWork: val[0] }))}
                    />
                  </div>

                  <div className="space-y-6">
                    <div className="flex justify-between items-end">
                      <p className="text-sm font-bold">Break Duration</p>
                      <span className="text-2xl font-black text-primary">{appSettings.pomodoroBreak}<span className="text-xs ml-1 text-muted-foreground uppercase">min</span></span>
                    </div>
                    <Slider 
                      min={1} 
                      max={30} 
                      step={1}
                      value={[appSettings.pomodoroBreak]}
                      onValueChange={(val) => setAppSettings((prev: any) => ({ ...prev, pomodoroBreak: val[0] }))}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Dashboard & AI Persona */}
              <Card className="border-border bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Sparkles size={14} /> Dashboard & AI Persona
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex justify-between items-center pb-6 border-b border-border/50">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Daily Quotes</p>
                      <p className="text-xs text-muted-foreground">Show a motivational quote on your dashboard</p>
                    </div>
                    <Button 
                      variant={appSettings.quoteEnabled ? 'default' : 'outline'}
                      onClick={() => setAppSettings((prev: any) => ({ ...prev, quoteEnabled: !prev.quoteEnabled }))}
                      size="sm"
                      className="rounded-xl w-24"
                    >
                      {appSettings.quoteEnabled ? 'Enabled' : 'Disabled'}
                    </Button>
                  </div>

                  <div className="flex justify-between items-center pb-6 border-b border-border/50">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Daily Affirmation</p>
                      <p className="text-xs text-muted-foreground">Show a personalized affirmation based on your progress</p>
                    </div>
                    <Button 
                      variant={appSettings.dailyAffirmation !== false ? 'default' : 'outline'}
                      onClick={() => setAppSettings((prev: any) => ({ ...prev, dailyAffirmation: prev.dailyAffirmation === false ? true : false }))}
                      size="sm"
                      className="rounded-xl w-24"
                    >
                      {appSettings.dailyAffirmation !== false ? 'Enabled' : 'Disabled'}
                    </Button>
                  </div>

                  <div className="flex justify-between items-center pb-6 border-b border-border/50">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Smart Task Surfacing</p>
                      <p className="text-xs text-muted-foreground">AI automatically highlights the top 3 tasks you should focus on</p>
                    </div>
                    <Button 
                      variant={appSettings.smartTaskSurfacing !== false ? 'default' : 'outline'}
                      onClick={() => setAppSettings((prev: any) => ({ ...prev, smartTaskSurfacing: prev.smartTaskSurfacing === false ? true : false }))}
                      size="sm"
                      className="rounded-xl w-24"
                    >
                      {appSettings.smartTaskSurfacing !== false ? 'Enabled' : 'Disabled'}
                    </Button>
                  </div>

                  <div className="flex justify-between items-center pb-6 border-b border-border/50">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Dynamic Theme Shift</p>
                      <p className="text-xs text-muted-foreground">Automatically shift theme tones by time of day</p>
                    </div>
                    <Button 
                      variant={appSettings.dynamicTheme ? 'default' : 'outline'}
                      onClick={() => setAppSettings((prev: any) => ({ ...prev, dynamicTheme: !prev.dynamicTheme }))}
                      size="sm"
                      className="rounded-xl w-24"
                    >
                      {appSettings.dynamicTheme ? 'Enabled' : 'Disabled'}
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">AI Persona Style</p>
                      <p className="text-xs text-muted-foreground">Adjusts the tone of AI feedback and daily quotes.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <Button 
                        variant={appSettings.persona === 'motivational' ? 'default' : 'outline'}
                        onClick={() => setAppSettings((prev: any) => ({ ...prev, persona: 'motivational' }))}
                        className="rounded-xl font-bold"
                      >
                        Motivational
                      </Button>
                      <Button 
                        variant={appSettings.persona === 'neutral' ? 'default' : 'outline'}
                        onClick={() => setAppSettings((prev: any) => ({ ...prev, persona: 'neutral' }))}
                        className="rounded-xl font-bold"
                      >
                        Neutral
                      </Button>
                      <Button 
                        variant={appSettings.persona === 'drill-sergeant' ? 'default' : 'outline'}
                        onClick={() => setAppSettings((prev: any) => ({ ...prev, persona: 'drill-sergeant' }))}
                        className="rounded-xl font-bold"
                      >
                        Drill Sergeant
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-border/50">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Dashboard Widgets</p>
                      <p className="text-xs text-muted-foreground">Toggle visibility of sections on the dashboard.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                       {['focus', 'universe', 'shape', 'calendar', 'tasks', 'systems', 'intelligence', 'mentor'].map(widget => (
                          <div key={widget} className="flex justify-between items-center bg-muted/50 px-4 py-3 rounded-xl">
                             <span className="text-sm font-semibold capitalize">
                               {widget === 'focus' ? 'Focus Mode' : widget === 'shape' ? 'Focus Shape' : widget === 'calendar' ? 'Mini Calendar' : widget === 'tasks' ? 'Tasks & Deadlines' : widget === 'systems' ? 'Personal Systems' : widget === 'intelligence' ? 'Brain Dump' : widget === 'mentor' ? 'AI Mentor' : widget}
                             </span>
                             <Button
                               variant={appSettings.widgetVisibility?.[widget] !== false ? 'default' : 'outline'}
                               size="sm"
                               onClick={() => setAppSettings((prev: any) => ({
                                  ...prev,
                                  widgetVisibility: {
                                     ...prev.widgetVisibility,
                                     [widget]: prev.widgetVisibility?.[widget] === false ? true : false
                                  }
                               }))}
                               className="rounded-xl w-24"
                             >
                               {appSettings.widgetVisibility?.[widget] !== false ? 'Visible' : 'Hidden'}
                             </Button>
                          </div>
                       ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Cross-Platform Apps (Web, Windows .exe, Mac .dmg & Mobile) */}
              <Card className="md:col-span-2 border-emerald-500/30 bg-emerald-500/[0.04] backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-emerald-500 flex items-center gap-2">
                    <Download size={14} /> Cross-Platform Apps (Web, Windows .exe, Mac .dmg &amp; Mobile)
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-bold">Run Focus Pro as a Native App Everywhere</p>
                    <p className="text-xs text-muted-foreground">
                      Install as an offline-first Web App (PWA), download Windows (`.exe` / desktop launcher) &amp; macOS (`.dmg` / Dock app) packages, or sync to iOS &amp; Android.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isInstallable && !isInstalled && (
                      <Button
                        onClick={installPWA}
                        className="rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Sparkles size={14} className="mr-1.5" />
                        Install Web App
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => setIsCrossPlatformModalOpen(true)}
                      className="rounded-xl font-bold text-xs border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                    >
                      <Download size={14} className="mr-1.5" />
                      Open Windows / Mac / Mobile Hub
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Data Management */}
              <Card className="md:col-span-2 border-border bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Save size={14} /> Data Management
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-border/50">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Export Backup</p>
                      <p className="text-xs text-muted-foreground">Download all your app data as a JSON file</p>
                    </div>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        const dataUrl = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(localStorage));
                        const downloadAnchorNode = document.createElement('a');
                        downloadAnchorNode.setAttribute('href', dataUrl);
                        downloadAnchorNode.setAttribute('download', `study-app-backup-${new Date().toISOString().split('T')[0]}.json`);
                        document.body.appendChild(downloadAnchorNode);
                        downloadAnchorNode.click();
                        downloadAnchorNode.remove();
                        toast.success("Backup exported successfully");
                      }}
                      className="gap-2 rounded-xl font-bold uppercase tracking-widest text-[10px]"
                    >
                      <Download size={14} /> Export Backup
                    </Button>
                  </div>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-border/50">
                    <div className="space-y-1">
                      <p className="text-sm font-bold">Import Backup</p>
                      <p className="text-xs text-muted-foreground">Restore your app data from a JSON file (Will overwrite existing data)</p>
                    </div>
                    <div className="relative">
                      <input 
                        type="file" 
                        accept=".json"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              try {
                                const data = JSON.parse(event.target?.result as string);
                                Object.keys(data).forEach(key => {
                                  localStorage.setItem(key, data[key]);
                                });
                                toast.success("Backup imported successfully. Reloading...");
                                setTimeout(() => window.location.reload(), 1500);
                              } catch (err) {
                                toast.error("Invalid backup file");
                              }
                            };
                            reader.readAsText(file);
                          }
                        }}
                      />
                      <Button 
                        variant="outline"
                        className="gap-2 rounded-xl font-bold uppercase tracking-widest text-[10px] pointer-events-none"
                      >
                        <Upload size={14} /> Import Backup
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pt-2">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-destructive">Reset All Application Data</p>
                      <p className="text-xs text-muted-foreground">
                        This will permanently delete all your tasks, habits, courses, and settings. This action cannot be undone.
                      </p>
                    </div>
                    <Button 
                      variant="destructive"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to delete ALL your data? This cannot be undone.')) {
                          localStorage.clear();
                          window.location.reload();
                        }
                      }}
                      className="gap-2 rounded-xl font-bold uppercase tracking-widest text-[10px]"
                    >
                      <Trash2 size={14} /> Reset Everything
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
        </React.Suspense>
      </motion.div>
</AnimatePresence>
</main>

      {/* Modals */}
      <React.Suspense fallback={null}><GradeModal 
        isOpen={isGradeModalOpen} 
        onClose={() => setIsGradeModalOpen(false)} 
        subjects={subjects}
        addGrade={addGrade} theme={theme} accentColor={appSettings.accentColor} /></React.Suspense>

      <Modal 
        isOpen={isSummaryModalOpen} 
        onClose={() => setIsSummaryModalOpen(false)} 
        title="Daily AI Summary"
        theme={theme}
      >
        <div className="space-y-6">
          <div className={`p-4 rounded-2xl ${theme === 'dark' ? 'bg-blue-500/10 border-blue-500/20' : 'bg-blue-50 border-blue-200'} border flex items-center gap-4`}>
            <div className={`w-12 h-12 rounded-xl ${theme === 'dark' ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'} flex items-center justify-center`}>
              <Bot size={24} />
            </div>
            <div>
              <p className={`text-sm font-bold ${theme === 'dark' ? 'text-foreground' : 'text-foreground'}`}>Gemini AI Summary</p>
              <p className="text-[10px] text-foreground uppercase font-bold tracking-widest">Your day at a glance</p>
            </div>
          </div>
          <div className={`${theme === 'dark' ? 'text-foreground' : 'text-foreground'} text-sm leading-relaxed whitespace-pre-wrap markdown-body`}>
            {dailySummary ? (
              <Markdown>{dailySummary}</Markdown>
            ) : (
              "Generating your summary..."
            )}
          </div>
          <button 
            onClick={() => setIsSummaryModalOpen(false)}
            className={`w-full ${theme === 'dark' ? 'bg-secondary text-foreground hover:bg-secondary/80' : 'bg-muted text-foreground hover:bg-muted'} font-bold py-3 rounded-xl transition-all`}
          >
            Got it!
          </button>
        </div>
      </Modal>

            {/* Command Palette */}
      <React.Suspense fallback={null}><CommandPalette isOpen={isCommandPaletteOpen}
        setIsOpen={setIsCommandPaletteOpen}
        setActiveTab={setActiveTab}
        activeWorkspace={activeWorkspace}
        onSwitchWorkspace={handleSwitchWorkspace}
        setIsTaskModalOpen={setIsTaskModalOpen}
        setIsFocusModalOpen={setIsFocusModalOpen}
        tasks={tasks}
        notes={notes}
        subjects={subjects}
        decks={decks}
        clients={clients}
        invoices={invoices}
        inventory={inventory}
        cycleTaskStatus={cycleTaskStatus}
        addTask={addTask} /></React.Suspense>

      <React.Suspense fallback={null}>
      <TaskModal 
        isOpen={isTaskModalOpen} 
        onClose={() => setIsTaskModalOpen(false)} 
        addTask={addTask}
        theme={theme}
        accentColor={appSettings.accentColor}
      />

      <HabitModal
        isOpen={isHabitModalOpen}
        onClose={() => {
          setIsHabitModalOpen(false);
          setEditingHabit(null);
        }}
        onAdd={addHabit}
        onEdit={editHabit}
        editingHabit={editingHabit}
        theme={theme}
        accentColor={appSettings.accentColor}
      />

      <FocusModal 
        isOpen={isFocusModalOpen} 
        onClose={() => setIsFocusModalOpen(false)} 
        addFocusItem={addFocusItem}
        theme={theme}
        accentColor={appSettings.accentColor}
      />

      <SubjectModal 
        isOpen={isSubjectModalOpen} 
        onClose={() => setIsSubjectModalOpen(false)} 
        addSubject={addSubject}
        theme={theme}
        accentColor={appSettings.accentColor}
      />

      <EditSubjectModal 
        isOpen={isEditSubjectModalOpen} 
        onClose={() => setIsEditSubjectModalOpen(false)} 
        editingSubject={editingSubject}
        updateSubject={updateSubject}
        theme={theme}
        accentColor={appSettings.accentColor}
      />

      <ChapterModal 
        isOpen={isChapterModalOpen} 
        onClose={() => setIsChapterModalOpen(false)} 
        selectedSubjectId={selectedSubjectId}
        addChapter={addChapter}
        theme={theme}
        accentColor={appSettings.accentColor}
      />

      <AssignmentModal 
        isOpen={isAssignmentModalOpen} 
        onClose={() => setIsAssignmentModalOpen(false)} 
        subjects={subjects}
        addAssignment={addAssignment}
        theme={theme}
        accentColor={appSettings.accentColor}
      />

      <ExamModal 
        isOpen={isExamModalOpen} 
        onClose={() => setIsExamModalOpen(false)} 
        subjects={subjects}
        addExam={addExam}
        theme={theme}
        accentColor={appSettings.accentColor}
      />
      <ProfileModal 
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={userProfile}
        updateProfile={setUserProfile}
        theme={theme}
        accentColor={appSettings.accentColor}
        onOpenAdmin={() => {
          setIsProfileModalOpen(false);
          setIsAdminDashboardOpen(true);
        }}
      />
      <ClassCheckInModal 
        checkIn={activeCheckIn || null}
        timetableEntry={activeCheckInTimetableEntry}
        onClose={() => {
          if (activeCheckIn) handleCheckInSnooze(activeCheckIn.id, 1);
        }}
        onSubmit={handleCheckInSubmit}
        onSnooze={handleCheckInSnooze}
        onDidNotHappen={handleCheckInDidNotHappen}
        onPauseSubject={handlePauseSubject}
      />
      <CrossPlatformAppModal
        isOpen={isCrossPlatformModalOpen}
        onClose={() => setIsCrossPlatformModalOpen(false)}
      />
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-xl">
          <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
          Offline Mode — Using cached local workspace data.
        </div>
      )}
      <AIAssistant 
        onAction={handleLocalAction} 
        theme={theme} 
        accentColor={appSettings.accentColor} 
        isOpen={isAIChatOpen}
        setIsOpen={handleAIAssistantOpen}
        autoStartVoice={autoStartVoice}
        contextData={aiContextData}
        externalPrompt={pendingAIPrompt}
        onExternalPromptHandled={handlePendingPromptHandled}
      />
      </React.Suspense>
    </div>
  );
}