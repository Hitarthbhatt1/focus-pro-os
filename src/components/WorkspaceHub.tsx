import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  Briefcase,
  Building2,
  Factory,
  User,
  Search,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  ClipboardList,
  Brain,
  Calendar,
  Users,
  Wallet,
  Receipt,
  Package,
  FolderGit2,
  ShoppingCart,
  Truck,
  Megaphone,
  LifeBuoy,
  FileText,
  Lock,
  Cpu,
  ShieldCheck,
  Database,
  Target,
  Leaf,
  TrendingUp,
  Sparkles,
  Globe,
  ListTodo,
  Mail,
  Award,
  ClipboardCheck
} from 'lucide-react';
import { WorkspaceMode } from '../types';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

interface WorkspaceToolItem {
  label: string;
  tab: string;
  desc: string;
  icon: React.ComponentType<any>;
}

interface WorkspaceDefinition {
  id: WorkspaceMode;
  title: string;
  subtitle: string;
  audience: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  icon: React.ComponentType<any>;
  tools: WorkspaceToolItem[];
}

// Each person role owns a distinct, sorted set of modules tailored to their daily work (zero duplication across roles).
export const WORKSPACE_DEFINITIONS: WorkspaceDefinition[] = [
  {
    id: 'student',
    title: 'Student',
    subtitle: 'Courses, assignments, exams, flashcards & study collaboration',
    audience: 'Student OS · Scholars & Learners',
    accentText: 'text-emerald-500',
    accentBg: 'bg-emerald-600 hover:bg-emerald-700',
    accentBorder: 'border-emerald-500/40',
    icon: GraduationCap,
    tools: [
      { label: 'Academic Tools', tab: 'Academic Tools', desc: 'AI Quiz Simulator, Feynman Coach & Grade Forecaster', icon: BookOpen },
      { label: 'Assignment Tracker', tab: 'Assignment Tracker', desc: 'Deadlines, submission status & coursework priorities', icon: ClipboardList },
      { label: 'Career Hub', tab: 'Career Hub', desc: 'Placements, internships & career milestones', icon: TrendingUp },
      { label: 'Collab Study Room', tab: 'Collab Study', desc: 'Live study room with shared Pomodoro timer', icon: Users },
      { label: 'Coursework', tab: 'My Courses', desc: 'Subjects, syllabus chapters & mastery progress', icon: GraduationCap },
      { label: 'Exam Tracker', tab: 'Exam Tracker', desc: 'Upcoming exam countdowns & revision plans', icon: Award },
      { label: 'Flashcards', tab: 'Flashcards', desc: 'Spaced-repetition study decks & active recall', icon: Brain },
      { label: 'Shared Pad', tab: 'Shared Pad', desc: 'Real-time collaborative study document editor', icon: FileText }
    ]
  },
  {
    id: 'business',
    title: 'Business Owner & Freelancer',
    subtitle: 'Clients, billing, customer portal, projects & daily operations',
    audience: 'Business OS · Founders, Agencies & SMBs',
    accentText: 'text-blue-500',
    accentBg: 'bg-blue-600 hover:bg-blue-700',
    accentBorder: 'border-blue-500/40',
    icon: Briefcase,
    tools: [
      { label: 'Client Portal', tab: 'Client Portal', desc: 'Customer view for project progress, invoices & chat', icon: ShieldCheck },
      { label: 'Clients & CRM', tab: 'Clients & CRM', desc: 'Leads, B2B deal pipeline & client follow-ups', icon: Building2 },
      { label: 'Inventory & Stock', tab: 'Inventory & Assets', desc: 'Product SKUs, stock levels & low-stock alerts', icon: Package },
      { label: 'Invoices & Billing', tab: 'Invoices & Billing', desc: 'GST invoicing, payment status & overdue tracking', icon: Receipt },
      { label: 'Projects', tab: 'Projects', desc: 'Client deliverables, milestones & team timelines', icon: FolderGit2 },
      { label: 'Team & SOPs', tab: 'Team & SOPs', desc: 'Team directory, workload capacity & playbooks', icon: ClipboardCheck }
    ]
  },
  {
    id: 'company',
    title: 'Company & Enterprise Leader',
    subtitle: '12-module corporate ERP, multi-company governance & workflows',
    audience: 'Company ERP · Executives & Department Heads',
    accentText: 'text-indigo-500',
    accentBg: 'bg-indigo-600 hover:bg-indigo-700',
    accentBorder: 'border-indigo-500/40',
    icon: Building2,
    tools: [
      { label: '12-Module ERP Suite', tab: 'Enterprise ERP Suite', desc: 'Multi-company command deck, KPIs & executive copilot', icon: Globe },
      { label: 'Document Vault (DMS)', tab: 'Document Management', desc: 'Version history, access levels & corporate contracts', icon: FileText },
      { label: 'ERP Admin & RBAC', tab: 'ERP Admin & RBAC', desc: 'Role permissions, workflow rules & immutable audit logs', icon: Lock },
      { label: 'HR & Payroll', tab: 'HR & Payroll', desc: 'Employee profiles, attendance, leaves & payroll runs', icon: Users },
      { label: 'Marketing & Campaigns', tab: 'Marketing & Campaigns', desc: 'Email funnels, ad spend, leads & campaign ROI', icon: Megaphone },
      { label: 'ONE Business OS v1.0', tab: 'ONE Business OS', desc: 'Q2C/P2P/H2R workflows, tax rules & approval queue', icon: Sparkles },
      { label: 'Purchase & Vendors', tab: 'Purchase & Vendors', desc: 'Suppliers, purchase orders (POs) & vendor payments', icon: Truck },
      { label: 'Sales & Quotations', tab: 'Sales & Quotations', desc: 'Quotes, confirmed orders & sales performance reports', icon: ShoppingCart },
      { label: 'Support & Helpdesk', tab: 'Support & Helpdesk', desc: 'Customer tickets, complaints & SLA escalation timers', icon: LifeBuoy }
    ]
  },
  {
    id: 'industrial',
    title: 'Plant & Industrial Manager',
    subtitle: 'Shop-floor production, machine OEE, ISO quality & bulk scale',
    audience: 'Industrial Plant · Factory & Operations Teams',
    accentText: 'text-amber-500',
    accentBg: 'bg-amber-600 hover:bg-amber-700',
    accentBorder: 'border-amber-500/40',
    icon: Factory,
    tools: [
      { label: 'Plant & Machine OEE', tab: 'Plant & Machine OEE', desc: 'Live equipment telemetry, temperature & maintenance', icon: Cpu },
      { label: 'Production & MES', tab: 'Production & MES', desc: 'Work orders, production lines, shifts & scrap tracking', icon: Factory },
      { label: 'Quality Control (QA/QC)', tab: 'Quality Control', desc: 'ISO batch inspections, defect rates & pass/hold logs', icon: ShieldCheck },
      { label: 'Scale & Bulk Engine', tab: 'Scale & Bulk Engine', desc: 'High-volume data stress testing & live server telemetry', icon: Database }
    ]
  },
  {
    id: 'personal',
    title: 'Individual (Personal Life)',
    subtitle: 'Daily habits, mindfulness, focus routines & personal insights',
    audience: 'Personal OS · Everyday Life & Growth',
    accentText: 'text-violet-500',
    accentBg: 'bg-violet-600 hover:bg-violet-700',
    accentBorder: 'border-violet-500/40',
    icon: User,
    tools: [
      { label: 'Habit Tracker', tab: 'Habit Tracker', desc: 'Daily streaks, consistency matrix & health goals', icon: Target },
      { label: 'Intelligence & Insights', tab: 'Insights', desc: 'Productivity patterns, trends & AI coaching', icon: Sparkles },
      { label: 'Zen Center', tab: 'Zen Center', desc: 'Ambient soundscapes, breathing & calm deep focus', icon: Leaf }
    ]
  }
];

// Shared core utilities that adapt to whichever workspace is active (listed once, never duplicated 5 times).
const SHARED_CORE_TOOLS: WorkspaceToolItem[] = [
  { label: 'Finance & Ledger', tab: 'Finance', desc: 'Income, expenses, cashflow & budgets', icon: Wallet },
  { label: 'Inbox', tab: 'Inbox', desc: 'Messages & priority notifications', icon: Mail },
  { label: 'Notes & Docs', tab: 'Lecture Notes', desc: 'Markdown notes & summaries', icon: FileText },
  { label: 'Planner & Schedule', tab: 'Academic Planner', desc: 'Calendar, schedule & timetable', icon: Calendar },
  { label: 'Tasks & To-Do', tab: 'To Do List', desc: 'Task queue, priorities & subtasks', icon: ListTodo }
];

interface WorkspaceHubProps {
  activeWorkspace: WorkspaceMode;
  onSelectWorkspace: (mode: WorkspaceMode, targetTab?: string) => void;
}

export const WorkspaceHub: React.FC<WorkspaceHubProps> = ({
  activeWorkspace,
  onSelectWorkspace
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | WorkspaceMode>('all');

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const seenTabs = new Set<string>();
    const matches: Array<{ workspaceId: WorkspaceMode; workspaceTitle: string; accentText: string; tool: WorkspaceToolItem }> = [];

    WORKSPACE_DEFINITIONS.forEach((ws) => {
      ws.tools.forEach((tool) => {
        if (
          !seenTabs.has(tool.tab) &&
          (tool.label.toLowerCase().includes(q) ||
            tool.desc.toLowerCase().includes(q) ||
            ws.title.toLowerCase().includes(q))
        ) {
          seenTabs.add(tool.tab);
          matches.push({ workspaceId: ws.id, workspaceTitle: ws.title, accentText: ws.accentText, tool });
        }
      });
    });

    SHARED_CORE_TOOLS.forEach((tool) => {
      if (
        !seenTabs.has(tool.tab) &&
        (tool.label.toLowerCase().includes(q) || tool.desc.toLowerCase().includes(q))
      ) {
        seenTabs.add(tool.tab);
        matches.push({
          workspaceId: activeWorkspace,
          workspaceTitle: 'Shared Core',
          accentText: 'text-emerald-500',
          tool
        });
      }
    });

    return matches.sort((a, b) => a.tool.label.localeCompare(b.tool.label));
  }, [searchQuery, activeWorkspace]);

  const visibleWorkspaces = useMemo(
    () =>
      selectedFilter === 'all'
        ? WORKSPACE_DEFINITIONS
        : WORKSPACE_DEFINITIONS.filter((w) => w.id === selectedFilter),
    [selectedFilter]
  );

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Instant Function Finder */}
      <div className="p-6 md:p-7 rounded-2xl bg-card border border-border flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-emerald-500">Organized by Person</span>
            <span aria-hidden="true">·</span>
            <span>5 Dedicated Roles</span>
            <span aria-hidden="true">·</span>
            <span>Sorted A–Z with Zero Duplicates</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Choose Your Role &amp; Toolkit
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Pick who you are to hide unrelated clutter—each person gets their own tailored sidebar, dashboard, search, and suggestions.
          </p>
        </div>

        <div className="w-full lg:w-96 space-y-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any tool (payroll, exams, invoice, OEE, CRM)..."
              className="pl-10 h-11 rounded-xl bg-background text-sm"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Active:{' '}
              <strong className="text-foreground">
                {WORKSPACE_DEFINITIONS.find((w) => w.id === activeWorkspace)?.title}
              </strong>
            </span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-emerald-500 hover:underline font-semibold"
              >
                Clear search
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Deduplicated Search Results */}
      {searchQuery.trim().length > 0 && (
        <div className="p-6 rounded-2xl bg-card border border-emerald-500/40 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold">
              Results for "{searchQuery.trim()}"
            </h3>
            <span className="text-xs font-mono tabular-nums text-muted-foreground">
              {searchResults.length} unique {searchResults.length === 1 ? 'module' : 'modules'}
            </span>
          </div>

          {searchResults.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No matching module found. Try "payroll", "invoice", "flashcards", "MES", "CRM", or "habits".
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {searchResults.map(({ workspaceId, workspaceTitle, accentText, tool }) => {
                const ToolIcon = tool.icon;
                return (
                  <button
                    key={tool.tab}
                    type="button"
                    onClick={() => onSelectWorkspace(workspaceId, tool.tab)}
                    className="p-4 rounded-xl bg-background/70 border border-border hover:border-emerald-500/50 text-left transition-all flex flex-col justify-between gap-2 group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={cn('font-semibold', accentText)}>{workspaceTitle}</span>
                        <ArrowRight size={13} className="text-muted-foreground group-hover:text-emerald-500" />
                      </div>
                      <p className="text-sm font-extrabold flex items-center gap-2">
                        <ToolIcon size={15} className={accentText} />
                        {tool.label}
                      </p>
                      <p className="text-xs text-muted-foreground">{tool.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Person Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-muted/40 border border-border w-fit">
        {(
          [
            { id: 'all', label: 'All People (5)' },
            { id: 'student', label: 'Student' },
            { id: 'business', label: 'Business Owner' },
            { id: 'company', label: 'Company Leader' },
            { id: 'industrial', label: 'Plant Manager' },
            { id: 'personal', label: 'Individual' }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedFilter(tab.id)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap',
              selectedFilter === tab.id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sorted Workspace Cards (Zero Cross-Workspace Repetition) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {visibleWorkspaces.map((ws) => {
          const WsIcon = ws.icon;
          const isCurrent = activeWorkspace === ws.id;
          return (
            <div
              key={ws.id}
              className={cn(
                'p-6 rounded-2xl bg-card border transition-all flex flex-col justify-between gap-5',
                isCurrent ? ws.accentBorder : 'border-border'
              )}
            >
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-background border border-border flex items-center justify-center shrink-0">
                      <WsIcon size={22} className={ws.accentText} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className={cn('font-semibold', ws.accentText)}>{ws.audience}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{ws.tools.length} modules</span>
                        {isCurrent && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-emerald-500 inline-flex items-center gap-1">
                              <CheckCircle2 size={12} /> Active
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-xl font-extrabold tracking-tight mt-0.5">{ws.title}</h3>
                      <p className="text-xs text-muted-foreground">{ws.subtitle}</p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={() => onSelectWorkspace(ws.id, 'Dashboard')}
                    className={cn(
                      'h-9 px-4 rounded-xl text-xs font-bold text-white shrink-0 whitespace-nowrap',
                      ws.accentBg
                    )}
                  >
                    {isCurrent ? 'Open Dashboard' : `Switch to ${ws.title.split(' ')[0]}`}
                    <ArrowRight size={14} className="ml-1.5" />
                  </Button>
                </div>

                {/* Alphabetically Sorted Unique Modules */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ws.tools.map((tool) => {
                    const ToolIcon = tool.icon;
                    return (
                      <button
                        key={tool.tab}
                        type="button"
                        onClick={() => onSelectWorkspace(ws.id, tool.tab)}
                        className="p-3 rounded-xl bg-background/60 hover:bg-background border border-border/70 hover:border-emerald-500/40 text-left transition-all flex items-start gap-2.5 group"
                      >
                        <ToolIcon size={15} className={cn('mt-0.5 shrink-0', ws.accentText)} />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold truncate group-hover:text-emerald-500 transition-colors">
                            {tool.label}
                          </p>
                          <p className="text-[11px] text-muted-foreground line-clamp-1">
                            {tool.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Shared Core Utilities (Listed Once Instead of Repeated Across Every Workspace) */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
          <div>
            <h3 className="text-base font-extrabold tracking-tight">Shared Core Utilities</h3>
            <p className="text-xs text-muted-foreground">
              Available across every workspace — opens directly inside your active workspace ({WORKSPACE_DEFINITIONS.find((w) => w.id === activeWorkspace)?.title}).
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-muted-foreground">
            {SHARED_CORE_TOOLS.length} shared tools
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SHARED_CORE_TOOLS.map((tool) => {
            const ToolIcon = tool.icon;
            return (
              <button
                key={tool.tab}
                type="button"
                onClick={() => onSelectWorkspace(activeWorkspace, tool.tab)}
                className="p-3.5 rounded-xl bg-background/60 hover:bg-background border border-border/70 hover:border-emerald-500/40 text-left transition-all flex items-start gap-2.5 group"
              >
                <ToolIcon size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate group-hover:text-emerald-500 transition-colors">
                    {tool.label}
                  </p>
                  <p className="text-[11px] text-muted-foreground line-clamp-1">{tool.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WorkspaceHub;
