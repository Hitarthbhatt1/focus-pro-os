import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  LayoutDashboard,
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
  Bot,
  Factory,
  Cpu,
  ShieldCheck
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Task, Note, Subject, FlashcardDeck, TaskPriority, ClientDeal, BusinessInvoice, InventoryItem } from '../types';
import { toast } from 'sonner';

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  setActiveTab: (tab: string) => void;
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

export const CommandPalette = ({
  isOpen,
  setIsOpen,
  setActiveTab,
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

  const navActions = useMemo(
    () => [
      { id: 'dashboard', label: 'Go to Dashboard', category: 'Navigation', icon: LayoutDashboard, action: () => setActiveTab('Dashboard') },
      { id: 'one-os-blueprint', label: 'Open ONE Business Operating System v1.0 (Cross-Module Workflows, Configurable Tax/Payroll Rules & 20-Section Blueprint)', category: 'Enterprise ERP', icon: Sparkles, action: () => setActiveTab('ONE Business OS') },
      { id: 'erp-suite', label: 'Open 12-Module Enterprise ERP Suite (Multi-Company & RBAC)', category: 'Enterprise ERP', icon: Factory, action: () => setActiveTab('Enterprise ERP Suite') },
      { id: 'erp-hr', label: 'Open HR Management (Employee Profiles, Attendance, Leaves & Payroll)', category: 'Enterprise ERP', icon: Users, action: () => setActiveTab('HR & Payroll') },
      { id: 'erp-sales', label: 'Open Sales Management (Orders, Quotations & Sales Reports)', category: 'Enterprise ERP', icon: TrendingUp, action: () => setActiveTab('Sales & Quotations') },
      { id: 'erp-purchase', label: 'Open Purchase Management (Vendors, Purchase Orders & Settlements)', category: 'Enterprise ERP', icon: Wallet, action: () => setActiveTab('Purchase & Vendors') },
      { id: 'erp-marketing', label: 'Open Marketing & Campaigns (Email Funnels, Leads & ROI)', category: 'Enterprise ERP', icon: Sparkles, action: () => setActiveTab('Marketing & Campaigns') },
      { id: 'erp-support', label: 'Open Support Management (Helpdesk Tickets, Complaints & SLAs)', category: 'Enterprise ERP', icon: ShieldCheck, action: () => setActiveTab('Support & Helpdesk') },
      { id: 'erp-documents', label: 'Open Document Management (Files, Permissions & Version History)', category: 'Enterprise ERP', icon: FileText, action: () => setActiveTab('Document Management') },
      { id: 'erp-admin', label: 'Open ERP Administration (RBAC Roles, Workflows & Immutable Audit Logs)', category: 'Enterprise ERP', icon: Settings, action: () => setActiveTab('ERP Admin & RBAC') },
      { id: 'ind-production', label: 'Open Production & MES Work Orders', category: 'Industrial ERP', icon: Factory, action: () => setActiveTab('Production & MES') },
      { id: 'ind-machines', label: 'Open Plant Telemetry & Machine OEE', category: 'Industrial ERP', icon: Cpu, action: () => setActiveTab('Plant & Machine OEE') },
      { id: 'ind-quality', label: 'Open Quality Control (QA/QC) & Batch Inspections', category: 'Industrial ERP', icon: ShieldCheck, action: () => setActiveTab('Quality Control') },
      { id: 'focus', label: 'Start Focus Session', category: 'Quick Action', icon: Target, action: () => setIsFocusModalOpen(true) },
      { id: 'add-task', label: 'Open New Task Modal', category: 'Quick Action', icon: ListTodo, action: () => setIsTaskModalOpen(true) },
      { id: 'ai-mentor', label: 'Open AI Study Mentor & Assistant', category: 'AI Power', icon: Bot, action: () => setActiveTab('AI Assistant') },
      { id: 'todo', label: 'Go to Tasks & Study Quest Arena', category: 'Navigation', icon: CheckCircle2, action: () => setActiveTab('To Do List') },
      { id: 'planner', label: 'Go to Academic Planner & Timetable', category: 'Navigation', icon: Calendar, action: () => setActiveTab('Academic Planner') },
      { id: 'courses', label: 'Go to Coursework & Subjects', category: 'Navigation', icon: GraduationCap, action: () => setActiveTab('My Courses') },
      { id: 'assignments', label: 'Go to Assignment Tracker', category: 'Navigation', icon: ClipboardList, action: () => setActiveTab('Assignment Tracker') },
      { id: 'exams', label: 'Go to Exam Tracker', category: 'Navigation', icon: Award, action: () => setActiveTab('Exam Tracker') },
      { id: 'notes', label: 'Go to Lecture Notes Studio', category: 'Navigation', icon: FileText, action: () => setActiveTab('Lecture Notes') },
      { id: 'flashcards', label: 'Go to Flashcards & Spaced Repetition', category: 'Navigation', icon: BookOpen, action: () => setActiveTab('Flashcards') },
      { id: 'academic-tools', label: 'Go to AI Quiz Simulator & Feynman Coach', category: 'AI Power', icon: Book, action: () => setActiveTab('Academic Tools') },
      { id: 'habits', label: 'Go to Habit Tracker', category: 'Navigation', icon: Dumbbell, action: () => setActiveTab('Habit Tracker') },
      { id: 'finance', label: 'Go to Student Finance & Wallet', category: 'Navigation', icon: Wallet, action: () => setActiveTab('Finance') },
      { id: 'zen', label: 'Go to Zen Center & Soundscape', category: 'Navigation', icon: Leaf, action: () => setActiveTab('Zen Center') },
      { id: 'client-portal', label: 'Open Customer Client Portal (Projects, Invoices & Chat)', category: 'Business Ops', icon: Award, action: () => setActiveTab('Client Portal') },
      { id: 'crm', label: 'Go to Clients & CRM Pipeline', category: 'Business Ops', icon: TrendingUp, action: () => setActiveTab('Clients & CRM') },
      { id: 'invoices', label: 'Go to Invoices & Billing', category: 'Business Ops', icon: Wallet, action: () => setActiveTab('Invoices & Billing') },
      { id: 'inventory', label: 'Go to Inventory & Asset Stock', category: 'Business Ops', icon: Tag, action: () => setActiveTab('Inventory & Assets') },
      { id: 'team-sops', label: 'Go to Team Directory & SOPs', category: 'Business Ops', icon: Users, action: () => setActiveTab('Team & SOPs') },
      { id: 'projects', label: 'Go to Project Portfolio', category: 'Navigation', icon: FolderGit2, action: () => setActiveTab('Projects') },
      { id: 'career', label: 'Go to Career Hub', category: 'Navigation', icon: TrendingUp, action: () => setActiveTab('Career Hub') },
      { id: 'collab', label: 'Go to Live Multiplayer Study Room', category: 'Navigation', icon: Users, action: () => setActiveTab('Collab Study') },
      { id: 'insights', label: 'Go to Intelligence & Insights', category: 'Navigation', icon: BarChart3, action: () => setActiveTab('Insights') },
      { id: 'settings', label: 'Go to Settings', category: 'Navigation', icon: Settings, action: () => setActiveTab('Settings') }
    ],
    [setActiveTab, setIsFocusModalOpen, setIsTaskModalOpen]
  );

  const combinedItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const results: {
      id: string;
      label: string;
      subLabel?: string;
      category: string;
      icon: any;
      action: () => void;
    }[] = [];

    // 1. Instant Quick Task Creation if user types a query
    if (q.length >= 2 && addTask) {
      const cleanTaskTitle = query.trim().replace(/^task:\s*/i, '');
      results.push({
        id: 'quick-create-task',
        label: `Quick Add Task: "${cleanTaskTitle}"`,
        subLabel: 'Creates a Medium priority Academic task immediately (+120 XP)',
        category: 'Instant Create',
        icon: Plus,
        action: () => {
          addTask(cleanTaskTitle, 'Not started', 'Medium', undefined, 25, [], 'Academic');
          toast.success(`Created task "${cleanTaskTitle}"`);
        }
      });
    }

    // 2. Matching Tasks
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
            subLabel: `${task.status} · ${task.priority} Priority · ${task.category || 'Personal'}${
              task.subCategory ? ` / ${task.subCategory}` : ''
            } (Click to toggle status)`,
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

      // 3. Matching Lecture Notes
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
            subLabel: `Lecture Note ${note.tags.length > 0 ? `· #${note.tags.join(' #')}` : ''}`,
            category: 'Lecture Notes',
            icon: FileText,
            action: () => setActiveTab('Lecture Notes')
          });
        });

      // 4. Matching Courses / Subjects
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

      // 5. Matching Flashcard Decks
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

      // 6. Matching Clients & CRM Deals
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

      // 7. Matching Business Invoices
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

      // 8. Matching Inventory & Assets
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
            subLabel: `Inventory · ${item.quantity} in stock · ${item.location}`,
            category: 'Inventory',
            icon: Tag,
            action: () => setActiveTab('Inventory & Assets')
          });
        });
    }

    // 9. Matching Navigation & Commands
    navActions
      .filter((a) => !q || a.label.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
      .forEach((a) => {
        results.push(a);
      });

    return results;
  }, [query, tasks, notes, subjects, decks, clients, invoices, inventory, navActions, addTask, cycleTaskStatus, setActiveTab]);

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
              placeholder="Search tasks, lecture notes, courses, or type to quick-create a task..."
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
                No matching commands, tasks, or notes found.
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
              <strong className="text-foreground">↑↓</strong> to navigate ·{' '}
              <strong className="text-foreground">Enter</strong> to run ·{' '}
              <strong className="text-foreground">Esc</strong> to close
            </span>
            <span className="hidden sm:inline">
              Tip: Type any phrase to create a task on the fly
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
