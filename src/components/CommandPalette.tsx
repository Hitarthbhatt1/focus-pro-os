import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  LayoutDashboard,
  LayoutGrid,
  Target,
  ListTodo,
  GraduationCap,
  CheckCircle2,
  Calendar,
  Book,
  FileText,
  Dumbbell,
  Wallet,
  BarChart3,
  Settings,
  BookOpen,
  Users,
  Leaf,
  TrendingUp,
  Award,
  ClipboardList,
  FolderGit2,
  Plus,
  Sparkles,
  Tag,
  ArrowRight,
  Factory,
  Cpu,
  ShieldCheck,
  Briefcase,
  Building2,
  User,
  Globe,
  ShoppingCart,
  Truck,
  Megaphone,
  LifeBuoy,
  Lock,
  Database,
  Mail
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  Task,
  Note,
  Subject,
  FlashcardDeck,
  TaskPriority,
  ClientDeal,
  BusinessInvoice,
  InventoryItem,
  WorkspaceMode
} from '../types';
import { toast } from 'sonner';

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  setActiveTab: (tab: string) => void;
  activeWorkspace?: WorkspaceMode;
  onSwitchWorkspace?: (mode: WorkspaceMode, tab?: string) => void;
  setIsTaskModalOpen: (isOpen: boolean) => void;
  setIsFocusModalOpen: (isOpen: boolean) => void;
  tasks?: Task[];
  notes?: Note[];
  subjects?: Subject[];
  decks?: FlashcardDeck[];
  clients?: ClientDeal[];
  invoices?: BusinessInvoice[];
  inventory?: InventoryItem[];
  cycleTaskStatus?: (id: string) => void;
  addTask?: (
    title: string,
    status: any,
    priority: TaskPriority,
    dueDate?: string,
    estimatedDuration?: number,
    subtasks?: any[],
    category?: string,
    subCategory?: string
  ) => void;
}

interface PaletteItem {
  id: string;
  label: string;
  subLabel?: string;
  category: string;
  icon: any;
  workspaces?: WorkspaceMode[];
  action: () => void;
}

const PERSON_LABELS: Record<WorkspaceMode, { person: string; defaultCategory: string; placeholder: string }> = {
  student: {
    person: 'Student',
    defaultCategory: 'Academic',
    placeholder: 'Search study tasks, courses, flashcards, notes, or type to add a task...'
  },
  business: {
    person: 'Business Owner',
    defaultCategory: 'Clients',
    placeholder: 'Search clients, invoices, stock, tasks, or type to add a task...'
  },
  company: {
    person: 'Company Leader',
    defaultCategory: 'Enterprise',
    placeholder: 'Search ERP modules, HR, sales, documents, or type to add a task...'
  },
  industrial: {
    person: 'Plant Manager',
    defaultCategory: 'Operations',
    placeholder: 'Search MES work orders, machine OEE, QA, spare parts, or add a shift task...'
  },
  personal: {
    person: 'Individual',
    defaultCategory: 'Personal',
    placeholder: 'Search personal tasks, habits, notes, finance, or type to add a task...'
  }
};

export const CommandPalette = ({
  isOpen,
  setIsOpen,
  setActiveTab,
  activeWorkspace = 'student',
  onSwitchWorkspace,
  setIsTaskModalOpen,
  setIsFocusModalOpen,
  tasks = [],
  notes = [],
  subjects = [],
  decks = [],
  clients = [],
  invoices = [],
  inventory = [],
  cycleTaskStatus,
  addTask
}: CommandPaletteProps) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const personMeta = PERSON_LABELS[activeWorkspace] || PERSON_LABELS.student;

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
      setSelectedIndex(0);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const navigate = (targetWorkspace: WorkspaceMode, tab: string) => {
    if (targetWorkspace !== activeWorkspace && onSwitchWorkspace) {
      onSwitchWorkspace(targetWorkspace, tab);
    } else {
      setActiveTab(tab);
    }
  };

  // All navigation commands tagged with the exact person/workspace they belong to
  const allNavActions = useMemo<PaletteItem[]>(
    () => [
      // Universal core actions
      { id: 'dashboard', label: 'Dashboard', subLabel: `${personMeta.person} overview`, category: 'Core', icon: LayoutDashboard, workspaces: ['student', 'business', 'company', 'industrial', 'personal'], action: () => setActiveTab('Dashboard') },
      { id: 'add-task', label: 'Create New Task', category: 'Quick Action', icon: ListTodo, workspaces: ['student', 'business', 'company', 'industrial', 'personal'], action: () => setIsTaskModalOpen(true) },
      { id: 'todo', label: 'Tasks & To-Do List', category: 'Core', icon: CheckCircle2, workspaces: ['student', 'business', 'company', 'industrial', 'personal'], action: () => setActiveTab('To Do List') },
      { id: 'planner', label: activeWorkspace === 'industrial' ? 'Shift Schedule' : activeWorkspace === 'student' ? 'Academic Planner' : 'Planner & Calendar', category: 'Core', icon: Calendar, workspaces: ['student', 'business', 'industrial', 'personal'], action: () => setActiveTab('Academic Planner') },
      { id: 'inbox', label: 'Inbox & Messages', category: 'Core', icon: Mail, workspaces: ['student', 'business', 'personal'], action: () => setActiveTab('Inbox') },
      { id: 'finance', label: activeWorkspace === 'student' ? 'Student Wallet' : activeWorkspace === 'personal' ? 'Personal Finance' : 'Finance & Ledger', category: 'Core', icon: Wallet, workspaces: ['student', 'business', 'company', 'personal'], action: () => setActiveTab('Finance') },

      // Student tools
      { id: 'focus', label: 'Start Focus Session', category: 'Student', icon: Target, workspaces: ['student', 'personal'], action: () => setIsFocusModalOpen(true) },
      { id: 'courses', label: 'Coursework & Subjects', category: 'Student', icon: GraduationCap, workspaces: ['student'], action: () => navigate('student', 'My Courses') },
      { id: 'assignments', label: 'Assignment Tracker', category: 'Student', icon: ClipboardList, workspaces: ['student'], action: () => navigate('student', 'Assignment Tracker') },
      { id: 'exams', label: 'Exam Tracker', category: 'Student', icon: Award, workspaces: ['student'], action: () => navigate('student', 'Exam Tracker') },
      { id: 'flashcards', label: 'Flashcards & Recall', category: 'Student', icon: BookOpen, workspaces: ['student'], action: () => navigate('student', 'Flashcards') },
      { id: 'academic-tools', label: 'Academic Tools (Quiz & Feynman Coach)', category: 'Student', icon: Book, workspaces: ['student'], action: () => navigate('student', 'Academic Tools') },
      { id: 'notes', label: activeWorkspace === 'personal' ? 'Notes & Journal' : 'Lecture Notes', category: activeWorkspace === 'personal' ? 'Personal' : 'Student', icon: FileText, workspaces: ['student', 'personal'], action: () => setActiveTab('Lecture Notes') },
      { id: 'collab', label: 'Collab Study Room', category: 'Student', icon: Users, workspaces: ['student'], action: () => navigate('student', 'Collab Study') },
      { id: 'career', label: 'Career Hub', category: 'Student', icon: TrendingUp, workspaces: ['student'], action: () => navigate('student', 'Career Hub') },

      // Business Owner tools
      { id: 'crm', label: 'Clients & CRM Pipeline', category: 'Business', icon: Building2, workspaces: ['business'], action: () => navigate('business', 'Clients & CRM') },
      { id: 'invoices', label: 'Invoices & Billing', category: 'Business', icon: Wallet, workspaces: ['business'], action: () => navigate('business', 'Invoices & Billing') },
      { id: 'client-portal', label: 'Customer Client Portal', category: 'Business', icon: ShieldCheck, workspaces: ['business'], action: () => navigate('business', 'Client Portal') },
      { id: 'projects', label: 'Client Projects', category: 'Business', icon: FolderGit2, workspaces: ['business'], action: () => navigate('business', 'Projects') },
      { id: 'inventory', label: activeWorkspace === 'industrial' ? 'Spare Parts Stock' : 'Inventory & Stock', category: activeWorkspace === 'industrial' ? 'Plant' : 'Business', icon: Tag, workspaces: ['business', 'industrial'], action: () => setActiveTab('Inventory & Assets') },
      { id: 'team-sops', label: activeWorkspace === 'industrial' ? 'Operators & SOPs' : 'Team & SOPs', category: activeWorkspace === 'industrial' ? 'Plant' : 'Business', icon: Users, workspaces: ['business', 'industrial'], action: () => setActiveTab('Team & SOPs') },

      // Company / Enterprise ERP tools
      { id: 'erp-suite', label: '12-Module Enterprise ERP Suite', category: 'Company ERP', icon: Globe, workspaces: ['company'], action: () => navigate('company', 'Enterprise ERP Suite') },
      { id: 'one-os-blueprint', label: 'ONE Business OS (Workflows & Rules)', category: 'Company ERP', icon: Briefcase, workspaces: ['company'], action: () => navigate('company', 'ONE Business OS') },
      { id: 'erp-hr', label: 'HR & Payroll', category: 'Company ERP', icon: Users, workspaces: ['company'], action: () => navigate('company', 'HR & Payroll') },
      { id: 'erp-sales', label: 'Sales & Quotations', category: 'Company ERP', icon: ShoppingCart, workspaces: ['company'], action: () => navigate('company', 'Sales & Quotations') },
      { id: 'erp-purchase', label: 'Purchase & Vendors', category: 'Company ERP', icon: Truck, workspaces: ['company', 'industrial'], action: () => setActiveTab('Purchase & Vendors') },
      { id: 'erp-marketing', label: 'Marketing & Campaigns', category: 'Company ERP', icon: Megaphone, workspaces: ['company'], action: () => navigate('company', 'Marketing & Campaigns') },
      { id: 'erp-support', label: 'Support & Helpdesk', category: 'Company ERP', icon: LifeBuoy, workspaces: ['company'], action: () => navigate('company', 'Support & Helpdesk') },
      { id: 'erp-documents', label: 'Document Vault (DMS)', category: 'Company ERP', icon: FileText, workspaces: ['company'], action: () => navigate('company', 'Document Management') },
      { id: 'erp-admin', label: 'ERP Admin & RBAC', category: 'Company ERP', icon: Lock, workspaces: ['company'], action: () => navigate('company', 'ERP Admin & RBAC') },

      // Industrial / Plant Manager tools
      { id: 'ind-production', label: 'Production & MES Work Orders', category: 'Plant MES', icon: Factory, workspaces: ['industrial'], action: () => navigate('industrial', 'Production & MES') },
      { id: 'ind-machines', label: 'Plant & Machine OEE', category: 'Plant MES', icon: Cpu, workspaces: ['industrial'], action: () => navigate('industrial', 'Plant & Machine OEE') },
      { id: 'ind-quality', label: 'Quality Control (QA/QC)', category: 'Plant MES', icon: ShieldCheck, workspaces: ['industrial'], action: () => navigate('industrial', 'Quality Control') },
      { id: 'ind-scale', label: 'Scale & Bulk Data Engine', category: 'Plant MES', icon: Database, workspaces: ['industrial'], action: () => navigate('industrial', 'Scale & Bulk Engine') },

      // Personal Life tools
      { id: 'habits', label: 'Habit Tracker', category: 'Personal', icon: Dumbbell, workspaces: ['personal'], action: () => navigate('personal', 'Habit Tracker') },
      { id: 'zen', label: 'Zen Center & Soundscape', category: 'Personal', icon: Leaf, workspaces: ['personal'], action: () => navigate('personal', 'Zen Center') },
      { id: 'insights', label: 'Insights & Analytics', category: activeWorkspace === 'company' ? 'Company ERP' : 'Personal', icon: BarChart3, workspaces: ['personal', 'company'], action: () => setActiveTab('Insights') },

      // Role Switching & Settings
      { id: 'workspaces-hub', label: 'Switch Person Role / Browse All Workspaces', category: 'Roles', icon: LayoutGrid, workspaces: ['student', 'business', 'company', 'industrial', 'personal'], action: () => setActiveTab('Workspaces') },
      { id: 'settings', label: 'Settings & Preferences', category: 'Core', icon: Settings, workspaces: ['student', 'business', 'company', 'industrial', 'personal'], action: () => setActiveTab('Settings') }
    ],
    [activeWorkspace, personMeta.person, setActiveTab, setIsFocusModalOpen, setIsTaskModalOpen]
  );

  const combinedItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const results: PaletteItem[] = [];

    // 1. Instant Quick Task Creation tailored to the active person's category
    if (q.length >= 2 && addTask) {
      const cleanTaskTitle = query.trim().replace(/^task:\s*/i, '');
      results.push({
        id: 'quick-create-task',
        label: `Quick Add Task: "${cleanTaskTitle}"`,
        subLabel: `Creates a ${personMeta.defaultCategory} task for ${personMeta.person}`,
        category: 'Instant Create',
        icon: Plus,
        action: () => {
          addTask(cleanTaskTitle, 'Not started', 'Medium', undefined, 25, [], personMeta.defaultCategory);
          toast.success(`Created task "${cleanTaskTitle}"`);
        }
      });
    }

    // 2. Live Record Search — strictly scoped to the active person's domain
    if (q.length > 0) {
      tasks
        .filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            (t.category && t.category.toLowerCase().includes(q)) ||
            (t.subCategory && t.subCategory.toLowerCase().includes(q))
        )
        .slice(0, 5)
        .forEach((task) => {
          results.push({
            id: `task-${task.id}`,
            label: task.title,
            subLabel: `${task.status} · ${task.priority} Priority · ${task.category || personMeta.defaultCategory}`,
            category: 'Tasks',
            icon: CheckCircle2,
            action: () => {
              if (cycleTaskStatus) {
                cycleTaskStatus(task.id);
                toast.success(`Updated task: "${task.title}"`);
              } else {
                setActiveTab('To Do List');
              }
            }
          });
        });

      if (activeWorkspace === 'student' || activeWorkspace === 'personal') {
        notes
          .filter(
            (n) =>
              n.title.toLowerCase().includes(q) ||
              n.content.toLowerCase().includes(q) ||
              n.tags.some((tag) => tag.toLowerCase().includes(q))
          )
          .slice(0, 4)
          .forEach((note) => {
            results.push({
              id: `note-${note.id}`,
              label: note.title || 'Untitled Note',
              subLabel: `Note ${note.tags.length > 0 ? `· #${note.tags.join(' #')}` : ''}`,
              category: 'Notes',
              icon: FileText,
              action: () => setActiveTab('Lecture Notes')
            });
          });
      }

      if (activeWorkspace === 'student') {
        subjects
          .filter((s) => s.name.toLowerCase().includes(q))
          .slice(0, 3)
          .forEach((subj) => {
            const doneCount = subj.chapters.filter((c) => c.completed).length;
            results.push({
              id: `subj-${subj.id}`,
              label: subj.name,
              subLabel: `Course · ${doneCount}/${subj.chapters.length} chapters mastered`,
              category: 'Courses',
              icon: GraduationCap,
              action: () => setActiveTab('My Courses')
            });
          });

        decks
          .filter((d) => d.name.toLowerCase().includes(q))
          .slice(0, 3)
          .forEach((deck) => {
            results.push({
              id: `deck-${deck.id}`,
              label: deck.name,
              subLabel: `Flashcard Deck · ${deck.cards.length} cards`,
              category: 'Flashcards',
              icon: BookOpen,
              action: () => setActiveTab('Flashcards')
            });
          });
      }

      if (activeWorkspace === 'business' || activeWorkspace === 'company') {
        clients
          .filter(
            (c) =>
              c.name.toLowerCase().includes(q) ||
              c.company.toLowerCase().includes(q) ||
              (c.industry || '').toLowerCase().includes(q)
          )
          .slice(0, 4)
          .forEach((client) => {
            results.push({
              id: `client-${client.id}`,
              label: `${client.company} (${client.name})`,
              subLabel: `CRM · ${client.stage} · ₹${(client.dealValue || 0).toLocaleString('en-IN')}`,
              category: 'Clients & CRM',
              icon: TrendingUp,
              action: () => setActiveTab('Clients & CRM')
            });
          });

        invoices
          .filter(
            (inv) =>
              inv.invoiceNumber.toLowerCase().includes(q) ||
              inv.clientName.toLowerCase().includes(q)
          )
          .slice(0, 3)
          .forEach((inv) => {
            results.push({
              id: `inv-${inv.id}`,
              label: `${inv.invoiceNumber} — ${inv.clientName}`,
              subLabel: `Invoice · ${inv.status} · Due ${inv.dueDate}`,
              category: 'Billing',
              icon: Wallet,
              action: () => setActiveTab('Invoices & Billing')
            });
          });
      }

      if (activeWorkspace === 'business' || activeWorkspace === 'industrial') {
        inventory
          .filter(
            (item) =>
              item.name.toLowerCase().includes(q) ||
              item.sku.toLowerCase().includes(q) ||
              item.location.toLowerCase().includes(q)
          )
          .slice(0, 3)
          .forEach((item) => {
            results.push({
              id: `inv-asset-${item.id}`,
              label: `${item.name} (${item.sku})`,
              subLabel: `Stock · ${item.quantity} units · ${item.location}`,
              category: 'Inventory',
              icon: Tag,
              action: () => setActiveTab('Inventory & Assets')
            });
          });
      }
    }

    // 3. Active Person's Navigation Commands First
    const myNav = allNavActions.filter(
      (a) =>
        (!a.workspaces || a.workspaces.includes(activeWorkspace)) &&
        (!q || a.label.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
    );
    myNav.forEach((a) => results.push(a));

    // 4. Only if actively searching, offer matching tools from other roles clearly labeled as "Switch Role"
    if (q.length >= 2) {
      const otherNav = allNavActions.filter(
        (a) =>
          a.workspaces &&
          !a.workspaces.includes(activeWorkspace) &&
          (a.label.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
      );
      otherNav.slice(0, 4).forEach((a) => {
        results.push({
          ...a,
          category: `Switch to ${a.category}`,
          subLabel: `Switches workspace role to ${a.category}`
        });
      });
    }

    return results;
  }, [
    query,
    activeWorkspace,
    personMeta.defaultCategory,
    personMeta.person,
    tasks,
    notes,
    subjects,
    decks,
    clients,
    invoices,
    inventory,
    allNavActions,
    addTask,
    cycleTaskStatus,
    setActiveTab
  ]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-background/80 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.96 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="relative w-full max-w-2xl bg-card border border-border/70 shadow-2xl rounded-2xl overflow-hidden"
        >
          <div className="flex items-center px-4 border-b border-border/60 bg-muted/20">
            <Search className="w-5 h-5 text-primary shrink-0" />
            <input
              ref={inputRef}
              className="flex h-14 w-full bg-transparent px-3 py-3 text-sm font-medium outline-none placeholder:text-muted-foreground"
              placeholder={personMeta.placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsOpen(false);
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setSelectedIndex((prev) => (prev + 1) % Math.max(1, combinedItems.length));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setSelectedIndex((prev) =>
                    prev - 1 < 0 ? Math.max(0, combinedItems.length - 1) : prev - 1
                  );
                } else if (e.key === 'Enter' && combinedItems[selectedIndex]) {
                  e.preventDefault();
                  combinedItems[selectedIndex].action();
                  setIsOpen(false);
                }
              }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-md"
              >
                Clear
              </button>
            )}
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-2 custom-scrollbar">
            {combinedItems.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground text-center">
                No matching tools or records found for {personMeta.person}.
              </p>
            ) : (
              <div className="flex flex-col gap-1">
                {combinedItems.map((item, index) => {
                  const Icon = item.icon;
                  const isSelected = index === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      onMouseEnter={() => setSelectedIndex(index)}
                      onClick={() => {
                        item.action();
                        setIsOpen(false);
                      }}
                      className={cn(
                        'flex items-center justify-between gap-3 px-3.5 py-2.5 w-full rounded-xl text-sm transition-colors text-left',
                        isSelected ? 'bg-primary/15 text-primary' : 'hover:bg-muted/70 text-foreground'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border',
                            isSelected
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-background border-border/60 text-muted-foreground'
                          )}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold truncate">{item.label}</p>
                          {item.subLabel && (
                            <p className="text-xs text-muted-foreground truncate">{item.subLabel}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          {item.category}
                        </span>
                        <ArrowRight
                          className={cn(
                            'w-3.5 h-3.5 transition-transform',
                            isSelected ? 'translate-x-0.5 text-primary' : 'opacity-30'
                          )}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-border/50 bg-muted/30 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>
              Scoped to <strong className="text-foreground">{personMeta.person}</strong> ·{' '}
              <strong className="text-foreground">↑↓</strong> navigate ·{' '}
              <strong className="text-foreground">Enter</strong> open
            </span>
            <span className="hidden sm:inline">
              Type any phrase to add a {personMeta.defaultCategory} task
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
