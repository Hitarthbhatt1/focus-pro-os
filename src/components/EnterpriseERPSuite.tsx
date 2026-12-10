import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Users,
  Wallet,
  Briefcase,
  FolderGit2,
  Package,
  ShoppingCart,
  Truck,
  Megaphone,
  LifeBuoy,
  BarChart3,
  FileText,
  ShieldCheck,
  Plus,
  Search,
  Download,
  RefreshCw,
  Sparkles,
  Check,
  AlertTriangle,
  Lock,
  Zap,
  Server,
  Globe,
  Key,
  History,
  Trash2,
  ArrowRight,
  Sliders
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid
} from 'recharts';
import {
  ERPCompanyEntity,
  HRLeaveAttendanceRecord,
  SalesOrderQuote,
  PurchaseOrderVendor,
  MarketingCampaign,
  SupportTicket,
  EnterpriseDocument,
  ERPRolePermission,
  ERPWorkflowRule,
  ERPAuditLogEntry,
  ClientDeal,
  BusinessInvoice,
  InventoryItem,
  TeamMember,
  Project,
  Transaction,
  Budget,
  TaskPriority
} from '../types';
import {
  INITIAL_ERP_COMPANIES,
  INITIAL_HR_ATTENDANCE,
  INITIAL_SALES_ORDERS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_MARKETING_CAMPAIGNS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_ERP_DOCUMENTS,
  INITIAL_ERP_ROLES,
  INITIAL_ERP_WORKFLOWS,
  INITIAL_ERP_AUDIT_LOGS
} from '../constants';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export type ERPModuleId =
  | 'analytics'
  | 'hr'
  | 'finance'
  | 'crm'
  | 'projects'
  | 'inventory'
  | 'sales'
  | 'purchase'
  | 'marketing'
  | 'support'
  | 'documents'
  | 'admin';

interface EnterpriseERPSuiteProps {
  initialModule?: ERPModuleId;
  currentUser?: any;
  clients: ClientDeal[];
  setClients: React.Dispatch<React.SetStateAction<ClientDeal[]>>;
  invoices: BusinessInvoice[];
  setInvoices: React.Dispatch<React.SetStateAction<BusinessInvoice[]>>;
  inventory: InventoryItem[];
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  team: TeamMember[];
  setTeam: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  transactions: Transaction[];
  onAddTransaction: (txn: Omit<Transaction, 'id' | 'date'>) => void;
  budgets: Budget[];
  onAddTask: (
    title: string,
    status: any,
    priority: TaskPriority,
    dueDate?: string,
    estimatedDuration?: number,
    subtasks?: { id: string; title: string; completed: boolean }[],
    category?: string,
    subCategory?: string
  ) => void;
  onNavigateTab?: (tabName: string) => void;
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);

const ERP_MODULES: {
  id: ERPModuleId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<any>;
  description: string;
}[] = [
  {
    id: 'analytics',
    label: '10. Analytics & Customizable KPIs',
    shortLabel: 'Analytics & KPIs',
    icon: BarChart3,
    description: 'Reports, charts, cross-company KPIs, and customizable executive dashboards'
  },
  {
    id: 'hr',
    label: '1. HR Management',
    shortLabel: 'HR & Payroll',
    icon: Users,
    description: 'Employee profiles, attendance check-in, leave approvals, and payroll'
  },
  {
    id: 'finance',
    label: '2. Finance & Accounting',
    shortLabel: 'Finance & Tax',
    icon: Wallet,
    description: 'Income, expenses, invoices, GST tax ledger, and departmental budgets'
  },
  {
    id: 'crm',
    label: '3. CRM & Pipeline',
    shortLabel: 'CRM',
    icon: Briefcase,
    description: 'Customers, leads, communication channels, and B2B deal pipeline'
  },
  {
    id: 'projects',
    label: '4. Project Management',
    shortLabel: 'Projects',
    icon: FolderGit2,
    description: 'Projects, tasks, milestones, deadlines, and cross-functional teams'
  },
  {
    id: 'inventory',
    label: '5. Inventory & Warehouses',
    shortLabel: 'Inventory',
    icon: Package,
    description: 'Products, stock thresholds, multi-warehouse locations, and valuation'
  },
  {
    id: 'sales',
    label: '6. Sales Management',
    shortLabel: 'Sales & Quotes',
    icon: ShoppingCart,
    description: 'Sales orders, quotations, quote-to-cash conversion, and sales reports'
  },
  {
    id: 'purchase',
    label: '7. Purchase Management',
    shortLabel: 'Purchasing & POs',
    icon: Truck,
    description: 'Vendors, purchase orders (POs), goods receipt, and supplier payments'
  },
  {
    id: 'marketing',
    label: '8. Marketing & Campaigns',
    shortLabel: 'Marketing',
    icon: Megaphone,
    description: 'Campaigns, email marketing blasts, conversion funnel, and ROI analytics'
  },
  {
    id: 'support',
    label: '9. Support & Helpdesk',
    shortLabel: 'Support & SLA',
    icon: LifeBuoy,
    description: 'Customer complaints, SLA tickets, priority escalation, and resolution'
  },
  {
    id: 'documents',
    label: '11. Document Management',
    shortLabel: 'Documents (DMS)',
    icon: FileText,
    description: 'Enterprise files, RBAC access permissions, and version revision history'
  },
  {
    id: 'admin',
    label: '12. Administration, RBAC & Workflows',
    shortLabel: 'Admin & RBAC',
    icon: ShieldCheck,
    description: 'Roles, permissions, automation workflows, API integrations, backups & audit logs'
  }
];

export const EnterpriseERPSuite: React.FC<EnterpriseERPSuiteProps> = ({
  initialModule = 'analytics',
  currentUser,
  clients,
  setClients,
  invoices,
  setInvoices,
  inventory,
  setInventory,
  team,
  projects,
  transactions,
  onAddTransaction,
  onAddTask,
  onNavigateTab
}) => {
  const [activeModule, setActiveModule] = useState<ERPModuleId>(initialModule);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setActiveModule(initialModule);
  }, [initialModule]);

  // --- Multi-Company & RBAC State ---
  const [companies, setCompanies] = useLocalStorage<ERPCompanyEntity[]>(
    'erp_companies',
    INITIAL_ERP_COMPANIES
  );
  const [selectedCompanyId, setSelectedCompanyId] = useLocalStorage<string>(
    'erp_active_company',
    'ALL'
  );
  const [roles, setRoles] = useLocalStorage<ERPRolePermission[]>('erp_roles', INITIAL_ERP_ROLES);
  const [activeRoleId, setActiveRoleId] = useLocalStorage<string>(
    'erp_active_role_id',
    'role-super-admin'
  );

  // --- 12-Module Datasets ---
  const [hrRecords, setHrRecords] = useLocalStorage<HRLeaveAttendanceRecord[]>(
    'erp_hr_attendance',
    INITIAL_HR_ATTENDANCE
  );
  const [salesOrders, setSalesOrders] = useLocalStorage<SalesOrderQuote[]>(
    'erp_sales_orders',
    INITIAL_SALES_ORDERS
  );
  const [purchaseOrders, setPurchaseOrders] = useLocalStorage<PurchaseOrderVendor[]>(
    'erp_purchase_orders',
    INITIAL_PURCHASE_ORDERS
  );
  const [campaigns, setCampaigns] = useLocalStorage<MarketingCampaign[]>(
    'erp_marketing_campaigns',
    INITIAL_MARKETING_CAMPAIGNS
  );
  const [tickets, setTickets] = useLocalStorage<SupportTicket[]>(
    'erp_support_tickets',
    INITIAL_SUPPORT_TICKETS
  );
  const [documents, setDocuments] = useLocalStorage<EnterpriseDocument[]>(
    'erp_documents',
    INITIAL_ERP_DOCUMENTS
  );
  const [workflows, setWorkflows] = useLocalStorage<ERPWorkflowRule[]>(
    'erp_workflows',
    INITIAL_ERP_WORKFLOWS
  );
  const [auditLogs, setAuditLogs] = useLocalStorage<ERPAuditLogEntry[]>(
    'erp_audit_logs',
    INITIAL_ERP_AUDIT_LOGS
  );

  // Customizable Dashboard Widgets State
  const [dashboardWidgets, setDashboardWidgets] = useLocalStorage('erp_custom_widgets', {
    financialChart: true,
    moduleHealthGrid: true,
    workflowAutomationFeed: true,
    slaSupportAlert: true
  });
  const [showCustomizeWidgets, setShowCustomizeWidgets] = useState(false);

  // AI Executive Copilot Briefing State
  const [aiBriefing, setAiBriefing] = useState<string | null>(null);
  const [isGeneratingAiBriefing, setIsGeneratingAiBriefing] = useState(false);

  // Centralized Database & Real-Time WebSocket Sync State
  const [centralSyncStatus, setCentralSyncStatus] = useState<'Synced' | 'Syncing' | 'Local'>('Synced');
  const [connectedPeers, setConnectedPeers] = useState<number>(1);
  const wsRef = React.useRef<WebSocket | null>(null);

  const activeRole = useMemo(
    () => roles.find((r) => r.roleId === activeRoleId) || roles[0],
    [roles, activeRoleId]
  );

  const activeCompanyObj = useMemo(
    () => companies.find((c) => c.id === selectedCompanyId) || null,
    [companies, selectedCompanyId]
  );

  // Real-time WebSocket connection for multi-user ERP state & audit events
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/ws?room=enterprise-erp-central`;
    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(wsUrl);
      wsRef.current = socket;
      socket.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'presence' && typeof msg.totalGlobalConnections === 'number') {
            setConnectedPeers(Math.max(1, msg.totalGlobalConnections));
          } else if (msg.type === 'enterprise:event' && msg.payload?.auditEntry) {
            setAuditLogs((prev) => [msg.payload.auditEntry, ...prev.slice(0, 199)]);
          }
        } catch {
          // ignore
        }
      };
    } catch {
      // ignore
    }
    return () => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, []);

  // Sync consolidated ERP state to centralized backend database
  const syncCentralDatabase = React.useCallback(async () => {
    setCentralSyncStatus('Syncing');
    try {
      const res = await fetch('/api/erp/central-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payload: {
            companiesCount: companies.length,
            salesOrdersCount: salesOrders.length,
            purchaseOrdersCount: purchaseOrders.length,
            ticketsCount: tickets.length,
            documentsCount: documents.length,
            workflowsCount: workflows.length
          }
        })
      });
      if (res.ok) setCentralSyncStatus('Synced');
    } catch {
      setCentralSyncStatus('Local');
    }
  }, [companies.length, salesOrders.length, purchaseOrders.length, tickets.length, documents.length, workflows.length]);

  useEffect(() => {
    const t = setTimeout(() => {
      syncCentralDatabase();
    }, 1200);
    return () => clearTimeout(t);
  }, [syncCentralDatabase]);

  // Helper to log immutable audit entry & broadcast to all connected multi-user terminals
  const recordAudit = (
    moduleName: string,
    action: string,
    severity: ERPAuditLogEntry['severity'] = 'Info'
  ) => {
    const entry: ERPAuditLogEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      actor: currentUser?.name || 'Hitarth Bhatt',
      role: activeRole.roleName,
      companyId: selectedCompanyId === 'ALL' ? 'comp-1' : selectedCompanyId,
      module: moduleName,
      action,
      severity
    };
    setAuditLogs((prev) => [entry, ...prev.slice(0, 199)]);
    fetch('/api/erp/audit-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entry })
    }).catch(() => {});

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'enterprise:event',
          payload: { auditEntry: entry }
        })
      );
    }
  };

  const ensureWritePermission = (moduleName: string): boolean => {
    if (!activeRole.canWrite) {
      toast.error(
        `RBAC Policy Blocked: Role "${activeRole.roleName}" is Read-Only and cannot modify ${moduleName}.`
      );
      recordAudit(
        moduleName,
        `Blocked write attempt under read-only role (${activeRole.roleName})`,
        'Security'
      );
      return false;
    }
    return true;
  };

  // --- Company-Filtered Views ---
  const matchesCompany = (companyId?: string) =>
    selectedCompanyId === 'ALL' || !companyId || companyId === selectedCompanyId;

  const filteredHr = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return hrRecords.filter(
      (r) =>
        matchesCompany(r.companyId) &&
        (!q ||
          r.employeeName.toLowerCase().includes(q) ||
          r.department.toLowerCase().includes(q) ||
          r.attendanceStatus.toLowerCase().includes(q))
    );
  }, [hrRecords, selectedCompanyId, searchQuery]);

  const filteredSales = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return salesOrders.filter(
      (s) =>
        matchesCompany(s.companyId) &&
        (!q ||
          s.orderNumber.toLowerCase().includes(q) ||
          s.clientName.toLowerCase().includes(q) ||
          s.itemsSummary.toLowerCase().includes(q))
    );
  }, [salesOrders, selectedCompanyId, searchQuery]);

  const filteredPurchase = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return purchaseOrders.filter(
      (p) =>
        matchesCompany(p.companyId) &&
        (!q ||
          p.poNumber.toLowerCase().includes(q) ||
          p.vendorName.toLowerCase().includes(q) ||
          p.itemsSummary.toLowerCase().includes(q))
    );
  }, [purchaseOrders, selectedCompanyId, searchQuery]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return campaigns.filter(
      (c) =>
        matchesCompany(c.companyId) &&
        (!q ||
          c.name.toLowerCase().includes(q) ||
          c.campaignCode.toLowerCase().includes(q) ||
          c.channel.toLowerCase().includes(q))
    );
  }, [campaigns, selectedCompanyId, searchQuery]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return tickets.filter(
      (t) =>
        matchesCompany(t.companyId) &&
        (!q ||
          t.ticketNumber.toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q))
    );
  }, [tickets, selectedCompanyId, searchQuery]);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return documents.filter(
      (d) =>
        matchesCompany(d.companyId) &&
        (!q ||
          d.docCode.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q))
    );
  }, [documents, selectedCompanyId, searchQuery]);

  // --- Consolidated ERP KPIs ---
  const erpMetrics = useMemo(() => {
    const totalSalesValue = filteredSales.reduce((s, o) => s + o.totalAmount, 0);
    const confirmedSalesValue = filteredSales
      .filter((o) => o.status === 'Confirmed Order' || o.status === 'Fulfilled' || o.status === 'Invoiced')
      .reduce((s, o) => s + o.totalAmount, 0);

    const totalPoSpend = filteredPurchase.reduce((s, p) => s + p.totalCost, 0);
    const totalPayroll = filteredHr.reduce((s, h) => s + h.netPay, 0);
    const pendingLeaves = filteredHr.filter((h) => h.leaveApproval === 'Pending').length;

    const totalMarketingLeads = filteredCampaigns.reduce((s, c) => s + c.leadsGenerated, 0);
    const avgMarketingRoi = filteredCampaigns.length
      ? Math.round(
          filteredCampaigns.reduce((s, c) => s + c.roiPercent, 0) / filteredCampaigns.length
        )
      : 0;

    const openTickets = filteredTickets.filter((t) => t.status !== 'Resolved').length;
    const criticalSlaTickets = filteredTickets.filter(
      (t) => t.status !== 'Resolved' && (t.priority === 'Critical' || t.slaHoursRemaining <= 4)
    ).length;

    const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    const lowStockItems = inventory.filter((i) => i.quantity <= i.minStock).length;
    const inventoryValue = inventory.reduce((s, i) => s + i.quantity * i.unitCost, 0);

    return {
      totalSalesValue,
      confirmedSalesValue,
      totalPoSpend,
      totalPayroll,
      pendingLeaves,
      totalMarketingLeads,
      avgMarketingRoi,
      openTickets,
      criticalSlaTickets,
      totalIncome,
      totalExpenses,
      lowStockItems,
      inventoryValue
    };
  }, [
    filteredSales,
    filteredPurchase,
    filteredHr,
    filteredCampaigns,
    filteredTickets,
    transactions,
    inventory
  ]);

  // --- Form States for Creating Records across Modules ---
  const [hrForm, setHrForm] = useState({
    employeeName: '',
    department: 'Engineering',
    attendanceStatus: 'Present' as HRLeaveAttendanceRecord['attendanceStatus'],
    leaveType: 'None' as NonNullable<HRLeaveAttendanceRecord['leaveType']>,
    leaveDays: '0',
    netPay: '85000'
  });

  const [salesForm, setSalesForm] = useState({
    clientName: '',
    type: 'Sales Order' as SalesOrderQuote['type'],
    itemsSummary: '',
    totalAmount: '180000',
    salesRep: 'Ananya Verma'
  });

  const [poForm, setPoForm] = useState({
    vendorName: '',
    vendorCategory: 'Raw Materials' as PurchaseOrderVendor['vendorCategory'],
    itemsSummary: '',
    totalCost: '125000',
    warehouse: 'Central Warehouse A'
  });

  const [campaignForm, setCampaignForm] = useState({
    name: '',
    channel: 'Email Marketing' as MarketingCampaign['channel'],
    budget: '100000',
    emailsSent: '15000'
  });

  const [ticketForm, setTicketForm] = useState({
    customerName: '',
    subject: '',
    category: 'Technical Issue' as SupportTicket['category'],
    priority: 'High' as SupportTicket['priority'],
    assignedAgent: 'Liam O’Connor'
  });

  const [docForm, setDocForm] = useState({
    title: '',
    category: 'Contract & SLA' as EnterpriseDocument['category'],
    accessLevel: 'Confidential RBAC' as EnterpriseDocument['accessLevel'],
    changeNote: 'Initial controlled document release'
  });

  const [companyForm, setCompanyForm] = useState({
    code: '',
    name: '',
    industry: '',
    taxId: '',
    headquarters: ''
  });

  // --- Module Action Handlers ---
  const handleAddHrRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureWritePermission('HR Management')) return;
    if (!hrForm.employeeName.trim()) {
      toast.error('Employee name is required.');
      return;
    }
    const targetComp = selectedCompanyId === 'ALL' ? 'comp-1' : selectedCompanyId;
    const rec: HRLeaveAttendanceRecord = {
      id: `hr-${Date.now()}`,
      employeeId: `emp-${Date.now()}`,
      employeeName: hrForm.employeeName.trim(),
      department: hrForm.department,
      companyId: targetComp,
      date: new Date().toISOString().split('T')[0],
      checkInTime: hrForm.attendanceStatus === 'On Leave' ? '--:--' : '09:00',
      attendanceStatus: hrForm.attendanceStatus,
      leaveType: hrForm.leaveType,
      leaveDays: Number(hrForm.leaveDays) || 0,
      leaveApproval: Number(hrForm.leaveDays) > 0 ? 'Pending' : 'N/A',
      payrollStatus: 'Scheduled',
      netPay: Math.max(0, Number(hrForm.netPay) || 0)
    };
    setHrRecords((prev) => [rec, ...prev]);
    setHrForm({
      employeeName: '',
      department: 'Engineering',
      attendanceStatus: 'Present',
      leaveType: 'None',
      leaveDays: '0',
      netPay: '85000'
    });
    recordAudit('HR Management', `Added employee attendance & payroll profile for ${rec.employeeName}`);
    toast.success(`Added HR record for ${rec.employeeName}`);
  };

  const handleDisbursePayroll = (rec: HRLeaveAttendanceRecord) => {
    if (!ensureWritePermission('HR Management')) return;
    if (!activeRole.canApproveFinancials) {
      toast.error(`Role "${activeRole.roleName}" lacks Financial Approval privilege.`);
      return;
    }
    setHrRecords((prev) =>
      prev.map((r) => (r.id === rec.id ? { ...r, payrollStatus: 'Processed' } : r))
    );
    onAddTransaction({
      title: `ERP Payroll Disbursed: ${rec.employeeName} (${rec.department})`,
      amount: rec.netPay,
      type: 'expense',
      category: 'Work'
    });
    recordAudit(
      'HR Management',
      `Disbursed payroll ${formatINR(rec.netPay)} to ${rec.employeeName} & synced to Finance Ledger`
    );
    toast.success(`Payroll ${formatINR(rec.netPay)} disbursed & posted to Finance Ledger!`);
  };

  const handleCreateSalesOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureWritePermission('Sales Management')) return;
    if (!salesForm.clientName.trim() || !salesForm.itemsSummary.trim()) {
      toast.error('Client name and order items summary are required.');
      return;
    }
    const amt = Math.max(0, Number(salesForm.totalAmount) || 0);
    const prefix = salesForm.type === 'Quotation' ? 'QT' : 'SO';
    const order: SalesOrderQuote = {
      id: `so-${Date.now()}`,
      orderNumber: `${prefix}-2026-${8800 + salesOrders.length + 1}`,
      companyId: selectedCompanyId === 'ALL' ? 'comp-1' : selectedCompanyId,
      clientName: salesForm.clientName.trim(),
      type: salesForm.type,
      status: salesForm.type === 'Quotation' ? 'Sent Quote' : 'Confirmed Order',
      itemsSummary: salesForm.itemsSummary.trim(),
      totalAmount: amt,
      taxAmount: Math.round(amt * 0.18),
      salesRep: salesForm.salesRep,
      createdAt: new Date().toISOString().split('T')[0],
      validUntil: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
    };
    setSalesOrders((prev) => [order, ...prev]);
    setSalesForm({
      clientName: '',
      type: 'Sales Order',
      itemsSummary: '',
      totalAmount: '180000',
      salesRep: 'Ananya Verma'
    });
    recordAudit(
      'Sales Management',
      `Created ${order.type} ${order.orderNumber} for ${order.clientName} (${formatINR(order.totalAmount)})`
    );
    toast.success(`Created ${order.orderNumber}`);
  };

  const handleConvertOrderToInvoice = (order: SalesOrderQuote) => {
    if (!ensureWritePermission('Sales Management')) return;
    setSalesOrders((prev) =>
      prev.map((o) =>
        o.id === order.id ? { ...o, type: 'Sales Order', status: 'Invoiced' } : o
      )
    );
    const invNum = `INV-2026-${200 + invoices.length + 1}`;
    const newInv: BusinessInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: invNum,
      clientName: order.clientName,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      status: 'Sent',
      taxRate: 18,
      items: [
        {
          id: `ii-${Date.now()}`,
          description: `${order.orderNumber}: ${order.itemsSummary}`,
          quantity: 1,
          unitPrice: order.totalAmount
        }
      ]
    };
    setInvoices((prev) => [newInv, ...prev]);
    recordAudit(
      'Sales Management',
      `Converted ${order.orderNumber} into Invoice ${invNum} (${formatINR(order.totalAmount + order.taxAmount)})`
    );
    toast.success(`Issued Invoice ${invNum} from ${order.orderNumber}!`);
  };

  const handleCreatePurchaseOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureWritePermission('Purchase Management')) return;
    if (!poForm.vendorName.trim() || !poForm.itemsSummary.trim()) {
      toast.error('Vendor name and items summary are required.');
      return;
    }
    const po: PurchaseOrderVendor = {
      id: `po-${Date.now()}`,
      poNumber: `PO-2026-${3100 + purchaseOrders.length + 1}`,
      companyId: selectedCompanyId === 'ALL' ? 'comp-1' : selectedCompanyId,
      vendorName: poForm.vendorName.trim(),
      vendorCategory: poForm.vendorCategory,
      itemsSummary: poForm.itemsSummary.trim(),
      totalCost: Math.max(0, Number(poForm.totalCost) || 0),
      status: 'Ordered',
      paymentDueDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
      warehouse: poForm.warehouse
    };
    setPurchaseOrders((prev) => [po, ...prev]);
    setPoForm({
      vendorName: '',
      vendorCategory: 'Raw Materials',
      itemsSummary: '',
      totalCost: '125000',
      warehouse: 'Central Warehouse A'
    });
    recordAudit(
      'Purchase Management',
      `Issued Purchase Order ${po.poNumber} to ${po.vendorName} (${formatINR(po.totalCost)})`
    );
    toast.success(`Issued Purchase Order ${po.poNumber}`);
  };

  const handleSettlePurchaseOrder = (po: PurchaseOrderVendor) => {
    if (!ensureWritePermission('Purchase Management')) return;
    if (!activeRole.canApproveFinancials) {
      toast.error(`Role "${activeRole.roleName}" lacks Financial Approval privilege.`);
      return;
    }
    setPurchaseOrders((prev) =>
      prev.map((item) => (item.id === po.id ? { ...item, status: 'Paid' } : item))
    );
    onAddTransaction({
      title: `Vendor PO Settled: ${po.poNumber} (${po.vendorName})`,
      amount: po.totalCost,
      type: 'expense',
      category: 'Work'
    });
    recordAudit(
      'Purchase Management',
      `Settled vendor payment ${formatINR(po.totalCost)} for ${po.poNumber}`
    );
    toast.success(`Paid ${po.poNumber} & logged expense to Finance Ledger!`);
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureWritePermission('Marketing')) return;
    if (!campaignForm.name.trim()) {
      toast.error('Campaign name is required.');
      return;
    }
    const budget = Math.max(1000, Number(campaignForm.budget) || 50000);
    const camp: MarketingCampaign = {
      id: `mkt-${Date.now()}`,
      campaignCode: `CMP-2026-Q3-0${campaigns.length + 1}`,
      companyId: selectedCompanyId === 'ALL' ? 'comp-1' : selectedCompanyId,
      name: campaignForm.name.trim(),
      channel: campaignForm.channel,
      status: 'Active',
      budget,
      spend: Math.round(budget * 0.35),
      emailsSent: Number(campaignForm.emailsSent) || 10000,
      openRatePercent: 46.5,
      leadsGenerated: 64,
      roiPercent: 290
    };
    setCampaigns((prev) => [camp, ...prev]);
    setCampaignForm({
      name: '',
      channel: 'Email Marketing',
      budget: '100000',
      emailsSent: '15000'
    });
    recordAudit('Marketing', `Launched marketing campaign ${camp.campaignCode}: ${camp.name}`);
    toast.success(`Launched campaign ${camp.campaignCode}`);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureWritePermission('Support Management')) return;
    if (!ticketForm.customerName.trim() || !ticketForm.subject.trim()) {
      toast.error('Customer name and ticket subject are required.');
      return;
    }
    const tkt: SupportTicket = {
      id: `tkt-${Date.now()}`,
      ticketNumber: `TKT-${9040 + tickets.length + 1}`,
      companyId: selectedCompanyId === 'ALL' ? 'comp-1' : selectedCompanyId,
      customerName: ticketForm.customerName.trim(),
      subject: ticketForm.subject.trim(),
      category: ticketForm.category,
      priority: ticketForm.priority,
      status: 'Open',
      assignedAgent: ticketForm.assignedAgent,
      slaHoursRemaining: ticketForm.priority === 'Critical' ? 2.0 : 8.0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setTickets((prev) => [tkt, ...prev]);
    setTicketForm({
      customerName: '',
      subject: '',
      category: 'Technical Issue',
      priority: 'High',
      assignedAgent: 'Liam O’Connor'
    });
    recordAudit(
      'Support Management',
      `Opened support ticket ${tkt.ticketNumber} (${tkt.priority}) for ${tkt.customerName}`,
      tkt.priority === 'Critical' ? 'Warning' : 'Info'
    );
    toast.success(`Created support ticket ${tkt.ticketNumber}`);
  };

  const handleCreateDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureWritePermission('Document Management')) return;
    if (!docForm.title.trim()) {
      toast.error('Document title is required.');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const doc: EnterpriseDocument = {
      id: `doc-${Date.now()}`,
      docCode: `DOC-2026-${100 + documents.length + 1}`,
      companyId: selectedCompanyId === 'ALL' ? 'comp-1' : selectedCompanyId,
      title: docForm.title.trim(),
      category: docForm.category,
      version: 'v1.0',
      accessLevel: docForm.accessLevel,
      owner: currentUser?.name || 'Hitarth Bhatt',
      updatedAt: today,
      fileSize: '1.8 MB',
      history: [
        {
          version: 'v1.0',
          updatedBy: currentUser?.name || 'Hitarth Bhatt',
          date: today,
          changeNote: docForm.changeNote.trim() || 'Initial controlled release'
        }
      ]
    };
    setDocuments((prev) => [doc, ...prev]);
    setDocForm({
      title: '',
      category: 'Contract & SLA',
      accessLevel: 'Confidential RBAC',
      changeNote: 'Initial controlled document release'
    });
    recordAudit('Document Management', `Published controlled document ${doc.docCode} (${doc.version})`);
    toast.success(`Published ${doc.docCode}`);
  };

  const handleBumpDocVersion = (doc: EnterpriseDocument) => {
    if (!ensureWritePermission('Document Management')) return;
    const parts = doc.version.replace('v', '').split('.');
    const nextMinor = (Number(parts[1]) || 0) + 1;
    const nextVer = `v${parts[0] || '1'}.${nextMinor}`;
    const today = new Date().toISOString().split('T')[0];
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === doc.id
          ? {
              ...d,
              version: nextVer,
              updatedAt: today,
              history: [
                {
                  version: nextVer,
                  updatedBy: currentUser?.name || 'Hitarth Bhatt',
                  date: today,
                  changeNote: `Committed revision ${nextVer} with RBAC compliance check`
                },
                ...d.history
              ]
            }
          : d
      )
    );
    recordAudit('Document Management', `Committed revision ${nextVer} on ${doc.docCode}`);
    toast.success(`Updated ${doc.docCode} to ${nextVer}`);
  };

  const handleRunWorkflowAutomation = (wf: ERPWorkflowRule) => {
    if (!ensureWritePermission('Administration')) return;
    const today = new Date().toISOString().split('T')[0];
    setWorkflows((prev) =>
      prev.map((r) =>
        r.id === wf.id
          ? { ...r, lastTriggeredAt: today, executionCount: r.executionCount + 1 }
          : r
      )
    );

    if (wf.id === 'wf-1') {
      const lowItems = inventory.filter((i) => i.quantity <= i.minStock);
      const targetName = lowItems[0]?.name || 'Industrial Spares Lot';
      const autoPo: PurchaseOrderVendor = {
        id: `po-auto-${Date.now()}`,
        poNumber: `PO-AUTO-${3200 + purchaseOrders.length + 1}`,
        companyId: selectedCompanyId === 'ALL' ? 'comp-1' : selectedCompanyId,
        vendorName: 'Automated Supply Chain Partner Ltd.',
        vendorCategory: 'Industrial Tooling',
        itemsSummary: `Auto-Replenishment for Low-Stock SKU: ${targetName}`,
        totalCost: 95000,
        status: 'Ordered',
        paymentDueDate: today,
        warehouse: 'Central Warehouse A'
      };
      setPurchaseOrders((prev) => [autoPo, ...prev]);
      toast.success(`Workflow executed: Auto-created ${autoPo.poNumber} for low-stock inventory!`);
    } else if (wf.id === 'wf-3') {
      const critical = tickets.find((t) => t.status !== 'Resolved');
      if (critical) {
        onAddTask(
          `SLA Escalation [${critical.ticketNumber}]: ${critical.subject}`,
          'Urgent',
          'High',
          today,
          30,
          [],
          'Operations',
          'SupportSLA'
        );
      }
      toast.success('Workflow executed: Escalated open SLA tickets to Task Queue!');
    } else {
      toast.success(`Executed automation workflow: "${wf.name}"`);
    }

    recordAudit('Administration', `Executed automation rule [${wf.id}]: ${wf.name}`, 'Warning');
  };

  const handleGenerateAiExecutiveBriefing = () => {
    setIsGeneratingAiBriefing(true);
    setTimeout(() => {
      const companyLabel = activeCompanyObj ? activeCompanyObj.name : 'All 3 Consolidated Entities';
      const briefing = `### Executive ERP Intelligence Briefing — ${companyLabel}
- **Commercial & Quote-to-Cash Health**: Confirmed Sales Orders stand at **${formatINR(erpMetrics.confirmedSalesValue)}** against **${formatINR(erpMetrics.totalPoSpend)}** in procurement commitments. Converting open quotations in *Sales Management* will unlock an additional **${formatINR(erpMetrics.totalSalesValue - erpMetrics.confirmedSalesValue)}** in top-line billing.
- **Supply Chain & Warehouse Alert**: **${erpMetrics.lowStockItems} SKUs** are currently at or below safety stock thresholds (Total Warehouse Valuation: **${formatINR(erpMetrics.inventoryValue)}**). Workflow Rule \`[wf-1]\` is armed to auto-dispatch Purchase Orders.
- **HR, Support SLA & Governance**: Monthly payroll liability is **${formatINR(erpMetrics.totalPayroll)}** with **${erpMetrics.pendingLeaves} pending leave request(s)**. Customer Support has **${erpMetrics.openTickets} open ticket(s)** (${erpMetrics.criticalSlaTickets} near SLA threshold). RBAC role **${activeRole.roleName}** is active with real-time write-behind audit logging enabled.`;
      setAiBriefing(briefing);
      setIsGeneratingAiBriefing(false);
      recordAudit('Analytics', 'Generated AI Executive Cross-Module ERP Briefing');
    }, 450);
  };

  const handleExportErpBackup = () => {
    if (!activeRole.canExportData) {
      toast.error('Current RBAC role is not permitted to export centralized database backups.');
      return;
    }
    const backup = {
      exportedAt: new Date().toISOString(),
      exportedBy: currentUser?.name || 'Hitarth Bhatt',
      activeRole: activeRole.roleName,
      companies,
      hrRecords,
      salesOrders,
      purchaseOrders,
      campaigns,
      tickets,
      documents,
      roles,
      workflows,
      auditLogs
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-pro-erp-central-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    recordAudit('Administration', 'Exported encrypted/JSON centralized multi-company ERP backup', 'Security');
    toast.success('Exported Centralized Multi-Company ERP Database Backup.');
  };

  const chartData = useMemo(
    () => [
      { name: 'Sales Orders', amount: Math.round(erpMetrics.totalSalesValue / 1000) },
      { name: 'Procurement POs', amount: Math.round(erpMetrics.totalPoSpend / 1000) },
      { name: 'HR Payroll', amount: Math.round(erpMetrics.totalPayroll / 1000) },
      { name: 'Inventory Val', amount: Math.round(erpMetrics.inventoryValue / 1000) },
      {
        name: 'CRM Pipeline',
        amount: Math.round(
          clients.reduce((s, c) => s + (Number(c.dealValue) || 0), 0) / 1000
        )
      }
    ],
    [erpMetrics, clients]
  );

  return (
    <div className="space-y-6 pb-20 w-full">
      {/* Top Enterprise ERP Command Header with Multi-Company & RBAC Switchers */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500 mb-1">
              <Globe size={14} />
              <span>12-Module Unified Enterprise Resource Planning (ERP)</span>
              <span>·</span>
              <span className="font-mono text-amber-500">
                Central DB: {centralSyncStatus} ({connectedPeers} live terminal{connectedPeers > 1 ? 's' : ''})
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Enterprise ERP Command Suite
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Centralized multi-company database with real-time WebSocket updates, role-based access control (RBAC), automated workflows, and AI executive copilot.
            </p>
          </div>

          {/* Multi-Company Switcher + Active RBAC Role Selector + AI Copilot Button */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-background border border-border rounded-xl px-3 py-1.5">
              <Building2 size={14} className="text-emerald-500 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase text-muted-foreground">
                  Multi-Company Entity
                </span>
                <select
                  value={selectedCompanyId}
                  onChange={(e) => {
                    setSelectedCompanyId(e.target.value);
                    toast.info(
                      e.target.value === 'ALL'
                        ? 'Switched to Consolidated Multi-Company View'
                        : `Switched entity to ${companies.find((c) => c.id === e.target.value)?.name}`
                    );
                  }}
                  className="bg-transparent text-xs font-extrabold focus:outline-none"
                >
                  <option value="ALL">All Consolidated Entities ({companies.length})</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.code}] {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-background border border-border rounded-xl px-3 py-1.5">
              <Lock size={14} className="text-indigo-500 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase text-muted-foreground">
                  Active RBAC Role
                </span>
                <select
                  value={activeRoleId}
                  onChange={(e) => {
                    setActiveRoleId(e.target.value);
                    const nextR = roles.find((r) => r.roleId === e.target.value);
                    toast.info(`Switched RBAC Role to: ${nextR?.roleName}`);
                  }}
                  className="bg-transparent text-xs font-extrabold focus:outline-none"
                >
                  {roles.map((r) => (
                    <option key={r.roleId} value={r.roleId}>
                      {r.roleName} {r.canWrite ? '(Read/Write)' : '(Read-Only)'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button
              onClick={handleGenerateAiExecutiveBriefing}
              disabled={isGeneratingAiBriefing}
              className="rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white h-11"
            >
              <Sparkles size={14} className="mr-1.5" />
              {isGeneratingAiBriefing ? 'Analyzing 12 Modules...' : 'AI ERP Briefing'}
            </Button>

            <Button
              variant="outline"
              onClick={handleExportErpBackup}
              className="rounded-xl text-xs font-bold h-11"
              title="Download centralized JSON backup across all 12 ERP modules"
            >
              <Download size={14} className="mr-1.5" /> Backup DB
            </Button>
          </div>
        </div>

        {/* AI Executive Briefing Banner */}
        {aiBriefing && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-emerald-500 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={14} /> AI ERP Cross-Module Diagnostic &amp; Action Plan
              </span>
              <button
                type="button"
                onClick={() => setAiBriefing(null)}
                className="text-muted-foreground hover:text-foreground font-bold"
              >
                Dismiss
              </button>
            </div>
            <div className="whitespace-pre-line leading-relaxed text-foreground/90">
              {aiBriefing}
            </div>
          </div>
        )}

        {/* 12-Module Navigation Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-border">
          {ERP_MODULES.map((mod) => {
            const Icon = mod.icon;
            const isActive = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className={cn(
                  'px-3 py-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5',
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-background/70 hover:bg-muted border-border text-foreground'
                )}
              >
                <Icon size={15} className={cn('shrink-0', isActive ? 'text-white' : 'text-emerald-500')} />
                <span className="text-xs font-bold truncate">{mod.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Global ERP Module Search & Context Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <h3 className="text-lg font-extrabold">
            {ERP_MODULES.find((m) => m.id === activeModule)?.label}
          </h3>
          <p className="text-xs text-muted-foreground">
            {ERP_MODULES.find((m) => m.id === activeModule)?.description}
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={15} />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter records across active ERP module..."
            className="pl-9 h-9 rounded-xl bg-card text-xs"
          />
        </div>
      </div>

      {/* =====================================================================
          MODULE 10: ANALYTICS, REPORTS, CHARTS, KPIS & CUSTOMIZABLE DASHBOARD
         ===================================================================== */}
      {activeModule === 'analytics' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="px-2.5 py-1 rounded-lg bg-card border border-border font-mono font-bold text-foreground">
                Entity: {activeCompanyObj ? activeCompanyObj.name : 'All Consolidated Entities'}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-card border border-border font-mono">
                Tax ID: {activeCompanyObj ? activeCompanyObj.taxId : 'Multi-GSTIN Consolidated'}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCustomizeWidgets((v) => !v)}
              className="rounded-xl text-xs font-bold"
            >
              <Sliders size={13} className="mr-1.5" /> Customize Dashboard Widgets
            </Button>
          </div>

          {showCustomizeWidgets && (
            <div className="p-4 rounded-2xl bg-card border border-border flex flex-wrap items-center gap-4 text-xs">
              <span className="font-bold text-muted-foreground uppercase">Visible KPI Widgets:</span>
              {(
                [
                  { key: 'financialChart', label: 'Cross-Module Financial Chart' },
                  { key: 'moduleHealthGrid', label: '12-Module Directory & Counts' },
                  { key: 'workflowAutomationFeed', label: 'Automation & Audit Stream' },
                  { key: 'slaSupportAlert', label: 'SLA Support & Stock Alerts' }
                ] as const
              ).map((w) => (
                <label key={w.key} className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dashboardWidgets[w.key]}
                    onChange={() =>
                      setDashboardWidgets((prev) => ({ ...prev, [w.key]: !prev[w.key] }))
                    }
                    className="rounded border-border"
                  />
                  <span>{w.label}</span>
                </label>
              ))}
            </div>
          )}

          {/* Top Executive KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-card border border-border">
              <p className="text-xs font-semibold text-muted-foreground">Sales Orders &amp; Quotes</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1 text-emerald-500">
                {formatINR(erpMetrics.totalSalesValue)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {formatINR(erpMetrics.confirmedSalesValue)} confirmed · {filteredSales.length} orders
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border">
              <p className="text-xs font-semibold text-muted-foreground">Procurement &amp; Vendor POs</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1 text-amber-500">
                {formatINR(erpMetrics.totalPoSpend)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {filteredPurchase.length} purchase orders · {erpMetrics.lowStockItems} low-stock alerts
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border">
              <p className="text-xs font-semibold text-muted-foreground">HR Payroll &amp; Attendance</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1">
                {formatINR(erpMetrics.totalPayroll)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {filteredHr.length} employees · {erpMetrics.pendingLeaves} pending leave approvals
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border">
              <p className="text-xs font-semibold text-muted-foreground">Marketing ROI &amp; Support SLA</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1 text-indigo-500">
                {erpMetrics.avgMarketingRoi}% ROI
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {erpMetrics.totalMarketingLeads} leads · {erpMetrics.openTickets} open support tickets
              </p>
            </div>
          </div>

          {dashboardWidgets.financialChart && (
            <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-base font-extrabold">
                    Consolidated Cross-Module Valuation (in ₹ Thousands)
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Live comparison across Sales Orders, Vendor Purchase Orders, HR Payroll, Warehouse Inventory, and CRM Pipeline.
                  </p>
                </div>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <RechartsTooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}K`, 'Valuation']}
                    />
                    <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {dashboardWidgets.moduleHealthGrid && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ERP_MODULES.map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.id}
                    onClick={() => setActiveModule(m.id)}
                    className="p-4 rounded-2xl bg-card border border-border hover:border-emerald-500/50 cursor-pointer transition-all flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Icon size={15} className="text-emerald-500" />
                        <h5 className="text-sm font-extrabold">{m.label}</h5>
                      </div>
                      <p className="text-xs text-muted-foreground">{m.description}</p>
                    </div>
                    <ArrowRight size={15} className="text-muted-foreground shrink-0 mt-1" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODULE 1: HR MANAGEMENT (EMPLOYEE PROFILES, ATTENDANCE, LEAVES, PAYROLL)
         ===================================================================== */}
      {activeModule === 'hr' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddHrRecord}
            className="p-5 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-6 gap-3"
          >
            <Input
              placeholder="Employee Full Name *"
              value={hrForm.employeeName}
              onChange={(e) => setHrForm({ ...hrForm, employeeName: e.target.value })}
              className="md:col-span-2"
            />
            <select
              value={hrForm.department}
              onChange={(e) => setHrForm({ ...hrForm, department: e.target.value })}
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
            >
              {['Executive', 'Engineering', 'Operations', 'Sales & CRM', 'Quality & R&D', 'Finance'].map(
                (d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                )
              )}
            </select>
            <select
              value={hrForm.attendanceStatus}
              onChange={(e) =>
                setHrForm({
                  ...hrForm,
                  attendanceStatus: e.target.value as HRLeaveAttendanceRecord['attendanceStatus']
                })
              }
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
            >
              {(['Present', 'Remote', 'On Leave', 'Late'] as const).map((st) => (
                <option key={st} value={st}>
                  Attendance: {st}
                </option>
              ))}
            </select>
            <Input
              type="number"
              placeholder="Monthly Net Pay (₹)"
              value={hrForm.netPay}
              onChange={(e) => setHrForm({ ...hrForm, netPay: e.target.value })}
            />
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
              <Plus size={14} className="mr-1" /> Add HR Record
            </Button>
          </form>

          <div className="rounded-2xl bg-card border border-border overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-3.5 px-4 font-semibold">Employee &amp; Dept</th>
                  <th className="py-3.5 px-4 font-semibold">Attendance &amp; Check-In</th>
                  <th className="py-3.5 px-4 font-semibold">Leave Request</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Monthly Net Pay</th>
                  <th className="py-3.5 px-4 font-semibold">Payroll Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">HR Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filteredHr.map((rec) => (
                  <tr key={rec.id} className="hover:bg-muted/20">
                    <td className="py-3.5 px-4">
                      <p className="font-extrabold">{rec.employeeName}</p>
                      <p className="text-xs text-muted-foreground">{rec.department}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs">
                      <span
                        className={cn(
                          'font-bold',
                          rec.attendanceStatus === 'Present'
                            ? 'text-emerald-500'
                            : rec.attendanceStatus === 'On Leave'
                            ? 'text-amber-500'
                            : 'text-indigo-500'
                        )}
                      >
                        ● {rec.attendanceStatus}
                      </span>{' '}
                      ({rec.checkInTime})
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      {rec.leaveDays > 0 ? (
                        <span>
                          {rec.leaveType} ({rec.leaveDays}d) ·{' '}
                          <strong
                            className={
                              rec.leaveApproval === 'Approved' ? 'text-emerald-500' : 'text-amber-500'
                            }
                          >
                            {rec.leaveApproval}
                          </strong>
                        </span>
                      ) : (
                        <span className="text-muted-foreground">No active leave</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-extrabold tabular-nums">
                      {formatINR(rec.netPay)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold">
                      <span
                        className={
                          rec.payrollStatus === 'Processed' ? 'text-emerald-500' : 'text-amber-500'
                        }
                      >
                        {rec.payrollStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {rec.leaveApproval === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!ensureWritePermission('HR Management')) return;
                              setHrRecords((prev) =>
                                prev.map((r) =>
                                  r.id === rec.id ? { ...r, leaveApproval: 'Approved' } : r
                                )
                              );
                              recordAudit(
                                'HR Management',
                                `Approved ${rec.leaveDays}-day ${rec.leaveType} for ${rec.employeeName}`
                              );
                              toast.success(`Approved leave for ${rec.employeeName}`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 text-xs font-bold"
                          >
                            Approve Leave
                          </button>
                        )}
                        {rec.payrollStatus !== 'Processed' && (
                          <button
                            type="button"
                            onClick={() => handleDisbursePayroll(rec)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            Disburse Payroll
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 2: FINANCE & ACCOUNTING (INCOME, EXPENSES, INVOICES, TAXES, BUDGETS)
         ===================================================================== */}
      {activeModule === 'finance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-card border border-border">
              <p className="text-xs font-semibold text-muted-foreground">Ledger Total Income</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums text-emerald-500 mt-1">
                {formatINR(erpMetrics.totalIncome)}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-card border border-border">
              <p className="text-xs font-semibold text-muted-foreground">Ledger Total Expenses</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums text-rose-500 mt-1">
                {formatINR(erpMetrics.totalExpenses)}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-card border border-border">
              <p className="text-xs font-semibold text-muted-foreground">Estimated GST Tax Liability (18%)</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums text-amber-500 mt-1">
                {formatINR(
                  filteredSales.reduce((s, o) => s + o.taxAmount, 0)
                )}
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-extrabold">Recent General Ledger Transactions &amp; Invoices</h4>
                <p className="text-xs text-muted-foreground">
                  Synchronized with Invoices, Vendor POs, and HR Payroll disbursements.
                </p>
              </div>
              {onNavigateTab && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigateTab('Invoices & Billing')}
                    className="rounded-xl text-xs font-bold"
                  >
                    Open Full Invoicing Suite
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigateTab('Finance')}
                    className="rounded-xl text-xs font-bold"
                  >
                    Open Full Finance &amp; Budgets
                  </Button>
                </div>
              )}
            </div>

            <div className="divide-y divide-border text-sm">
              {transactions.slice(0, 10).map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold">{t.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.category} · {t.date}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'font-mono font-extrabold tabular-nums',
                      t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'
                    )}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {formatINR(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 3: CRM (CUSTOMERS, LEADS, COMMUNICATION, SALES PIPELINE)
         ===================================================================== */}
      {activeModule === 'crm' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">
              Showing {clients.length} B2B customer accounts &amp; active pipelines.
            </p>
            {onNavigateTab && (
              <Button
                onClick={() => onNavigateTab('Clients & CRM')}
                className="rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Open Full CRM &amp; Client Portal Manager
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {clients.slice(0, 12).map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-2xl bg-card border border-border flex items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-extrabold text-base">{c.company}</h4>
                  <p className="text-xs text-muted-foreground">
                    {c.name} · {c.email} · Stage: <strong>{c.stage}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-extrabold text-emerald-500 tabular-nums">
                    {formatINR(c.dealValue)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSalesForm({
                        clientName: c.company,
                        type: 'Quotation',
                        itemsSummary: `Enterprise Retainer & Solution Package for ${c.company}`,
                        totalAmount: String(c.dealValue || 150000),
                        salesRep: 'Ananya Verma'
                      });
                      setActiveModule('sales');
                    }}
                    className="text-xs font-bold text-indigo-500 hover:underline mt-1"
                  >
                    + Create Quote →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 4: PROJECT MANAGEMENT (PROJECTS, TASKS, DEADLINES, TEAMS)
         ===================================================================== */}
      {activeModule === 'projects' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">
              Active enterprise deliverables, client milestones, and engineering sprints.
            </p>
            {onNavigateTab && (
              <Button
                onClick={() => onNavigateTab('Projects')}
                className="rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Open Full Project Board
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p) => (
              <div key={p.id} className="p-5 rounded-2xl bg-card border border-border space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-extrabold text-base">{p.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      Client: {p.clientName || 'Internal ERP'} · Status: {p.status}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-extrabold text-emerald-500 tabular-nums">
                    {p.progress}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${p.progress}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 5: INVENTORY (PRODUCTS, STOCK, WAREHOUSES)
         ===================================================================== */}
      {activeModule === 'inventory' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">
              Total Valuation: <strong className="font-mono">{formatINR(erpMetrics.inventoryValue)}</strong> across {inventory.length} SKUs ({erpMetrics.lowStockItems} low stock).
            </p>
            {onNavigateTab && (
              <Button
                onClick={() => onNavigateTab('Inventory & Assets')}
                className="rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Open Warehouse &amp; Spare Parts Manager
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {inventory.slice(0, 12).map((item) => {
              const isLow = item.quantity <= item.minStock;
              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-card border border-border flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-500">{item.sku}</span>
                      {isLow && (
                        <span className="text-[11px] font-bold text-amber-500 flex items-center gap-1">
                          <AlertTriangle size={12} /> Low Stock
                        </span>
                      )}
                    </div>
                    <h4 className="font-extrabold text-sm mt-0.5">{item.name}</h4>
                    <p className="text-xs text-muted-foreground">
                      Warehouse: {item.location} · Qty: <strong className="font-mono">{item.quantity}</strong> (Min {item.minStock})
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-extrabold text-sm tabular-nums">
                      {formatINR(item.quantity * item.unitCost)}
                    </p>
                    {isLow && (
                      <button
                        type="button"
                        onClick={() => {
                          setPoForm({
                            vendorName: 'Preferred Industrial Supplier',
                            vendorCategory: 'Industrial Tooling',
                            itemsSummary: `Restock 50 units of ${item.name} (${item.sku})`,
                            totalCost: String(item.unitCost * 50),
                            warehouse: item.location
                          });
                          setActiveModule('purchase');
                        }}
                        className="text-xs font-bold text-amber-500 hover:underline mt-1"
                      >
                        + Auto-Draft PO →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 6: SALES MANAGEMENT (ORDERS, QUOTATIONS, SALES REPORTS)
         ===================================================================== */}
      {activeModule === 'sales' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateSalesOrder}
            className="p-5 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-6 gap-3"
          >
            <Input
              placeholder="Customer / Company *"
              value={salesForm.clientName}
              onChange={(e) => setSalesForm({ ...salesForm, clientName: e.target.value })}
            />
            <select
              value={salesForm.type}
              onChange={(e) =>
                setSalesForm({ ...salesForm, type: e.target.value as SalesOrderQuote['type'] })
              }
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
            >
              <option value="Sales Order">Sales Order (SO)</option>
              <option value="Quotation">Quotation (QT)</option>
            </select>
            <Input
              placeholder="Line Items / Products Summary *"
              value={salesForm.itemsSummary}
              onChange={(e) => setSalesForm({ ...salesForm, itemsSummary: e.target.value })}
              className="md:col-span-2"
            />
            <Input
              type="number"
              placeholder="Order Value excl. Tax (₹)"
              value={salesForm.totalAmount}
              onChange={(e) => setSalesForm({ ...salesForm, totalAmount: e.target.value })}
            />
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
              <Plus size={14} className="mr-1" /> Create Order / Quote
            </Button>
          </form>

          <div className="rounded-2xl bg-card border border-border overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-3.5 px-4 font-semibold">Order / Quote #</th>
                  <th className="py-3.5 px-4 font-semibold">Customer</th>
                  <th className="py-3.5 px-4 font-semibold">Items Summary</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Amount (+18% GST)</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filteredSales.map((so) => (
                  <tr key={so.id} className="hover:bg-muted/20">
                    <td className="py-3.5 px-4 font-mono font-bold text-xs text-emerald-500">
                      {so.orderNumber}
                    </td>
                    <td className="py-3.5 px-4 font-bold">{so.clientName}</td>
                    <td className="py-3.5 px-4 text-xs text-muted-foreground">{so.itemsSummary}</td>
                    <td className="py-3.5 px-4 text-xs font-extrabold">{so.status}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-extrabold tabular-nums">
                      {formatINR(so.totalAmount)}
                      <span className="block text-[11px] text-muted-foreground font-normal">
                        +{formatINR(so.taxAmount)} GST
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {so.status !== 'Invoiced' && (
                          <button
                            type="button"
                            onClick={() => handleConvertOrderToInvoice(so)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            Convert to Invoice
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (!ensureWritePermission('Sales Management')) return;
                            setSalesOrders((prev) => prev.filter((item) => item.id !== so.id));
                          }}
                          className="p-1.5 text-muted-foreground hover:text-rose-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 7: PURCHASE MANAGEMENT (VENDORS, PURCHASE ORDERS, PAYMENTS)
         ===================================================================== */}
      {activeModule === 'purchase' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreatePurchaseOrder}
            className="p-5 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-6 gap-3"
          >
            <Input
              placeholder="Vendor / Supplier Name *"
              value={poForm.vendorName}
              onChange={(e) => setPoForm({ ...poForm, vendorName: e.target.value })}
            />
            <select
              value={poForm.vendorCategory}
              onChange={(e) =>
                setPoForm({
                  ...poForm,
                  vendorCategory: e.target.value as PurchaseOrderVendor['vendorCategory']
                })
              }
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
            >
              {(
                [
                  'Raw Materials',
                  'Semiconductors & PCB',
                  'Industrial Tooling',
                  'Logistics & Freight',
                  'Cloud & SaaS'
                ] as const
              ).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <Input
              placeholder="Purchase Order Line Items *"
              value={poForm.itemsSummary}
              onChange={(e) => setPoForm({ ...poForm, itemsSummary: e.target.value })}
              className="md:col-span-2"
            />
            <Input
              type="number"
              placeholder="Total PO Cost (₹)"
              value={poForm.totalCost}
              onChange={(e) => setPoForm({ ...poForm, totalCost: e.target.value })}
            />
            <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs">
              <Plus size={14} className="mr-1" /> Issue Purchase Order
            </Button>
          </form>

          <div className="rounded-2xl bg-card border border-border overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-3.5 px-4 font-semibold">PO #</th>
                  <th className="py-3.5 px-4 font-semibold">Vendor &amp; Category</th>
                  <th className="py-3.5 px-4 font-semibold">Items &amp; Destination Warehouse</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Total Cost</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filteredPurchase.map((po) => (
                  <tr key={po.id} className="hover:bg-muted/20">
                    <td className="py-3.5 px-4 font-mono font-bold text-xs text-amber-500">
                      {po.poNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold">{po.vendorName}</p>
                      <p className="text-xs text-muted-foreground">{po.vendorCategory}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-medium">{po.itemsSummary}</p>
                      <p className="text-muted-foreground">Warehouse: {po.warehouse}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-extrabold">{po.status}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-extrabold tabular-nums">
                      {formatINR(po.totalCost)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {po.status === 'Ordered' && (
                          <button
                            type="button"
                            onClick={() => {
                              if (!ensureWritePermission('Purchase Management')) return;
                              setPurchaseOrders((prev) =>
                                prev.map((p) => (p.id === po.id ? { ...p, status: 'Received' } : p))
                              );
                              recordAudit(
                                'Purchase Management',
                                `Marked goods received for ${po.poNumber} at ${po.warehouse}`
                              );
                              toast.success(`Goods received for ${po.poNumber}`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-500 text-xs font-bold"
                          >
                            Receive Goods
                          </button>
                        )}
                        {po.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => handleSettlePurchaseOrder(po)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            Pay Vendor
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 8: MARKETING (CAMPAIGNS, EMAIL MARKETING, ANALYTICS)
         ===================================================================== */}
      {activeModule === 'marketing' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCampaign}
            className="p-5 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-5 gap-3"
          >
            <Input
              placeholder="Campaign Name *"
              value={campaignForm.name}
              onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
              className="md:col-span-2"
            />
            <select
              value={campaignForm.channel}
              onChange={(e) =>
                setCampaignForm({
                  ...campaignForm,
                  channel: e.target.value as MarketingCampaign['channel']
                })
              }
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
            >
              {(['Email Marketing', 'LinkedIn B2B', 'Search SEM', 'Trade Show', 'Product Webinar'] as const).map(
                (ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                )
              )}
            </select>
            <Input
              type="number"
              placeholder="Budget (₹)"
              value={campaignForm.budget}
              onChange={(e) => setCampaignForm({ ...campaignForm, budget: e.target.value })}
            />
            <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs">
              <Plus size={14} className="mr-1" /> Launch Campaign
            </Button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredCampaigns.map((camp) => (
              <div
                key={camp.id}
                className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-indigo-500">{camp.campaignCode}</span>
                    <span className="font-extrabold text-emerald-500">{camp.roiPercent}% ROI</span>
                  </div>
                  <h4 className="font-extrabold text-base mt-1">{camp.name}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Channel: {camp.channel} · Status: {camp.status}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-muted/40 border border-border text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-muted-foreground block text-[10px]">Emails Sent</span>
                    <strong>{camp.emailsSent.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px]">Open Rate</span>
                    <strong>{camp.openRatePercent}%</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px]">B2B Leads</span>
                    <strong className="text-emerald-500">+{camp.leadsGenerated}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-border">
                  <span className="font-mono text-muted-foreground tabular-nums">
                    Spend: {formatINR(camp.spend)} / {formatINR(camp.budget)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!ensureWritePermission('Marketing')) return;
                      setCampaigns((prev) =>
                        prev.map((c) =>
                          c.id === camp.id
                            ? {
                                ...c,
                                emailsSent: c.emailsSent + 2500,
                                leadsGenerated: c.leadsGenerated + 18
                              }
                            : c
                        )
                      );
                      recordAudit('Marketing', `Dispatched +2,500 email blast on ${camp.campaignCode}`);
                      toast.success(`Sent +2,500 email marketing blast (+18 new leads)!`);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-500 font-bold"
                  >
                    + Send Email Blast
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 9: SUPPORT MANAGEMENT (COMPLAINTS, TICKETS, CUSTOMER SUPPORT)
         ===================================================================== */}
      {activeModule === 'support' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateTicket}
            className="p-5 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-5 gap-3"
          >
            <Input
              placeholder="Customer / Account Name *"
              value={ticketForm.customerName}
              onChange={(e) => setTicketForm({ ...ticketForm, customerName: e.target.value })}
            />
            <Input
              placeholder="Complaint / Support Ticket Subject *"
              value={ticketForm.subject}
              onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
              className="md:col-span-2"
            />
            <select
              value={ticketForm.priority}
              onChange={(e) =>
                setTicketForm({
                  ...ticketForm,
                  priority: e.target.value as SupportTicket['priority']
                })
              }
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
            >
              {(['Low', 'Medium', 'High', 'Critical'] as const).map((p) => (
                <option key={p} value={p}>
                  Priority: {p}
                </option>
              ))}
            </select>
            <Button type="submit" className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs">
              <Plus size={14} className="mr-1" /> Open Support Ticket
            </Button>
          </form>

          <div className="space-y-3">
            {filteredTickets.map((tkt) => (
              <div
                key={tkt.id}
                className="p-5 rounded-2xl bg-card border border-border flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-extrabold text-rose-500">{tkt.ticketNumber}</span>
                    <span>·</span>
                    <span className="font-bold">{tkt.customerName}</span>
                    <span>·</span>
                    <span className="text-muted-foreground">{tkt.category}</span>
                    <span>·</span>
                    <span
                      className={cn(
                        'font-extrabold',
                        tkt.priority === 'Critical'
                          ? 'text-rose-500'
                          : tkt.priority === 'High'
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                      )}
                    >
                      {tkt.priority} Priority
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold">{tkt.subject}</h4>
                  <p className="text-xs text-muted-foreground">
                    Assigned Agent: {tkt.assignedAgent} · SLA Remaining:{' '}
                    <strong className="font-mono">{tkt.slaHoursRemaining}h</strong>
                    {tkt.resolutionNotes && ` · Note: ${tkt.resolutionNotes}`}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-xs font-bold border',
                      tkt.status === 'Resolved'
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                    )}
                  >
                    {tkt.status}
                  </span>
                  {tkt.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!ensureWritePermission('Support Management')) return;
                        setTickets((prev) =>
                          prev.map((t) =>
                            t.id === tkt.id
                              ? {
                                  ...t,
                                  status: 'Resolved',
                                  resolutionNotes: 'Verified fix with customer & closed SLA timer.'
                                }
                              : t
                          )
                        );
                        recordAudit(
                          'Support Management',
                          `Resolved customer ticket ${tkt.ticketNumber} (${tkt.customerName})`
                        );
                        toast.success(`Resolved ticket ${tkt.ticketNumber}`);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Resolve Ticket
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 11: DOCUMENT MANAGEMENT (FILES, PERMISSIONS, DOCUMENT HISTORY)
         ===================================================================== */}
      {activeModule === 'documents' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateDocument}
            className="p-5 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-5 gap-3"
          >
            <Input
              placeholder="Document Title *"
              value={docForm.title}
              onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
              className="md:col-span-2"
            />
            <select
              value={docForm.category}
              onChange={(e) =>
                setDocForm({
                  ...docForm,
                  category: e.target.value as EnterpriseDocument['category']
                })
              }
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
            >
              {(
                [
                  'Contract & SLA',
                  'Financial Audit',
                  'ISO & Engineering Spec',
                  'HR Policy',
                  'Vendor Agreement'
                ] as const
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={docForm.accessLevel}
              onChange={(e) =>
                setDocForm({
                  ...docForm,
                  accessLevel: e.target.value as EnterpriseDocument['accessLevel']
                })
              }
              className="h-10 px-3 rounded-xl bg-background border border-border text-xs font-bold"
            >
              {(
                [
                  'Public Internal',
                  'Department Only',
                  'Confidential RBAC',
                  'Executive Only'
                ] as const
              ).map((lvl) => (
                <option key={lvl} value={lvl}>
                  Access: {lvl}
                </option>
              ))}
            </select>
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
              <Plus size={14} className="mr-1" /> Register Document
            </Button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-emerald-500">
                      {doc.docCode} · {doc.version}
                    </span>
                    <span className="font-bold text-amber-500 flex items-center gap-1">
                      <Lock size={11} /> {doc.accessLevel}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-base mt-1">{doc.title}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {doc.category} · Owner: {doc.owner} · Size: {doc.fileSize}
                  </p>

                  {/* Document Revision History */}
                  <div className="mt-3 pt-3 border-t border-border space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <History size={12} /> Document Revision History ({doc.history.length})
                    </span>
                    {doc.history.slice(0, 3).map((h, i) => (
                      <div key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                        <span className="font-mono font-bold text-foreground shrink-0">
                          [{h.version}]
                        </span>
                        <span className="truncate">
                          {h.changeNote} — <em>{h.updatedBy}</em> ({h.date})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => handleBumpDocVersion(doc)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 text-xs font-bold"
                  >
                    + Commit New Revision
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          MODULE 12: ADMINISTRATION (ROLES, PERMISSIONS, WORKFLOWS, MULTI-COMPANY, AUDIT LOGS)
         ===================================================================== */}
      {activeModule === 'admin' && (
        <div className="space-y-6">
          {/* Sub-Block A: Role-Based Permissions (RBAC Matrix) */}
          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <div>
              <h4 className="text-base font-extrabold flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-500" />
                <span>Role-Based Access Control (RBAC) Permission Matrix</span>
              </h4>
              <p className="text-xs text-muted-foreground">
                Configure granular write, financial approval, data export, and user administration privileges per role.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2.5 px-3 font-semibold">Role Name</th>
                    <th className="py-2.5 px-3 font-semibold">Scope Description</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Write Access</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Approve Financials</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Export Backup</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Manage Users</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {roles.map((r) => (
                    <tr key={r.roleId} className="hover:bg-muted/20">
                      <td className="py-3 px-3 font-extrabold text-sm">{r.roleName}</td>
                      <td className="py-3 px-3 text-muted-foreground">{r.description}</td>
                      {(
                        [
                          'canWrite',
                          'canApproveFinancials',
                          'canExportData',
                          'canManageUsers'
                        ] as const
                      ).map((permKey) => (
                        <td key={permKey} className="py-3 px-3 text-center">
                          <input
                            type="checkbox"
                            checked={r[permKey]}
                            onChange={() => {
                              setRoles((prev) =>
                                prev.map((item) =>
                                  item.roleId === r.roleId
                                    ? { ...item, [permKey]: !item[permKey] }
                                    : item
                                )
                              );
                              recordAudit(
                                'Administration',
                                `Toggled ${permKey} permission on role "${r.roleName}"`,
                                'Security'
                              );
                            }}
                            className="rounded border-border cursor-pointer"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sub-Block B: Automation & Workflows Engine */}
          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <div>
              <h4 className="text-base font-extrabold flex items-center gap-2">
                <Zap size={16} className="text-amber-500" />
                <span>Automated Enterprise Workflows &amp; Event Triggers</span>
              </h4>
              <p className="text-xs text-muted-foreground">
                Cross-module rule engine linking Inventory, Purchase Orders, Sales Invoicing, Support SLAs, and HR capacity.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workflows.map((wf) => (
                <div
                  key={wf.id}
                  className="p-4 rounded-xl bg-background border border-border flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm">{wf.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setWorkflows((prev) =>
                            prev.map((item) =>
                              item.id === wf.id ? { ...item, enabled: !item.enabled } : item
                            )
                          )
                        }
                        className={cn(
                          'px-2 py-0.5 rounded text-[11px] font-bold',
                          wf.enabled
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {wf.enabled ? 'Active' : 'Paused'}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      <strong>Trigger:</strong> {wf.trigger}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <strong>Action:</strong> {wf.action}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                    <span className="font-mono text-muted-foreground tabular-nums">
                      Runs: {wf.executionCount} · Last: {wf.lastTriggeredAt}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRunWorkflowAutomation(wf)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 font-bold"
                    >
                      Trigger Workflow Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sub-Block C: Multi-Company Entity Provisioning & API Integrations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
              <h4 className="text-base font-extrabold flex items-center gap-2">
                <Building2 size={16} className="text-emerald-500" />
                <span>Multi-Company Subsidiary &amp; Entity Registry</span>
              </h4>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!ensureWritePermission('Administration')) return;
                  if (!companyForm.code.trim() || !companyForm.name.trim()) {
                    toast.error('Company code and legal name are required.');
                    return;
                  }
                  const newComp: ERPCompanyEntity = {
                    id: `comp-${Date.now()}`,
                    code: companyForm.code.trim().toUpperCase(),
                    name: companyForm.name.trim(),
                    industry: companyForm.industry.trim() || 'Enterprise Operations',
                    currency: 'INR',
                    taxId: companyForm.taxId.trim() || 'GSTIN-24AAAAA0000A1Z5',
                    headquarters: companyForm.headquarters.trim() || 'Mumbai HQ',
                    status: 'Active'
                  };
                  setCompanies((prev) => [...prev, newComp]);
                  setCompanyForm({ code: '', name: '', industry: '', taxId: '', headquarters: '' });
                  recordAudit('Administration', `Registered new multi-company entity [${newComp.code}] ${newComp.name}`);
                  toast.success(`Registered company entity ${newComp.name}`);
                }}
                className="grid grid-cols-2 gap-2"
              >
                <Input
                  placeholder="Entity Code (e.g. APEX-EU)"
                  value={companyForm.code}
                  onChange={(e) => setCompanyForm({ ...companyForm, code: e.target.value })}
                />
                <Input
                  placeholder="Legal Entity Name *"
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                />
                <Input
                  placeholder="GSTIN / Tax Registration"
                  value={companyForm.taxId}
                  onChange={(e) => setCompanyForm({ ...companyForm, taxId: e.target.value })}
                />
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
                  + Add Subsidiary Entity
                </Button>
              </form>
              <div className="divide-y divide-border text-xs">
                {companies.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-emerald-500">[{c.code}]</span>{' '}
                      <strong className="text-sm">{c.name}</strong>
                      <p className="text-muted-foreground">
                        {c.industry} · {c.taxId} · {c.headquarters}
                      </p>
                    </div>
                    <span className="font-mono text-emerald-500 font-bold">{c.status}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
              <h4 className="text-base font-extrabold flex items-center gap-2">
                <Key size={16} className="text-indigo-500" />
                <span>API Integrations, Cloud/Local Deployment &amp; Security</span>
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-background border border-border flex items-center justify-between">
                  <div>
                    <p className="font-bold">Centralized ERP State REST API</p>
                    <p className="font-mono text-muted-foreground">GET / POST /api/erp/central-state</p>
                  </div>
                  <span className="text-emerald-500 font-bold">● Active</span>
                </div>
                <div className="p-3 rounded-xl bg-background border border-border flex items-center justify-between">
                  <div>
                    <p className="font-bold">Real-Time Multi-User WebSocket Event Bus</p>
                    <p className="font-mono text-muted-foreground">wss://.../api/ws?room=enterprise-erp-central</p>
                  </div>
                  <span className="text-emerald-500 font-bold">● Connected</span>
                </div>
                <div className="p-3 rounded-xl bg-background border border-border flex items-center justify-between">
                  <div>
                    <p className="font-bold">High-Concurrency Telemetry &amp; Stress API</p>
                    <p className="font-mono text-muted-foreground">GET /api/scale/telemetry · 5,000 req/15m</p>
                  </div>
                  <span className="text-emerald-500 font-bold">● Active</span>
                </div>
                <div className="p-3 rounded-xl bg-background border border-border flex items-center justify-between">
                  <div>
                    <p className="font-bold">Cloud &amp; Local Hybrid Deployment Mode</p>
                    <p className="text-muted-foreground">
                      Coalesced async write-behind disk engine + local offline cache + Windows/Mac/PWA
                    </p>
                  </div>
                  <span className="text-emerald-500 font-bold">● Verified</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sub-Block D: Immutable Administration Audit Logs */}
          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-base font-extrabold">Immutable Security &amp; Operational Audit Trail</h4>
                <p className="text-xs text-muted-foreground">
                  Every create, update, RBAC change, workflow execution, and financial disbursement is logged in real time.
                </p>
              </div>
              <span className="text-xs font-mono text-muted-foreground">
                {auditLogs.length} audit entries
              </span>
            </div>

            <div className="rounded-xl bg-background border border-border divide-y divide-border max-h-72 overflow-y-auto text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        'font-mono font-bold shrink-0',
                        log.severity === 'Security'
                          ? 'text-rose-500'
                          : log.severity === 'Warning'
                          ? 'text-amber-500'
                          : 'text-emerald-500'
                      )}
                    >
                      [{log.module}]
                    </span>
                    <span className="font-bold shrink-0">{log.actor}</span>
                    <span className="text-muted-foreground shrink-0">({log.role}):</span>
                    <span className="truncate">{log.action}</span>
                  </div>
                  <span className="font-mono text-muted-foreground shrink-0 tabular-nums">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
