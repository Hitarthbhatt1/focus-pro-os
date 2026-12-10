import React, { useMemo, useState } from 'react';
import {
  Building2,
  FolderGit2,
  Receipt,
  MessageSquare,
  CheckCircle2,
  Clock,
  ExternalLink,
  Printer,
  Send,
  Lock,
  LogOut,
  Plus,
  Sparkles,
  Phone,
  Mail,
  Video,
  ShieldCheck,
  ArrowUpRight,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import {
  ClientDeal,
  Project,
  BusinessInvoice,
  ClientPortalMessage,
  Transaction,
  TaskPriority
} from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface ClientPortalViewProps {
  clients: ClientDeal[];
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  invoices: BusinessInvoice[];
  setInvoices: React.Dispatch<React.SetStateAction<BusinessInvoice[]>>;
  messages: ClientPortalMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ClientPortalMessage[]>>;
  preselectedClientId?: string | null;
  isStandaloneCustomerSession?: boolean;
  onExitStandaloneSession?: () => void;
  onAddTransaction?: (txn: Omit<Transaction, 'id' | 'date'>) => void;
  onAddTask?: (
    title: string,
    status: any,
    priority: TaskPriority,
    dueDate?: string,
    estimatedDuration?: number,
    subtasks?: { id: string; title: string; completed: boolean }[],
    category?: string,
    subCategory?: string
  ) => void;
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);

const CHANNELS: Array<ClientPortalMessage['channel']> = [
  'Project & Deliverables',
  'Billing & Support',
  'General'
];

export const ClientPortalView: React.FC<ClientPortalViewProps> = ({
  clients,
  projects,
  setProjects,
  invoices,
  setInvoices,
  messages,
  setMessages,
  preselectedClientId = null,
  isStandaloneCustomerSession = false,
  onExitStandaloneSession,
  onAddTransaction,
  onAddTask
}) => {
  const [loggedInClientId, setLoggedInClientId] = useState<string | null>(
    preselectedClientId || null
  );
  const [loginInput, setLoginInput] = useState('');
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [activePortalTab, setActivePortalTab] = useState<'overview' | 'projects' | 'invoices' | 'messages'>('overview');
  const [selectedChannel, setSelectedChannel] = useState<ClientPortalMessage['channel']>('Project & Deliverables');
  const [messageDraft, setMessageDraft] = useState('');
  const [replyAsRole, setReplyAsRole] = useState<'client' | 'team'>('client');

  // Request Deliverable / Change Request Modal or Form State
  const [changeRequestDraft, setChangeRequestDraft] = useState('');
  const [newMilestoneTitle, setNewMilestoneTitle] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (preselectedClientId) {
      setLoggedInClientId(preselectedClientId);
    }
  }, [preselectedClientId]);

  const activeClient = useMemo(
    () => clients.find((c) => c.id === loggedInClientId) || null,
    [clients, loggedInClientId]
  );

  const clientProjects = useMemo(() => {
    if (!activeClient) return [];
    const matched = projects.filter(
      (p) =>
        p.clientId === activeClient.id ||
        (p.clientName && p.clientName.toLowerCase() === activeClient.company.toLowerCase())
    );
    return matched;
  }, [projects, activeClient]);

  const clientInvoices = useMemo(() => {
    if (!activeClient) return [];
    return invoices.filter(
      (inv) =>
        inv.clientId === activeClient.id ||
        inv.clientName.toLowerCase() === activeClient.company.toLowerCase()
    );
  }, [invoices, activeClient]);

  const clientMessages = useMemo(() => {
    if (!activeClient) return [];
    return messages.filter(
      (m) =>
        m.clientId === activeClient.id ||
        m.clientName.toLowerCase() === activeClient.company.toLowerCase()
    );
  }, [messages, activeClient]);

  const calcInvoiceTotal = (inv: BusinessInvoice) => {
    const sub = inv.items.reduce((s, item) => s + item.quantity * item.unitPrice, 0);
    return Math.round(sub + sub * ((inv.taxRate || 0) / 100));
  };

  const portalMetrics = useMemo(() => {
    const avgProgress = clientProjects.length
      ? Math.round(clientProjects.reduce((sum, p) => sum + (p.progress || 0), 0) / clientProjects.length)
      : 0;

    const totalMilestones = clientProjects.reduce((sum, p) => sum + (p.milestones?.length || 0), 0);
    const completedMilestones = clientProjects.reduce(
      (sum, p) => sum + (p.milestones?.filter((m) => m.status === 'Completed').length || 0),
      0
    );
    const pendingSignOffs = clientProjects.reduce(
      (sum, p) => sum + (p.milestones?.filter((m) => m.status === 'Awaiting Sign-Off').length || 0),
      0
    );

    const unpaidBalance = clientInvoices
      .filter((inv) => inv.status !== 'Paid')
      .reduce((sum, inv) => sum + calcInvoiceTotal(inv), 0);

    const paidTotal = clientInvoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((sum, inv) => sum + calcInvoiceTotal(inv), 0);

    return {
      avgProgress,
      totalMilestones,
      completedMilestones,
      pendingSignOffs,
      unpaidBalance,
      paidTotal
    };
  }, [clientProjects, clientInvoices]);

  const handleCustomerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const query = loginInput.trim().toLowerCase();
    const code = accessCodeInput.trim().toLowerCase();

    if (!query && !code) {
      toast.error('Enter your client email, company name, or portal access code.');
      return;
    }

    const found = clients.find(
      (c) =>
        (query &&
          (c.email.toLowerCase() === query ||
            c.company.toLowerCase().includes(query) ||
            c.name.toLowerCase().includes(query))) ||
        (code && (c.portalAccessCode || '').toLowerCase() === code)
    );

    if (!found) {
      toast.error('No matching customer account found. Select a demo client below or check your email.');
      return;
    }

    setLoggedInClientId(found.id);
    toast.success(`Logged in to ${found.company} Client Portal`);
  };

  const handleApproveMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const updatedMilestones = (proj.milestones || []).map((ms) =>
          ms.id === milestoneId
            ? { ...ms, status: 'Completed' as const, approvedByClient: true }
            : ms
        );
        const doneCount = updatedMilestones.filter((m) => m.status === 'Completed').length;
        const nextProgress =
          updatedMilestones.length > 0
            ? Math.round((doneCount / updatedMilestones.length) * 100)
            : proj.progress;

        return {
          ...proj,
          milestones: updatedMilestones,
          progress: nextProgress,
          status: nextProgress === 100 ? 'Completed' : 'In Progress'
        };
      })
    );

    if (activeClient) {
      const targetProj = projects.find((p) => p.id === projectId);
      const targetMs = targetProj?.milestones?.find((m) => m.id === milestoneId);
      setMessages((prev) => [
        ...prev,
        {
          id: `cmsg-${Date.now()}`,
          clientId: activeClient.id,
          clientName: activeClient.company,
          senderName: activeClient.name,
          senderRole: 'client',
          channel: 'Project & Deliverables',
          message: `Approved & signed off on milestone: "${targetMs?.title || 'Deliverable'}" for ${targetProj?.title || 'Project'}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }

    toast.success('Milestone signed off and project progress updated!');
  };

  const handleAddProjectMilestone = (projectId: string) => {
    const title = (newMilestoneTitle[projectId] || '').trim();
    if (!title) return;
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const nextMilestones = [
          ...(proj.milestones || []),
          {
            id: `ms-${Date.now()}`,
            title,
            dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
            status: 'Awaiting Sign-Off' as const,
            approvedByClient: false
          }
        ];
        return { ...proj, milestones: nextMilestones };
      })
    );
    setNewMilestoneTitle((prev) => ({ ...prev, [projectId]: '' }));
    toast.success(`Added milestone "${title}" for client review.`);
  };

  const handlePayInvoice = (inv: BusinessInvoice) => {
    if (inv.status === 'Paid') return;
    const total = calcInvoiceTotal(inv);
    setInvoices((prev) =>
      prev.map((item) => (item.id === inv.id ? { ...item, status: 'Paid' } : item))
    );

    if (onAddTransaction) {
      onAddTransaction({
        title: `Client Portal Payment: ${inv.invoiceNumber} (${inv.clientName})`,
        amount: total,
        type: 'income',
        category: 'Work'
      });
    }

    if (activeClient) {
      setMessages((prev) => [
        ...prev,
        {
          id: `cmsg-${Date.now()}`,
          clientId: activeClient.id,
          clientName: activeClient.company,
          senderName: activeClient.name,
          senderRole: 'client',
          channel: 'Billing & Support',
          message: `Completed online payment of ${formatINR(total)} for Invoice ${inv.invoiceNumber}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }

    toast.success(`Payment of ${formatINR(total)} confirmed for ${inv.invoiceNumber}!`);
  };

  const handleDownloadInvoiceHTML = (inv: BusinessInvoice) => {
    const subtotal = inv.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    const taxAmt = subtotal * ((inv.taxRate || 0) / 100);
    const total = subtotal + taxAmt;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${inv.invoiceNumber}</title>
<style>body{font-family:system-ui,sans-serif;padding:40px;color:#0f172a;max-width:760px;margin:auto}h1{margin:0 0 6px}table{width:100%;border-collapse:collapse;margin:24px 0}th,td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left}th{font-size:12px;text-transform:uppercase;color:#64748b}.right{text-align:right}.totals{margin-top:16px;text-align:right;font-size:15px}</style>
</head><body><h1>Invoice ${inv.invoiceNumber}</h1><p><strong>Client:</strong> ${inv.clientName} ${inv.clientEmail ? `(${inv.clientEmail})` : ''}<br><strong>Issue Date:</strong> ${inv.issueDate} · <strong>Due:</strong> ${inv.dueDate} · <strong>Status:</strong> ${inv.status}</p>
<table><thead><tr><th>Description</th><th class="right">Qty</th><th class="right">Unit Price</th><th class="right">Line Total</th></tr></thead><tbody>
${inv.items.map((item) => `<tr><td>${item.description}</td><td class="right">${item.quantity}</td><td class="right">₹${item.unitPrice.toLocaleString('en-IN')}</td><td class="right">₹${(item.quantity * item.unitPrice).toLocaleString('en-IN')}</td></tr>`).join('')}
</tbody></table><div class="totals"><p>Subtotal: ₹${subtotal.toLocaleString('en-IN')}</p><p>Tax (${inv.taxRate}%): ₹${Math.round(taxAmt).toLocaleString('en-IN')}</p><h3>Total: ₹${Math.round(total).toLocaleString('en-IN')}</h3></div>${inv.notes ? `<p><strong>Notes:</strong> ${inv.notes}</p>` : ''}</body></html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.invoiceNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${inv.invoiceNumber}.html receipt.`);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient || !messageDraft.trim()) return;

    const newMsg: ClientPortalMessage = {
      id: `cmsg-${Date.now()}`,
      clientId: activeClient.id,
      clientName: activeClient.company,
      senderName:
        replyAsRole === 'client'
          ? `${activeClient.name} (${activeClient.company})`
          : 'Ananya Verma (Account Manager)',
      senderRole: replyAsRole,
      channel: selectedChannel,
      message: messageDraft.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newMsg]);
    setMessageDraft('');
    toast.success('Message posted to direct channel.');
  };

  const handleSubmitClientRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient || !changeRequestDraft.trim()) return;

    const text = changeRequestDraft.trim();
    if (onAddTask) {
      onAddTask(
        `[Client Portal · ${activeClient.company}] ${text}`,
        'Not started',
        'High',
        new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
        45,
        [],
        'Clients',
        activeClient.company.replace(/\s+/g, '')
      );
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `cmsg-${Date.now()}`,
        clientId: activeClient.id,
        clientName: activeClient.company,
        senderName: `${activeClient.name} (${activeClient.company})`,
        senderRole: 'client',
        channel: 'Project & Deliverables',
        message: `Submitted Action Request: "${text}"`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    setChangeRequestDraft('');
    toast.success('Request logged to project team & task queue!');
  };

  // --- VIEW 1: CUSTOMER PORTAL LOGIN GATE ---
  if (!activeClient) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
        <div className="p-8 md:p-10 rounded-3xl bg-card border border-border shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-500">
              <ShieldCheck size={16} />
              <span>CUSTOMER SELF-SERVICE PORTAL</span>
            </div>
            <h2 className="text-3xl font-extrabold font-display tracking-tight">
              Client Portal Sign-In
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Log in with your registered client email or portal access code to track live project milestones, approve deliverables, settle or download invoices, and message your dedicated account team.
            </p>

            <div className="pt-2 space-y-2.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                <span>Real-time milestone progress &amp; 1-click deliverable sign-off</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                <span>Invoice history, tax breakdowns &amp; instant online settlement</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                <span>Direct communication channels with engineering &amp; billing</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-background/70 border border-border rounded-2xl p-6 space-y-5">
            <form onSubmit={handleCustomerLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">
                  Customer Email or Company Name
                </label>
                <Input
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="e.g. elena@apexcloud.io or Apex Cloud"
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground flex items-center justify-between">
                  <span>Portal Access Code</span>
                  <span className="text-[11px] font-normal text-muted-foreground">Optional for demo</span>
                </label>
                <Input
                  value={accessCodeInput}
                  onChange={(e) => setAccessCodeInput(e.target.value)}
                  placeholder="e.g. APEX-2026"
                  className="h-11 rounded-xl font-mono"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-11 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Lock size={15} className="mr-2" />
                Access Client Portal
              </Button>
            </form>

            <div className="pt-4 border-t border-border space-y-2.5">
              <p className="text-xs font-bold text-muted-foreground">
                One-Click Customer Portal Demo Accounts:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {clients.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setLoggedInClientId(c.id);
                      toast.success(`Viewing Client Portal as ${c.name} (${c.company})`);
                    }}
                    className="p-2.5 rounded-xl bg-card hover:bg-muted/60 border border-border text-left transition-colors flex items-center justify-between gap-2 group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold truncate group-hover:text-emerald-500 transition-colors">
                        {c.company}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {c.name} · {c.portalAccessCode || 'PORTAL-2026'}
                      </p>
                    </div>
                    <ArrowUpRight size={14} className="text-muted-foreground group-hover:text-emerald-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- VIEW 2: AUTHENTICATED CUSTOMER PORTAL WORKSPACE ---
  return (
    <div className="space-y-8 pb-20 w-full">
      {/* Top Customer Portal Header Bar */}
      <div className="p-6 rounded-2xl bg-card border border-border flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="font-bold text-emerald-500 flex items-center gap-1">
              <ShieldCheck size={14} /> Verified Client Portal
            </span>
            <span>·</span>
            <span className="font-mono">{activeClient.portalAccessCode || 'PORTAL-2026'}</span>
            <span>·</span>
            <span>Account Status: {activeClient.stage}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold font-display tracking-tight flex items-center gap-2.5">
            <Building2 className="text-emerald-500" size={26} />
            <span>{activeClient.company}</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Primary Contact: <strong className="text-foreground">{activeClient.name}</strong> ({activeClient.email})
            {activeClient.phone ? ` · ${activeClient.phone}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isStandaloneCustomerSession && (
            <select
              value={activeClient.id}
              onChange={(e) => setLoggedInClientId(e.target.value)}
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
              title="Switch Customer Portal View"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  Customer: {c.company} ({c.name})
                </option>
              ))}
            </select>
          )}

          <Button
            variant="outline"
            onClick={() => {
              if (isStandaloneCustomerSession && onExitStandaloneSession) {
                onExitStandaloneSession();
              } else {
                setLoggedInClientId(null);
              }
            }}
            className="h-10 rounded-xl text-xs font-bold"
          >
            <LogOut size={14} className="mr-1.5" />
            {isStandaloneCustomerSession ? 'Sign Out of Client Portal' : 'Switch / Lock Portal'}
          </Button>
        </div>
      </div>

      {/* 4-Card Customer KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActivePortalTab('projects')}
          className="text-left p-5 rounded-2xl bg-card border border-border hover:border-emerald-500/40 transition-colors"
        >
          <p className="text-xs font-semibold text-muted-foreground">Overall Project Completion</p>
          <p className="text-2xl md:text-3xl font-extrabold font-mono tabular-nums mt-1 text-emerald-500">
            {portalMetrics.avgProgress}%
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {clientProjects.length} active {clientProjects.length === 1 ? 'project' : 'projects'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivePortalTab('projects')}
          className="text-left p-5 rounded-2xl bg-card border border-border hover:border-emerald-500/40 transition-colors"
        >
          <p className="text-xs font-semibold text-muted-foreground">Milestones &amp; Sign-Offs</p>
          <p className="text-2xl md:text-3xl font-extrabold font-mono tabular-nums mt-1">
            {portalMetrics.completedMilestones}/{portalMetrics.totalMilestones}
          </p>
          <p
            className={cn(
              'text-xs mt-1',
              portalMetrics.pendingSignOffs > 0 ? 'text-amber-500 font-semibold' : 'text-muted-foreground'
            )}
          >
            {portalMetrics.pendingSignOffs > 0
              ? `${portalMetrics.pendingSignOffs} awaiting your approval`
              : 'All delivered milestones approved'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivePortalTab('invoices')}
          className="text-left p-5 rounded-2xl bg-card border border-border hover:border-emerald-500/40 transition-colors"
        >
          <p className="text-xs font-semibold text-muted-foreground">Open Invoice Balance</p>
          <p className="text-2xl md:text-3xl font-extrabold font-mono tabular-nums mt-1">
            {formatINR(portalMetrics.unpaidBalance)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {formatINR(portalMetrics.paidTotal)} paid to date
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActivePortalTab('messages')}
          className="text-left p-5 rounded-2xl bg-card border border-border hover:border-emerald-500/40 transition-colors"
        >
          <p className="text-xs font-semibold text-muted-foreground">Direct Team Channels</p>
          <p className="text-2xl md:text-3xl font-extrabold font-mono tabular-nums mt-1">
            {clientMessages.length} Updates
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Dedicated Account Lead: Ananya V.
          </p>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-muted/40 border border-border w-fit">
        {(
          [
            { id: 'overview', label: 'Portal Overview', icon: Building2 },
            { id: 'projects', label: `Project Progress (${clientProjects.length})`, icon: FolderGit2 },
            { id: 'invoices', label: `Invoices & Billing (${clientInvoices.length})`, icon: Receipt },
            { id: 'messages', label: `Direct Communication (${clientMessages.length})`, icon: MessageSquare }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activePortalTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActivePortalTab(tab.id)}
              className={cn(
                'px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors',
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-background/60'
              )}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW (Combined Snapshot of Projects, Invoices & Direct Communication) */}
      {activePortalTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Active Projects & Deliverable Approvals + Quick Request */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                    <FolderGit2 className="text-emerald-500" size={19} />
                    Live Project Progress &amp; Milestones
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Review deliverable progress and sign off on completed stages
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePortalTab('projects')}
                  className="text-xs font-bold text-emerald-500 hover:underline"
                >
                  Full Roadmap →
                </button>
              </div>

              {clientProjects.length > 0 ? (
                <div className="space-y-4">
                  {clientProjects.map((project) => (
                    <div
                      key={project.id}
                      className="p-4 rounded-xl bg-background/60 border border-border space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-extrabold">{project.title}</h4>
                          <p className="text-xs text-muted-foreground mt-0.5">{project.description}</p>
                        </div>
                        <span className="text-sm font-mono font-extrabold text-emerald-500 tabular-nums shrink-0">
                          {project.progress}%
                        </span>
                      </div>

                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>

                      {project.milestones && project.milestones.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {project.milestones.map((ms) => (
                            <div
                              key={ms.id}
                              className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-card border border-border/70 text-xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {ms.status === 'Completed' ? (
                                  <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                                ) : ms.status === 'Awaiting Sign-Off' ? (
                                  <AlertCircle size={15} className="text-amber-500 shrink-0" />
                                ) : (
                                  <Clock size={15} className="text-muted-foreground shrink-0" />
                                )}
                                <div className="min-w-0">
                                  <p
                                    className={cn(
                                      'font-semibold truncate',
                                      ms.status === 'Completed' && 'text-muted-foreground line-through'
                                    )}
                                  >
                                    {ms.title}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground font-mono tabular-nums">
                                    Target: {ms.dueDate} · {ms.status}
                                  </p>
                                </div>
                              </div>

                              {ms.status !== 'Completed' && (
                                <Button
                                  size="sm"
                                  onClick={() => handleApproveMilestone(project.id, ms.id)}
                                  className="h-7 px-2.5 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                                >
                                  Approve &amp; Sign Off
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground py-6 text-center">
                  No active projects assigned to {activeClient.company} yet.
                </p>
              )}
            </div>

            {/* Submit Change Request / Deliverable Ticket */}
            <form
              onSubmit={handleSubmitClientRequest}
              className="p-6 rounded-2xl bg-card border border-border space-y-3"
            >
              <h4 className="text-sm font-extrabold flex items-center gap-2">
                <Sparkles size={16} className="text-emerald-500" />
                Submit a Feature Request or Feedback Ticket
              </h4>
              <p className="text-xs text-muted-foreground">
                Your request is routed straight to your project team’s action queue and logged in the communication channel.
              </p>
              <div className="flex gap-2">
                <Input
                  value={changeRequestDraft}
                  onChange={(e) => setChangeRequestDraft(e.target.value)}
                  placeholder="e.g. Add CSV export button to the regional telemetry report..."
                  className="h-10 rounded-xl text-xs"
                />
                <Button
                  type="submit"
                  className="h-10 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                >
                  Submit Request
                </Button>
              </div>
            </form>
          </div>

          {/* Right 5 cols: Recent Invoices + Direct Communication Preview */}
          <div className="lg:col-span-5 space-y-6">
            {/* Invoices Snapshot */}
            <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                    <Receipt className="text-emerald-500" size={19} />
                    Invoices &amp; Statements
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Instant online settlement &amp; downloadable tax invoices
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePortalTab('invoices')}
                  className="text-xs font-bold text-emerald-500 hover:underline"
                >
                  All Invoices →
                </button>
              </div>

              <div className="space-y-2.5">
                {clientInvoices.map((inv) => {
                  const total = calcInvoiceTotal(inv);
                  return (
                    <div
                      key={inv.id}
                      className="p-3.5 rounded-xl bg-background/60 border border-border flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold">{inv.invoiceNumber}</span>
                          <span
                            className={cn(
                              'text-[11px] font-bold',
                              inv.status === 'Paid'
                                ? 'text-emerald-500'
                                : inv.status === 'Overdue'
                                ? 'text-rose-500'
                                : 'text-amber-500'
                            )}
                          >
                            · {inv.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          Due {inv.dueDate} · {inv.items[0]?.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-sm font-extrabold tabular-nums">
                          {formatINR(total)}
                        </span>
                        {inv.status !== 'Paid' && (
                          <Button
                            size="sm"
                            onClick={() => handlePayInvoice(inv)}
                            className="h-8 px-3 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            Pay Now
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Direct Communication Snapshot */}
            <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                    <MessageSquare className="text-emerald-500" size={19} />
                    Direct Channel Feed
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Live thread with your Account Manager &amp; Engineering Lead
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePortalTab('messages')}
                  className="text-xs font-bold text-emerald-500 hover:underline"
                >
                  Open Channels →
                </button>
              </div>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                {clientMessages.slice(-4).map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'p-3 rounded-xl border text-xs space-y-1',
                      msg.senderRole === 'client'
                        ? 'bg-emerald-500/[0.06] border-emerald-500/30'
                        : 'bg-background/60 border-border'
                    )}
                  >
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="font-bold text-foreground">{msg.senderName}</span>
                      <span className="font-mono">{msg.timestamp}</span>
                    </div>
                    <p className="leading-relaxed text-foreground/90">{msg.message}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2 pt-1">
                <Input
                  value={messageDraft}
                  onChange={(e) => setMessageDraft(e.target.value)}
                  placeholder="Write a quick message to your team..."
                  className="h-9 rounded-xl text-xs"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Send size={13} />
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DETAILED PROJECT PROGRESS & DELIVERABLES */}
      {activePortalTab === 'projects' && (
        <div className="space-y-6">
          {clientProjects.map((project) => (
            <div
              key={project.id}
              className="p-6 rounded-2xl bg-card border border-border space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <div className="flex items-center gap-2.5 text-xs text-muted-foreground mb-1">
                    <span className="font-bold text-emerald-500">{project.status}</span>
                    {project.dueDate && (
                      <>
                        <span>·</span>
                        <span className="font-mono tabular-nums">Target Delivery: {project.dueDate}</span>
                      </>
                    )}
                    {project.budget && (
                      <>
                        <span>·</span>
                        <span className="font-mono tabular-nums">Allocated Budget: {formatINR(project.budget)}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-xl font-extrabold tracking-tight">{project.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{project.description}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {project.liveLink && (
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-500 text-xs font-bold flex items-center gap-1.5"
                    >
                      <ExternalLink size={14} /> Open Staging Environment
                    </a>
                  )}
                  <div className="text-right">
                    <p className="text-2xl font-mono font-extrabold text-emerald-500 tabular-nums">
                      {project.progress}%
                    </p>
                    <p className="text-[11px] text-muted-foreground">Complete</p>
                  </div>
                </div>
              </div>

              {/* Milestone Roadmap */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Milestone Roadmap &amp; Client Sign-Offs
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(project.milestones || []).map((ms, index) => (
                    <div
                      key={ms.id}
                      className="p-4 rounded-xl bg-background/60 border border-border flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-muted-foreground tabular-nums">
                            0{index + 1}
                          </span>
                          <p
                            className={cn(
                              'text-sm font-bold truncate',
                              ms.status === 'Completed' && 'line-through text-muted-foreground'
                            )}
                          >
                            {ms.title}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono tabular-nums">
                          Due {ms.dueDate} ·{' '}
                          <span
                            className={cn(
                              'font-semibold',
                              ms.status === 'Completed'
                                ? 'text-emerald-500'
                                : ms.status === 'Awaiting Sign-Off'
                                ? 'text-amber-500'
                                : 'text-muted-foreground'
                            )}
                          >
                            {ms.status}
                          </span>
                        </p>
                      </div>

                      {ms.status === 'Completed' ? (
                        <span className="text-xs font-bold text-emerald-500 flex items-center gap-1 shrink-0">
                          <CheckCircle2 size={14} /> Signed Off
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleApproveMilestone(project.id, ms.id)}
                          className="h-8 px-3 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                        >
                          Approve Stage
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Add Milestone / Deliverable Request */}
                <div className="flex gap-2 pt-2">
                  <Input
                    value={newMilestoneTitle[project.id] || ''}
                    onChange={(e) =>
                      setNewMilestoneTitle((prev) => ({ ...prev, [project.id]: e.target.value }))
                    }
                    placeholder="Propose or add a new project milestone..."
                    className="h-9 rounded-xl text-xs max-w-md"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddProjectMilestone(project.id)}
                    className="h-9 rounded-xl text-xs font-bold"
                  >
                    <Plus size={14} className="mr-1" /> Add Milestone
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: INVOICES & BILLING */}
      {activePortalTab === 'invoices' && (
        <div className="rounded-2xl bg-card border border-border overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="py-3.5 px-4 font-semibold">Invoice #</th>
                <th className="py-3.5 px-4 font-semibold">Line Items</th>
                <th className="py-3.5 px-4 font-semibold">Issue Date</th>
                <th className="py-3.5 px-4 font-semibold">Due Date</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Total (incl. GST)</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {clientInvoices.map((inv) => {
                const total = calcInvoiceTotal(inv);
                return (
                  <tr key={inv.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-4 px-4 font-mono font-bold text-xs">{inv.invoiceNumber}</td>
                    <td className="py-4 px-4">
                      {inv.items.map((item) => (
                        <div key={item.id} className="text-xs">
                          <span className="font-semibold text-foreground">{item.description}</span>{' '}
                          <span className="text-muted-foreground font-mono">
                            ({item.quantity} × {formatINR(item.unitPrice)})
                          </span>
                        </div>
                      ))}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-muted-foreground tabular-nums">
                      {inv.issueDate}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-muted-foreground tabular-nums">
                      {inv.dueDate}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={cn(
                          'text-xs font-bold',
                          inv.status === 'Paid'
                            ? 'text-emerald-500'
                            : inv.status === 'Overdue'
                            ? 'text-rose-500'
                            : 'text-amber-500'
                        )}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-extrabold tabular-nums">
                      {formatINR(total)}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {inv.status !== 'Paid' && (
                          <Button
                            size="sm"
                            onClick={() => handlePayInvoice(inv)}
                            className="h-8 px-3 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            Pay Invoice
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownloadInvoiceHTML(inv)}
                          className="h-8 px-2.5 rounded-lg text-xs font-bold"
                        >
                          <Printer size={13} className="mr-1" /> Receipt
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: DIRECT COMMUNICATION CHANNELS */}
      {activePortalTab === 'messages' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Channels & Dedicated Contacts Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Communication Channels
              </h4>
              <div className="space-y-1.5">
                {CHANNELS.map((ch) => {
                  const count = clientMessages.filter((m) => m.channel === ch).length;
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setSelectedChannel(ch)}
                      className={cn(
                        'w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-colors',
                        selectedChannel === ch
                          ? 'bg-emerald-600 text-white'
                          : 'bg-background/60 hover:bg-muted text-foreground border border-border/60'
                      )}
                    >
                      <span># {ch}</span>
                      <span className="font-mono text-[11px] opacity-80">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Your Dedicated Account Team
              </h4>
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-background/60 border border-border space-y-1">
                  <p className="font-extrabold">Ananya Verma</p>
                  <p className="text-muted-foreground">Client Success &amp; Operations Lead</p>
                  <div className="flex items-center gap-3 pt-1 text-emerald-500 font-semibold">
                    <a href="mailto:ananya@focuspro.os" className="flex items-center gap-1 hover:underline">
                      <Mail size={12} /> Email
                    </a>
                    <a href="tel:+919811234000" className="flex items-center gap-1 hover:underline">
                      <Phone size={12} /> Direct Line
                    </a>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-background/60 border border-border space-y-1">
                  <p className="font-extrabold">Hitarth Bhatt</p>
                  <p className="text-muted-foreground">Principal Systems Architect</p>
                  <button
                    type="button"
                    onClick={() => {
                      if (onAddTask) {
                        onAddTask(
                          `Schedule Live Sync Call with ${activeClient.company} (${activeClient.name})`,
                          'Not started',
                          'High',
                          new Date(Date.now() + 86400000).toISOString().split('T')[0],
                          30,
                          [],
                          'Clients',
                          'ClientCall'
                        );
                      }
                      toast.success(`Requested a live video sync with your account team!`);
                    }}
                    className="pt-1 text-emerald-500 font-bold flex items-center gap-1 hover:underline"
                  >
                    <Video size={13} /> Request Live Video Sync
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Live Thread Box */}
          <div className="lg:col-span-8 p-6 rounded-2xl bg-card border border-border flex flex-col justify-between min-h-[460px]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border mb-4">
                <div>
                  <h3 className="text-base font-extrabold"># {selectedChannel}</h3>
                  <p className="text-xs text-muted-foreground">
                    Direct encrypted thread between {activeClient.company} and Focus Pro Operations
                  </p>
                </div>

                {!isStandaloneCustomerSession && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-muted-foreground">Post as:</span>
                    <button
                      type="button"
                      onClick={() => setReplyAsRole('client')}
                      className={cn(
                        'px-2.5 py-1 rounded-lg font-bold border',
                        replyAsRole === 'client'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-background border-border text-muted-foreground'
                      )}
                    >
                      <UserCheck size={12} className="inline mr-1" />
                      Customer
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyAsRole('team')}
                      className={cn(
                        'px-2.5 py-1 rounded-lg font-bold border',
                        replyAsRole === 'team'
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-background border-border text-muted-foreground'
                      )}
                    >
                      Account Team
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
                {clientMessages
                  .filter((m) => m.channel === selectedChannel)
                  .map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        'p-4 rounded-2xl border text-xs space-y-1.5',
                        msg.senderRole === 'client'
                          ? 'bg-emerald-500/[0.06] border-emerald-500/30 ml-4'
                          : 'bg-background/70 border-border mr-4'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-foreground">{msg.senderName}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">{msg.timestamp}</span>
                      </div>
                      <p className="leading-relaxed text-foreground/90">{msg.message}</p>
                    </div>
                  ))}

                {clientMessages.filter((m) => m.channel === selectedChannel).length === 0 && (
                  <p className="text-xs text-muted-foreground py-12 text-center">
                    No messages in #{selectedChannel} yet. Start the conversation below!
                  </p>
                )}
              </div>
            </div>

            <form onSubmit={handleSendMessage} className="mt-4 pt-4 border-t border-border flex gap-2">
              <Input
                value={messageDraft}
                onChange={(e) => setMessageDraft(e.target.value)}
                placeholder={`Message #${selectedChannel} as ${
                  replyAsRole === 'client' ? activeClient.name : 'Account Manager'
                }...`}
                className="h-11 rounded-xl text-xs"
              />
              <Button
                type="submit"
                className="h-11 px-5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
              >
                <Send size={14} className="mr-1.5" /> Send
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
