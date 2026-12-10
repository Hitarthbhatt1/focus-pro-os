import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  FileSpreadsheet,
  Package,
  Users,
  ClipboardCheck,
  Plus,
  Trash2,
  Search,
  Download,
  Check,
  ArrowRight,
  AlertTriangle,
  Receipt,
  Printer,
  ListTodo,
  Minus,
  Factory,
  Cpu,
  ShieldCheck,
  Wrench,
  Gauge,
  Thermometer,
  Activity,
  Database,
  Server,
  Zap,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Upload
} from 'lucide-react';
import {
  ClientDeal,
  ClientStage,
  BusinessInvoice,
  InvoiceStatus,
  InventoryItem,
  TeamMember,
  OperationSOP,
  Transaction,
  TaskPriority,
  IndustrialWorkOrder,
  WorkOrderStatus,
  PlantMachineAsset,
  MachineOperationalStatus,
  QualityInspectionLog
} from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

export type BusinessHubSection =
  | 'production'
  | 'machines'
  | 'quality'
  | 'crm'
  | 'invoices'
  | 'inventory'
  | 'team'
  | 'sops'
  | 'scale';

interface BusinessOperationsHubProps {
  initialSection?: BusinessHubSection;
  workOrders: IndustrialWorkOrder[];
  setWorkOrders: React.Dispatch<React.SetStateAction<IndustrialWorkOrder[]>>;
  machines: PlantMachineAsset[];
  setMachines: React.Dispatch<React.SetStateAction<PlantMachineAsset[]>>;
  qaLogs: QualityInspectionLog[];
  setQaLogs: React.Dispatch<React.SetStateAction<QualityInspectionLog[]>>;
  clients: ClientDeal[];
  setClients: React.Dispatch<React.SetStateAction<ClientDeal[]>>;
  invoices: BusinessInvoice[];
  setInvoices: React.Dispatch<React.SetStateAction<BusinessInvoice[]>>;
  inventory: InventoryItem[];
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  team: TeamMember[];
  setTeam: React.Dispatch<React.SetStateAction<TeamMember[]>>;
  sops: OperationSOP[];
  setSops: React.Dispatch<React.SetStateAction<OperationSOP[]>>;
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
  onAddTransaction?: (txn: Omit<Transaction, 'id' | 'date'>) => void;
  onOpenClientPortal?: (clientId: string) => void;
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);

const CLIENT_STAGES: ClientStage[] = ['Lead', 'Proposal', 'Negotiation', 'Active', 'Retained', 'Archived'];
const WORK_ORDER_STATUSES: WorkOrderStatus[] = ['Queued', 'In Production', 'Quality Check', 'Completed', 'Halted'];
const MACHINE_STATUSES: MachineOperationalStatus[] = ['Running', 'Idle', 'Maintenance', 'Fault'];

export const BusinessOperationsHub: React.FC<BusinessOperationsHubProps> = ({
  initialSection = 'production',
  workOrders,
  setWorkOrders,
  machines,
  setMachines,
  qaLogs,
  setQaLogs,
  clients,
  setClients,
  invoices,
  setInvoices,
  inventory,
  setInventory,
  team,
  setTeam,
  sops,
  setSops,
  onAddTask,
  onAddTransaction,
  onOpenClientPortal
}) => {
  const [section, setSection] = useState<BusinessHubSection>(initialSection);
  const [searchTerm, setSearchTerm] = useState('');

  // High-volume windowed pagination state (prevents DOM lag on 1,000+ records)
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  // Live Multi-User & Server Concurrency Telemetry State
  const [serverTelemetry, setServerTelemetry] = useState<{
    activeWebSocketConnections: number;
    activeCollabRooms: number;
    totalRegisteredUsers: number;
    totalWorkspaceProfiles: number;
    apiRequestCount: number;
    writeBehindFlushes: number;
    pendingWriteBuffer: boolean;
    heapUsedMB: number;
    heapTotalMB: number;
    rssMB: number;
    uptimeSeconds: number;
  } | null>(null);
  const [isSeedingServerUsers, setIsSeedingServerUsers] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [liveBusEvents, setLiveBusEvents] = useState<
    { id: string; actor: string; message: string; timestamp: string }[]
  >([]);
  const wsRef = React.useRef<WebSocket | null>(null);

  // Keep section synced if parent jumps directly to a sub-tab
  React.useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // --- Industrial Work Orders (MES) State ---
  const [woStatusFilter, setWoStatusFilter] = useState<string>('All');
  const [showAddWorkOrder, setShowAddWorkOrder] = useState(false);
  const [woForm, setWoForm] = useState({
    productName: '',
    sku: '',
    productionLine: 'Line A — Precision Robotics',
    batchQuantity: '200',
    priority: 'High' as TaskPriority,
    shift: 'Shift A (06:00-14:00)' as IndustrialWorkOrder['shift'],
    supervisor: 'Hitarth Bhatt',
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    notes: ''
  });

  // --- Plant Machines & OEE State ---
  const [showAddMachine, setShowAddMachine] = useState(false);
  const [machineForm, setMachineForm] = useState({
    machineCode: '',
    name: '',
    zone: 'Bay 1 — Precision Milling',
    oeePercent: '91',
    temperatureC: '54',
    vibrationMmS: '1.2',
    cycleTimeSec: '35',
    operator: 'Floor Operator'
  });

  // --- Quality Control (QA/QC) State ---
  const [showAddQA, setShowAddQA] = useState(false);
  const [qaForm, setQaForm] = useState({
    batchCode: '',
    productName: '',
    inspector: 'Sophia Chen',
    sampleSize: '50',
    defectsFound: '0',
    result: 'Pass' as QualityInspectionLog['result'],
    notes: ''
  });

  // --- CRM State ---
  const [stageFilter, setStageFilter] = useState<string>('All');
  const [showAddClient, setShowAddClient] = useState(false);
  const [clientForm, setClientForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    stage: 'Lead' as ClientStage,
    dealValue: '25000',
    industry: '',
    nextFollowUp: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    notes: ''
  });

  // --- Invoice State ---
  const [invoiceFilter, setInvoiceFilter] = useState<string>('All');
  const [showAddInvoice, setShowAddInvoice] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState({
    clientName: '',
    clientEmail: '',
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    taxRate: '18',
    itemDesc: '',
    itemQty: '1',
    itemPrice: '15000',
    notes: ''
  });

  // --- Inventory State ---
  const [inventoryFilter, setInventoryFilter] = useState<'All' | 'LowStock'>('All');
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [assetForm, setAssetForm] = useState({
    sku: '',
    name: '',
    category: 'Hardware' as InventoryItem['category'],
    quantity: '5',
    minStock: '2',
    unitCost: '5000',
    location: 'Main Storage',
    assignedTo: ''
  });

  // --- Team State ---
  const [showAddMember, setShowAddMember] = useState(false);
  const [memberForm, setMemberForm] = useState({
    name: '',
    role: '',
    department: 'Operations' as TeamMember['department'],
    email: '',
    status: 'Active' as TeamMember['status'],
    capacityPercent: '75',
    monthlyCost: '25000',
    skills: ''
  });

  // --- SOP State ---
  const [showAddSOP, setShowAddSOP] = useState(false);
  const [sopForm, setSopForm] = useState({
    title: '',
    category: 'Standard Operating Procedure' as OperationSOP['category'],
    owner: '',
    summary: '',
    stepsText: ''
  });
  const [newStepDrafts, setNewStepDrafts] = useState<Record<string, string>>({});

  // --- Computed Metrics ---
  const metrics = useMemo(() => {
    const pipelineValue = clients
      .filter((c) => c.stage !== 'Archived')
      .reduce((sum, c) => sum + (Number(c.dealValue) || 0), 0);
    const activeClients = clients.filter((c) => c.stage === 'Active' || c.stage === 'Retained').length;

    const calcInvTotal = (inv: BusinessInvoice) => {
      const sub = inv.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
      return sub + sub * ((inv.taxRate || 0) / 100);
    };

    const paidRevenue = invoices
      .filter((i) => i.status === 'Paid')
      .reduce((sum, i) => sum + calcInvTotal(i), 0);
    const pendingReceivables = invoices
      .filter((i) => i.status === 'Sent' || i.status === 'Overdue')
      .reduce((sum, i) => sum + calcInvTotal(i), 0);

    const lowStockCount = inventory.filter((item) => item.quantity <= item.minStock).length;
    const totalInventoryValuation = inventory.reduce(
      (sum, item) => sum + item.quantity * item.unitCost,
      0
    );

    const monthlyPayroll = team.reduce((sum, m) => sum + (Number(m.monthlyCost) || 0), 0);
    const avgCapacity = team.length
      ? Math.round(team.reduce((sum, m) => sum + m.capacityPercent, 0) / team.length)
      : 0;

    // Industrial MES & Plant Telemetry Metrics
    const activeWorkOrders = workOrders.filter((w) => w.status === 'In Production' || w.status === 'Queued' || w.status === 'Quality Check').length;
    const totalBatchTarget = workOrders.reduce((sum, w) => sum + w.batchQuantity, 0);
    const totalCompletedUnits = workOrders.reduce((sum, w) => sum + w.completedUnits, 0);
    const totalScrapUnits = workOrders.reduce((sum, w) => sum + w.scrapUnits, 0);

    const avgOee = machines.length
      ? Math.round(machines.reduce((sum, m) => sum + m.oeePercent, 0) / machines.length)
      : 0;
    const runningMachines = machines.filter((m) => m.status === 'Running').length;
    const maintenanceAlerts = machines.filter((m) => m.status === 'Maintenance' || m.status === 'Fault').length;

    const totalQaSamples = qaLogs.reduce((sum, q) => sum + q.sampleSize, 0);
    const totalQaDefects = qaLogs.reduce((sum, q) => sum + q.defectsFound, 0);
    const firstPassYield = totalQaSamples > 0
      ? Math.max(0, Math.round(((totalQaSamples - totalQaDefects) / totalQaSamples) * 1000) / 10)
      : 100;

    return {
      pipelineValue,
      activeClients,
      paidRevenue,
      pendingReceivables,
      lowStockCount,
      totalInventoryValuation,
      monthlyPayroll,
      avgCapacity,
      calcInvTotal,
      activeWorkOrders,
      totalBatchTarget,
      totalCompletedUnits,
      totalScrapUnits,
      avgOee,
      runningMachines,
      maintenanceAlerts,
      firstPassYield
    };
  }, [clients, invoices, inventory, team, workOrders, machines, qaLogs]);

  // --- Handlers: Industrial Work Orders (MES) ---
  const handleCreateWorkOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!woForm.productName.trim()) {
      toast.error('Enter product or assembly name for the work order.');
      return;
    }
    const nextCode = `WO-${new Date().getFullYear()}-${400 + workOrders.length + 1}`;
    const batchQty = Math.max(1, Number(woForm.batchQuantity) || 100);
    const newWo: IndustrialWorkOrder = {
      id: `wo-${Date.now()}`,
      orderCode: nextCode,
      productName: woForm.productName.trim(),
      sku: woForm.sku.trim() || `IND-${Math.floor(100 + Math.random() * 900)}`,
      productionLine: woForm.productionLine.trim() || 'Line A — Precision Robotics',
      batchQuantity: batchQty,
      completedUnits: 0,
      scrapUnits: 0,
      status: 'In Production',
      priority: woForm.priority,
      shift: woForm.shift,
      supervisor: woForm.supervisor.trim() || 'Plant Supervisor',
      dueDate: woForm.dueDate,
      notes: woForm.notes.trim() || undefined
    };
    setWorkOrders((prev) => [newWo, ...prev]);
    setShowAddWorkOrder(false);
    setWoForm({
      productName: '',
      sku: '',
      productionLine: 'Line A — Precision Robotics',
      batchQuantity: '200',
      priority: 'High',
      shift: 'Shift A (06:00-14:00)',
      supervisor: 'Hitarth Bhatt',
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      notes: ''
    });
    toast.success(`Dispatched work order ${newWo.orderCode} to ${newWo.productionLine}`);
  };

  const handleAdjustWorkOrderUnits = (id: string, completedDelta: number, scrapDelta = 0) => {
    setWorkOrders((prev) =>
      prev.map((wo) => {
        if (wo.id !== id) return wo;
        const nextCompleted = Math.min(wo.batchQuantity, Math.max(0, wo.completedUnits + completedDelta));
        const nextScrap = Math.max(0, wo.scrapUnits + scrapDelta);
        const nextStatus: WorkOrderStatus =
          nextCompleted >= wo.batchQuantity && wo.status === 'In Production'
            ? 'Quality Check'
            : wo.status;
        return {
          ...wo,
          completedUnits: nextCompleted,
          scrapUnits: nextScrap,
          status: nextStatus
        };
      })
    );
  };

  const handleUpdateWorkOrderStatus = (id: string, status: WorkOrderStatus) => {
    setWorkOrders((prev) =>
      prev.map((wo) =>
        wo.id === id
          ? {
              ...wo,
              status,
              completedUnits: status === 'Completed' ? wo.batchQuantity : wo.completedUnits
            }
          : wo
      )
    );
    toast.success(`Work order status updated to ${status}`);
  };

  // --- Handlers: Plant Machines & OEE ---
  const handleCreateMachine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!machineForm.name.trim()) {
      toast.error('Machine name is required.');
      return;
    }
    const newMachine: PlantMachineAsset = {
      id: `mch-${Date.now()}`,
      machineCode: machineForm.machineCode.trim() || `MCH-${10 + machines.length + 1}`,
      name: machineForm.name.trim(),
      zone: machineForm.zone.trim() || 'Bay 1 — Precision Milling',
      status: 'Running',
      oeePercent: Math.min(100, Math.max(0, Number(machineForm.oeePercent) || 90)),
      temperatureC: Number(machineForm.temperatureC) || 50,
      vibrationMmS: Number(machineForm.vibrationMmS) || 1.2,
      cycleTimeSec: Math.max(1, Number(machineForm.cycleTimeSec) || 30),
      uptimeHours: 120,
      lastMaintenance: new Date().toISOString().split('T')[0],
      nextMaintenance: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      operator: machineForm.operator.trim() || 'Floor Operator'
    };
    setMachines((prev) => [newMachine, ...prev]);
    setShowAddMachine(false);
    setMachineForm({
      machineCode: '',
      name: '',
      zone: 'Bay 1 — Precision Milling',
      oeePercent: '91',
      temperatureC: '54',
      vibrationMmS: '1.2',
      cycleTimeSec: '35',
      operator: 'Floor Operator'
    });
    toast.success(`Registered machine ${newMachine.machineCode} on telemetry bus.`);
  };

  const handleUpdateMachineStatus = (id: string, nextStatus: MachineOperationalStatus) => {
    setMachines((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: nextStatus,
              lastMaintenance:
                nextStatus === 'Running' && m.status === 'Maintenance'
                  ? new Date().toISOString().split('T')[0]
                  : m.lastMaintenance
            }
          : m
      )
    );
    toast.success(`Machine telemetry status set to ${nextStatus}`);
  };

  // --- Handlers: Quality Control (QA/QC) ---
  const handleCreateQALog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaForm.batchCode.trim() || !qaForm.productName.trim()) {
      toast.error('Batch code and product name are required.');
      return;
    }
    const newLog: QualityInspectionLog = {
      id: `qa-${Date.now()}`,
      batchCode: qaForm.batchCode.trim(),
      productName: qaForm.productName.trim(),
      inspector: qaForm.inspector.trim() || 'QA Inspector',
      sampleSize: Math.max(1, Number(qaForm.sampleSize) || 50),
      defectsFound: Math.max(0, Number(qaForm.defectsFound) || 0),
      result: qaForm.result,
      notes: qaForm.notes.trim() || undefined,
      timestamp: new Date().toISOString().split('T')[0]
    };
    setQaLogs((prev) => [newLog, ...prev]);
    setShowAddQA(false);
    setQaForm({
      batchCode: '',
      productName: '',
      inspector: 'Sophia Chen',
      sampleSize: '50',
      defectsFound: '0',
      result: 'Pass',
      notes: ''
    });
    toast.success(`Logged QA inspection for batch ${newLog.batchCode} (${newLog.result})`);
  };

  // --- Handlers: CRM ---
  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientForm.name.trim() || !clientForm.company.trim()) {
      toast.error('Enter client name and company.');
      return;
    }
    const newClient: ClientDeal = {
      id: `cli-${Date.now()}`,
      name: clientForm.name.trim(),
      company: clientForm.company.trim(),
      email: clientForm.email.trim() || 'contact@company.com',
      phone: clientForm.phone.trim() || undefined,
      stage: clientForm.stage,
      dealValue: Number(clientForm.dealValue) || 0,
      nextFollowUp: clientForm.nextFollowUp || undefined,
      industry: clientForm.industry.trim() || 'General Business',
      notes: clientForm.notes.trim() || undefined,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setClients((prev) => [newClient, ...prev]);
    setClientForm({
      name: '',
      company: '',
      email: '',
      phone: '',
      stage: 'Lead',
      dealValue: '25000',
      industry: '',
      nextFollowUp: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
      notes: ''
    });
    setShowAddClient(false);
    toast.success(`Added ${newClient.company} to CRM pipeline.`);
  };

  const handleAdvanceClientStage = (id: string, nextStage: ClientStage) => {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, stage: nextStage } : c)));
    toast.success(`Updated deal stage to ${nextStage}`);
  };

  const handleStartInvoiceFromClient = (client: ClientDeal) => {
    setInvoiceForm({
      clientName: client.company,
      clientEmail: client.email,
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      taxRate: '18',
      itemDesc: `Services Retainer — ${client.company}`,
      itemQty: '1',
      itemPrice: String(client.dealValue || 15000),
      notes: `Attn: ${client.name}`
    });
    setSection('invoices');
    setShowAddInvoice(true);
  };

  // --- Handlers: Invoices ---
  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceForm.clientName.trim() || !invoiceForm.itemDesc.trim()) {
      toast.error('Client name and line item description are required.');
      return;
    }
    const nextNum = `INV-${new Date().getFullYear()}-${100 + invoices.length + 1}`;
    const newInv: BusinessInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: nextNum,
      clientName: invoiceForm.clientName.trim(),
      clientEmail: invoiceForm.clientEmail.trim() || undefined,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: invoiceForm.dueDate,
      status: 'Sent',
      taxRate: Number(invoiceForm.taxRate) || 0,
      items: [
        {
          id: `ii-${Date.now()}`,
          description: invoiceForm.itemDesc.trim(),
          quantity: Math.max(1, Number(invoiceForm.itemQty) || 1),
          unitPrice: Math.max(0, Number(invoiceForm.itemPrice) || 0)
        }
      ],
      notes: invoiceForm.notes.trim() || undefined
    };
    setInvoices((prev) => [newInv, ...prev]);
    setShowAddInvoice(false);
    setInvoiceForm({
      clientName: '',
      clientEmail: '',
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      taxRate: '18',
      itemDesc: '',
      itemQty: '1',
      itemPrice: '15000',
      notes: ''
    });
    toast.success(`Issued invoice ${newInv.invoiceNumber}`);
  };

  const handleUpdateInvoiceStatus = (inv: BusinessInvoice, nextStatus: InvoiceStatus) => {
    const wasPaid = inv.status === 'Paid';
    setInvoices((prev) => prev.map((i) => (i.id === inv.id ? { ...i, status: nextStatus } : i)));

    if (!wasPaid && nextStatus === 'Paid' && onAddTransaction) {
      const total = Math.round(metrics.calcInvTotal(inv));
      onAddTransaction({
        title: `Invoice Paid: ${inv.invoiceNumber} (${inv.clientName})`,
        amount: total,
        type: 'income',
        category: 'Work'
      });
      toast.success(`Invoice marked Paid & ${formatINR(total)} synced to Finance Ledger!`);
    } else {
      toast.success(`Invoice ${inv.invoiceNumber} set to ${nextStatus}`);
    }
  };

  const handleExportInvoiceHTML = (inv: BusinessInvoice) => {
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
    toast.success(`Exported ${inv.invoiceNumber}.html (open in any browser to Print / Save as PDF).`);
  };

  // --- Handlers: Inventory ---
  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetForm.name.trim()) {
      toast.error('Asset / item name is required.');
      return;
    }
    const newItem: InventoryItem = {
      id: `asset-${Date.now()}`,
      sku: assetForm.sku.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      name: assetForm.name.trim(),
      category: assetForm.category,
      quantity: Math.max(0, Number(assetForm.quantity) || 0),
      minStock: Math.max(0, Number(assetForm.minStock) || 0),
      unitCost: Math.max(0, Number(assetForm.unitCost) || 0),
      location: assetForm.location.trim() || 'Main Storage',
      assignedTo: assetForm.assignedTo.trim() || undefined,
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setInventory((prev) => [newItem, ...prev]);
    setShowAddAsset(false);
    setAssetForm({
      sku: '',
      name: '',
      category: 'Hardware',
      quantity: '5',
      minStock: '2',
      unitCost: '5000',
      location: 'Main Storage',
      assignedTo: ''
    });
    toast.success(`Added ${newItem.name} to Inventory.`);
  };

  const handleAdjustStock = (id: string, delta: number) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(0, item.quantity + delta),
              updatedAt: new Date().toISOString().split('T')[0]
            }
          : item
      )
    );
  };

  const handleExportInventoryCSV = () => {
    const header = 'SKU,Name,Category,Quantity,MinStock,UnitCost,TotalValue,Location,AssignedTo,UpdatedAt\n';
    const rows = inventory
      .map(
        (i) =>
          `"${i.sku}","${i.name}","${i.category}",${i.quantity},${i.minStock},${i.unitCost},${i.quantity * i.unitCost},"${i.location}","${i.assignedTo || ''}","${i.updatedAt}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-assets-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Exported Inventory CSV.');
  };

  // --- Handlers: Team ---
  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberForm.name.trim() || !memberForm.role.trim()) {
      toast.error('Member name and role are required.');
      return;
    }
    const member: TeamMember = {
      id: `tm-${Date.now()}`,
      name: memberForm.name.trim(),
      role: memberForm.role.trim(),
      department: memberForm.department,
      email: memberForm.email.trim() || 'member@focuspro.os',
      status: memberForm.status,
      capacityPercent: Math.min(100, Math.max(0, Number(memberForm.capacityPercent) || 50)),
      monthlyCost: Math.max(0, Number(memberForm.monthlyCost) || 0),
      skills: memberForm.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    };
    setTeam((prev) => [member, ...prev]);
    setShowAddMember(false);
    setMemberForm({
      name: '',
      role: '',
      department: 'Operations',
      email: '',
      status: 'Active',
      capacityPercent: '75',
      monthlyCost: '25000',
      skills: ''
    });
    toast.success(`Added ${member.name} to Team Directory.`);
  };

  // --- Handlers: SOPs ---
  const handleCreateSOP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sopForm.title.trim()) {
      toast.error('SOP or Meeting title is required.');
      return;
    }
    const steps = sopForm.stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((text, idx) => ({ id: `step-${Date.now()}-${idx}`, text, done: false }));

    const newSop: OperationSOP = {
      id: `sop-${Date.now()}`,
      title: sopForm.title.trim(),
      category: sopForm.category,
      owner: sopForm.owner.trim() || 'Operations Lead',
      updatedAt: new Date().toISOString().split('T')[0],
      summary: sopForm.summary.trim() || 'Standard operational procedure and checklist.',
      steps
    };
    setSops((prev) => [newSop, ...prev]);
    setShowAddSOP(false);
    setSopForm({
      title: '',
      category: 'Standard Operating Procedure',
      owner: '',
      summary: '',
      stepsText: ''
    });
    toast.success(`Created SOP: "${newSop.title}"`);
  };

  const handleToggleSopStep = (sopId: string, stepId: string) => {
    setSops((prev) =>
      prev.map((sop) =>
        sop.id === sopId
          ? {
              ...sop,
              steps: sop.steps.map((st) => (st.id === stepId ? { ...st, done: !st.done } : st))
            }
          : sop
      )
    );
  };

  const handleAddSopStep = (sopId: string) => {
    const text = (newStepDrafts[sopId] || '').trim();
    if (!text) return;
    setSops((prev) =>
      prev.map((sop) =>
        sop.id === sopId
          ? {
              ...sop,
              steps: [...sop.steps, { id: `step-${Date.now()}`, text, done: false }]
            }
          : sop
      )
    );
    setNewStepDrafts((prev) => ({ ...prev, [sopId]: '' }));
  };

  // Filtered Views
  const filteredWorkOrders = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return workOrders.filter((w) => {
      const matchesStatus = woStatusFilter === 'All' || w.status === woStatusFilter;
      const matchesQuery =
        !q ||
        w.orderCode.toLowerCase().includes(q) ||
        w.productName.toLowerCase().includes(q) ||
        w.sku.toLowerCase().includes(q) ||
        w.productionLine.toLowerCase().includes(q) ||
        w.supervisor.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [workOrders, woStatusFilter, searchTerm]);

  const filteredMachines = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return machines.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.machineCode.toLowerCase().includes(q) ||
        m.zone.toLowerCase().includes(q) ||
        m.operator.toLowerCase().includes(q)
    );
  }, [machines, searchTerm]);

  const filteredQaLogs = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return qaLogs.filter(
      (log) =>
        !q ||
        log.batchCode.toLowerCase().includes(q) ||
        log.productName.toLowerCase().includes(q) ||
        log.inspector.toLowerCase().includes(q)
    );
  }, [qaLogs, searchTerm]);

  const filteredClients = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return clients.filter((c) => {
      const matchesStage = stageFilter === 'All' || c.stage === stageFilter;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.industry || '').toLowerCase().includes(q);
      return matchesStage && matchesQuery;
    });
  }, [clients, stageFilter, searchTerm]);

  const filteredInvoices = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return invoices.filter((inv) => {
      const matchesStatus = invoiceFilter === 'All' || inv.status === invoiceFilter;
      const matchesQuery =
        !q ||
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.clientName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [invoices, invoiceFilter, searchTerm]);

  const filteredInventory = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return inventory.filter((item) => {
      const matchesFilter = inventoryFilter === 'All' || item.quantity <= item.minStock;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [inventory, inventoryFilter, searchTerm]);

  const filteredTeam = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return team.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q)
    );
  }, [team, searchTerm]);

  const filteredSops = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return sops.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.owner.toLowerCase().includes(q)
    );
  }, [sops, searchTerm]);

  // Reset pagination to page 1 whenever section, search, or filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [section, searchTerm, woStatusFilter, stageFilter, invoiceFilter, inventoryFilter, pageSize]);

  // Poll server concurrency telemetry and maintain real-time WebSocket multi-user operational bus
  const fetchServerTelemetry = React.useCallback(async () => {
    try {
      const res = await fetch('/api/scale/telemetry');
      if (res.ok) {
        const data = await res.json();
        setServerTelemetry(data);
      }
    } catch {
      // ignore offline
    }
  }, []);

  React.useEffect(() => {
    fetchServerTelemetry();
    const interval = setInterval(fetchServerTelemetry, 4000);
    return () => clearInterval(interval);
  }, [fetchServerTelemetry]);

  React.useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/ws?room=enterprise-live-bus`;
    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(wsUrl);
      wsRef.current = socket;
      socket.onopen = () => setWsConnected(true);
      socket.onclose = () => setWsConnected(false);
      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'enterprise:event' && msg.payload) {
            setLiveBusEvents((prev) => [msg.payload, ...prev.slice(0, 24)]);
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

  const broadcastEnterpriseEvent = (message: string, actor = 'Plant Command') => {
    const eventObj = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor,
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setLiveBusEvents((prev) => [eventObj, ...prev.slice(0, 24)]);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'enterprise:event',
          payload: eventObj
        })
      );
    }
  };

  // --- High-Volume Batch Data Generators (O(N) single state transaction) ---
  const handleBulkGenerateWorkOrders = (count = 250) => {
    const t0 = performance.now();
    const lines = [
      'Line A — Precision Robotics',
      'Line B — SMT & Assembly',
      'Line C — 5-Axis Machining',
      'Line D — Heavy Fabrication'
    ];
    const products = [
      'Harmonic Drive Gearhead Assembly',
      'Industrial PLC Logic Controller Board',
      '5-Axis Titanium Aerospace Bracket',
      'High-Torque Brushless Servo Actuator',
      'Automated Optical Sensor Array',
      'Cryogenic Valve Manifold Block'
    ];
    const shifts: IndustrialWorkOrder['shift'][] = [
      'Shift A (06:00-14:00)',
      'Shift B (14:00-22:00)',
      'Shift C (22:00-06:00)'
    ];
    const priorities: TaskPriority[] = ['High', 'Medium', 'Low'];
    const statuses: WorkOrderStatus[] = ['In Production', 'Queued', 'Quality Check', 'Completed'];
    const supervisors = ['Hitarth Bhatt', 'Vikram Patel', 'Sophia Chen', 'Aarav Mehta', 'Elena Rostova'];

    const batch: IndustrialWorkOrder[] = Array.from({ length: count }, (_, idx) => {
      const batchQty = 100 + ((idx * 35) % 900);
      const st = statuses[idx % statuses.length];
      const completed =
        st === 'Completed'
          ? batchQty
          : st === 'Queued'
          ? 0
          : Math.min(batchQty, Math.floor(batchQty * (0.25 + (idx % 7) * 0.1)));
      return {
        id: `bulk-wo-${Date.now()}-${idx}`,
        orderCode: `WO-2026-${1000 + workOrders.length + idx}`,
        productName: `${products[idx % products.length]} #${idx + 1}`,
        sku: `IND-BULK-${2000 + idx}`,
        productionLine: lines[idx % lines.length],
        batchQuantity: batchQty,
        completedUnits: completed,
        scrapUnits: idx % 5 === 0 ? (idx % 6) + 1 : 0,
        status: st,
        priority: priorities[idx % priorities.length],
        shift: shifts[idx % shifts.length],
        supervisor: supervisors[idx % supervisors.length],
        dueDate: new Date(Date.now() + ((idx % 14) + 1) * 86400000).toISOString().split('T')[0],
        notes: 'High-volume batch stress-test work order'
      };
    });

    setWorkOrders((prev) => [...batch, ...prev]);
    const elapsed = Math.round(performance.now() - t0);
    broadcastEnterpriseEvent(`Batch-dispatched +${count} Industrial Work Orders in ${elapsed}ms`);
    toast.success(`Generated +${count} Industrial Work Orders in ${elapsed}ms!`);
  };

  const handleBulkGenerateInventory = (count = 500) => {
    const t0 = performance.now();
    const categories: InventoryItem['category'][] = [
      'Hardware',
      'Lab Kit',
      'Office Supply',
      'Software License',
      'Merchandise'
    ];
    const locations = [
      'Bay 1 — Tool Crib',
      'Central Warehouse A',
      'Cold Storage Rack B',
      'SMT Component Vault',
      'Plant Floor Silo 4'
    ];
    const names = [
      'Carbide End-Mill 12mm Coated',
      'SKF Precision Spindle Bearing',
      'STM32 Industrial Microcontroller Tray',
      '24V DIN-Rail Power Supply Unit',
      'Hydraulic Pressure Sensor 400Bar',
      'Optical Rotary Encoder 4096 PPR'
    ];

    const batch: InventoryItem[] = Array.from({ length: count }, (_, idx) => {
      const minStock = 10 + (idx % 15);
      const qty = idx % 9 === 0 ? Math.max(1, minStock - 3) : minStock + 15 + (idx % 120);
      return {
        id: `bulk-inv-${Date.now()}-${idx}`,
        sku: `SKU-BLK-${10000 + inventory.length + idx}`,
        name: `${names[idx % names.length]} [Lot ${idx + 1}]`,
        category: categories[idx % categories.length],
        quantity: qty,
        minStock,
        unitCost: 450 + ((idx * 175) % 8500),
        location: locations[idx % locations.length],
        updatedAt: new Date().toISOString().split('T')[0]
      };
    });

    setInventory((prev) => [...batch, ...prev]);
    const elapsed = Math.round(performance.now() - t0);
    broadcastEnterpriseEvent(`Batch-indexed +${count} Inventory SKUs in ${elapsed}ms`);
    toast.success(`Indexed +${count} Inventory SKUs in ${elapsed}ms!`);
  };

  const handleBulkGenerateClients = (count = 200) => {
    const t0 = performance.now();
    const industries = ['Aerospace', 'Automotive Tier-1', 'Robotics & Automation', 'Energy Grid', 'Semiconductors'];
    const stages: ClientStage[] = ['Lead', 'Proposal', 'Negotiation', 'Active', 'Retained'];

    const batch: ClientDeal[] = Array.from({ length: count }, (_, idx) => ({
      id: `bulk-cli-${Date.now()}-${idx}`,
      name: `Procurement Director #${idx + 1}`,
      company: `Apex Industrial Corp ${100 + idx}`,
      email: `ops.${100 + idx}@apexindustrial.example.com`,
      stage: stages[idx % stages.length],
      dealValue: 75000 + ((idx * 25000) % 950000),
      industry: industries[idx % industries.length],
      nextFollowUp: new Date(Date.now() + ((idx % 10) + 1) * 86400000).toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0]
    }));

    setClients((prev) => [...batch, ...prev]);
    const elapsed = Math.round(performance.now() - t0);
    broadcastEnterpriseEvent(`Batch-imported +${count} Enterprise CRM accounts in ${elapsed}ms`);
    toast.success(`Imported +${count} Enterprise CRM accounts in ${elapsed}ms!`);
  };

  const handleBulkSeedServerUsers = async (count = 250) => {
    setIsSeedingServerUsers(true);
    try {
      const res = await fetch('/api/scale/bulk-seed-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count })
      });
      if (res.ok) {
        const data = await res.json();
        await fetchServerTelemetry();
        broadcastEnterpriseEvent(
          `Provisioned +${data.added} concurrent server accounts (Total: ${data.totalRegisteredUsers} users)`
        );
        toast.success(`Provisioned +${data.added} server users (${data.totalRegisteredUsers} total accounts)`);
      }
    } catch {
      toast.error('Failed to seed server users');
    } finally {
      setIsSeedingServerUsers(false);
    }
  };

  const handlePruneBulkData = async () => {
    setWorkOrders((prev) => prev.filter((w) => !w.id.startsWith('bulk-')));
    setInventory((prev) => prev.filter((i) => !i.id.startsWith('bulk-')));
    setClients((prev) => prev.filter((c) => !c.id.startsWith('bulk-')));
    setInvoices((prev) => prev.filter((inv) => !inv.id.startsWith('bulk-')));
    try {
      await fetch('/api/scale/prune-seeded-users', { method: 'POST' });
      await fetchServerTelemetry();
    } catch {
      // ignore
    }
    broadcastEnterpriseEvent('Pruned synthetic stress-test records and restored baseline dataset');
    toast.success('Pruned all synthetic stress-test records & server accounts.');
  };

  const handleExportFullEnterpriseSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      counts: {
        workOrders: workOrders.length,
        machines: machines.length,
        qaLogs: qaLogs.length,
        inventory: inventory.length,
        clients: clients.length,
        invoices: invoices.length,
        team: team.length,
        sops: sops.length
      },
      data: {
        workOrders,
        machines,
        qaLogs,
        inventory,
        clients,
        invoices,
        team,
        sops
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-pro-enterprise-snapshot-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Exported full Enterprise JSON Snapshot.');
  };

  // Windowed slices for current active tab
  const paginateList = <T,>(items: T[]): T[] => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  };

  const pagedWorkOrders = useMemo(() => paginateList(filteredWorkOrders), [filteredWorkOrders, currentPage, pageSize]);
  const pagedMachines = useMemo(() => paginateList(filteredMachines), [filteredMachines, currentPage, pageSize]);
  const pagedQaLogs = useMemo(() => paginateList(filteredQaLogs), [filteredQaLogs, currentPage, pageSize]);
  const pagedClients = useMemo(() => paginateList(filteredClients), [filteredClients, currentPage, pageSize]);
  const pagedInvoices = useMemo(() => paginateList(filteredInvoices), [filteredInvoices, currentPage, pageSize]);
  const pagedInventory = useMemo(() => paginateList(filteredInventory), [filteredInventory, currentPage, pageSize]);
  const pagedTeam = useMemo(() => paginateList(filteredTeam), [filteredTeam, currentPage, pageSize]);

  const renderPaginationBar = (totalItems: number, label: string) => {
    if (totalItems === 0) return null;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(currentPage, totalPages);
    const startIdx = (safePage - 1) * pageSize + 1;
    const endIdx = Math.min(totalItems, safePage * pageSize);

    return (
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-card border border-border text-xs">
        <div className="flex items-center gap-2 text-muted-foreground font-mono tabular-nums">
          <span>
            Showing <strong className="text-foreground">{startIdx.toLocaleString()}</strong>–
            <strong className="text-foreground">{endIdx.toLocaleString()}</strong> of{' '}
            <strong className="text-foreground">{totalItems.toLocaleString()}</strong> {label}
          </span>
          <span className="text-muted-foreground/50">·</span>
          <span className="text-emerald-500 font-bold">Windowed DOM Engine Active</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-muted-foreground font-semibold flex items-center gap-1.5">
            <span>Rows/page:</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="h-7 px-2 rounded-lg bg-background border border-border text-xs font-mono font-bold text-foreground"
            >
              {[20, 50, 100, 250].map((sz) => (
                <option key={sz} value={sz}>
                  {sz}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-7 px-2.5 rounded-lg border border-border bg-background hover:bg-muted disabled:opacity-40 font-bold flex items-center gap-1"
            >
              <ChevronLeft size={13} /> Prev
            </button>
            <span className="px-2.5 font-mono font-bold tabular-nums">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-7 px-2.5 rounded-lg border border-border bg-background hover:bg-muted disabled:opacity-40 font-bold flex items-center gap-1"
            >
              Next <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-20 w-full">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-500 mb-1">
            <Factory size={14} />
            <span>Industrial ERP · MES · Enterprise Operations</span>
          </div>
          <h2 className="text-3xl font-extrabold font-display tracking-tight">
            Industrial Plant &amp; Enterprise Operations Hub
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Unified command center for production work orders (MES), machine OEE telemetry, quality control (QA/QC), CRM, billing, and supply chain inventory.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search work orders, machines, SKUs, clients..."
            className="pl-9 h-10 rounded-xl bg-card"
          />
        </div>
      </div>

      {/* Industrial & Enterprise Executive Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-muted-foreground">MES Production Output</p>
            <Factory size={15} className="text-amber-500" />
          </div>
          <p className="text-2xl font-extrabold font-mono tabular-nums mt-1 text-amber-500">
            {metrics.totalCompletedUnits.toLocaleString()} / {metrics.totalBatchTarget.toLocaleString()} u
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {metrics.activeWorkOrders} active work orders · {metrics.totalScrapUnits} scrap units
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-muted-foreground">Plant Machine OEE</p>
            <Gauge size={15} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold font-mono tabular-nums mt-1 text-emerald-500">
            {metrics.avgOee}% OEE
          </p>
          <p className={cn('text-xs mt-1', metrics.maintenanceAlerts > 0 ? 'text-amber-500 font-semibold' : 'text-muted-foreground')}>
            {metrics.runningMachines}/{machines.length} lines running · {metrics.maintenanceAlerts} maintenance alert
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-muted-foreground">QA First-Pass Yield</p>
            <ShieldCheck size={15} className="text-indigo-500" />
          </div>
          <p className="text-2xl font-extrabold font-mono tabular-nums mt-1">
            {metrics.firstPassYield}% FPY
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {qaLogs.length} batch inspections · {metrics.lowStockCount} SKU stock alerts
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-muted-foreground">Commercial Pipeline &amp; AR</p>
            <Building2 size={15} className="text-emerald-500" />
          </div>
          <p className="text-2xl font-extrabold font-mono tabular-nums mt-1">
            {formatINR(metrics.pipelineValue)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {formatINR(metrics.paidRevenue)} collected · {metrics.avgCapacity}% team load
          </p>
        </div>
      </div>

      {/* Sub-Navigation Segmented Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-muted/40 border border-border w-fit">
        {(
          [
            { id: 'production', label: 'Production & MES', icon: Factory },
            { id: 'machines', label: 'Plant & Machine OEE', icon: Cpu },
            { id: 'quality', label: 'Quality Control (QA/QC)', icon: ShieldCheck },
            { id: 'inventory', label: 'Inventory & Spare Parts', icon: Package },
            { id: 'crm', label: 'Clients & Contracts', icon: Building2 },
            { id: 'invoices', label: 'Invoices & Billing', icon: Receipt },
            { id: 'team', label: 'Workforce & Shifts', icon: Users },
            { id: 'sops', label: 'Safety SOPs & Playbooks', icon: ClipboardCheck },
            { id: 'scale', label: 'Scale & Bulk Engine', icon: Database }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={cn(
                'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors',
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

      {/* SECTION 0A: INDUSTRIAL PRODUCTION WORK ORDERS (MES) */}
      {section === 'production' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...WORK_ORDER_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setWoStatusFilter(st)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                    woStatusFilter === st
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground'
                  )}
                >
                  {st}
                </button>
              ))}
            </div>

            <Button
              onClick={() => setShowAddWorkOrder((v) => !v)}
              className="rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-700 text-white"
            >
              <Plus size={15} className="mr-1.5" /> Dispatch Work Order
            </Button>
          </div>

          {showAddWorkOrder && (
            <form
              onSubmit={handleCreateWorkOrder}
              className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <Input
                placeholder="Product / Assembly Name *"
                value={woForm.productName}
                onChange={(e) => setWoForm({ ...woForm, productName: e.target.value })}
              />
              <Input
                placeholder="Industrial SKU (e.g. IND-SRV-910)"
                value={woForm.sku}
                onChange={(e) => setWoForm({ ...woForm, sku: e.target.value })}
              />
              <select
                value={woForm.productionLine}
                onChange={(e) => setWoForm({ ...woForm, productionLine: e.target.value })}
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {[
                  'Line A — Precision Robotics',
                  'Line B — SMT & Assembly',
                  'Line C — 5-Axis Machining',
                  'Line D — Heavy Fabrication'
                ].map((line) => (
                  <option key={line} value={line}>
                    {line}
                  </option>
                ))}
              </select>
              <Input
                type="number"
                placeholder="Batch Target Units"
                value={woForm.batchQuantity}
                onChange={(e) => setWoForm({ ...woForm, batchQuantity: e.target.value })}
              />
              <select
                value={woForm.shift}
                onChange={(e) =>
                  setWoForm({ ...woForm, shift: e.target.value as IndustrialWorkOrder['shift'] })
                }
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {(['Shift A (06:00-14:00)', 'Shift B (14:00-22:00)', 'Shift C (22:00-06:00)'] as const).map(
                  (sh) => (
                    <option key={sh} value={sh}>
                      {sh}
                    </option>
                  )
                )}
              </select>
              <select
                value={woForm.priority}
                onChange={(e) => setWoForm({ ...woForm, priority: e.target.value as TaskPriority })}
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {(['High', 'Medium', 'Low'] as const).map((p) => (
                  <option key={p} value={p}>
                    Priority: {p}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Line Supervisor"
                value={woForm.supervisor}
                onChange={(e) => setWoForm({ ...woForm, supervisor: e.target.value })}
              />
              <Input
                type="date"
                value={woForm.dueDate}
                onChange={(e) => setWoForm({ ...woForm, dueDate: e.target.value })}
              />
              <Input
                placeholder="Tolerance / Engineering Spec Notes"
                value={woForm.notes}
                onChange={(e) => setWoForm({ ...woForm, notes: e.target.value })}
              />
              <div className="md:col-span-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddWorkOrder(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white">
                  Launch Production Batch
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pagedWorkOrders.map((wo) => {
              const pct = Math.min(100, Math.round((wo.completedUnits / Math.max(1, wo.batchQuantity)) * 100));
              return (
                <div
                  key={wo.id}
                  className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-amber-500">
                          {wo.orderCode}
                        </span>
                        <span className="text-xs text-muted-foreground">·</span>
                        <span className="font-mono text-xs text-muted-foreground">{wo.sku}</span>
                        <span className="text-xs text-muted-foreground">·</span>
                        <span
                          className={cn(
                            'text-xs font-bold',
                            wo.priority === 'High'
                              ? 'text-rose-500'
                              : wo.priority === 'Medium'
                              ? 'text-amber-500'
                              : 'text-emerald-500'
                          )}
                        >
                          {wo.priority} Priority
                        </span>
                      </div>
                      <h4 className="text-base font-extrabold mt-1 truncate">{wo.productName}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {wo.productionLine} · {wo.shift} · Lead: {wo.supervisor}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-lg font-mono font-extrabold tabular-nums">
                        {wo.completedUnits}/{wo.batchQuantity} u
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono tabular-nums">
                        {pct}% · Scrap: {wo.scrapUnits}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          wo.status === 'Completed'
                            ? 'bg-emerald-500'
                            : wo.status === 'Halted'
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {wo.notes && (
                      <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{wo.notes}</p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={wo.status}
                      onChange={(e) =>
                        handleUpdateWorkOrderStatus(wo.id, e.target.value as WorkOrderStatus)
                      }
                      className="h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-bold"
                    >
                      {WORK_ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {wo.completedUnits < wo.batchQuantity && (
                        <button
                          type="button"
                          onClick={() => handleAdjustWorkOrderUnits(wo.id, 10, 0)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 text-xs font-bold font-mono"
                        >
                          +10 Units
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleAdjustWorkOrderUnits(wo.id, 0, 1)}
                        className="px-2 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-semibold text-muted-foreground"
                        title="Record 1 scrap unit"
                      >
                        +1 Scrap
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onAddTask(
                            `Floor Run [${wo.orderCode}]: ${wo.productName}`,
                            'In progress',
                            wo.priority,
                            wo.dueDate,
                            60,
                            [],
                            'Production',
                            wo.orderCode
                          );
                          toast.success(`Added floor execution task for ${wo.orderCode}`);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-semibold flex items-center gap-1"
                      >
                        <ListTodo size={12} /> Floor Task
                      </button>
                      <button
                        type="button"
                        onClick={() => setWorkOrders((prev) => prev.filter((item) => item.id !== wo.id))}
                        className="p-1.5 text-muted-foreground hover:text-rose-500"
                        title="Delete work order"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {renderPaginationBar(filteredWorkOrders.length, 'work orders')}
        </div>
      )}

      {/* SECTION 0B: PLANT TELEMETRY & MACHINE OEE */}
      {section === 'machines' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold">Live Machine Telemetry &amp; OEE Health</h3>
              <p className="text-xs text-muted-foreground">
                Real-time Overall Equipment Effectiveness (OEE), spindle thermal sensors, vibration diagnostics, and preventive maintenance scheduling.
              </p>
            </div>
            <Button
              onClick={() => setShowAddMachine((v) => !v)}
              className="rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus size={15} className="mr-1.5" /> Register Machine Asset
            </Button>
          </div>

          {showAddMachine && (
            <form
              onSubmit={handleCreateMachine}
              className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <Input
                placeholder="Machine Code (e.g. CNC-5X-05)"
                value={machineForm.machineCode}
                onChange={(e) => setMachineForm({ ...machineForm, machineCode: e.target.value })}
              />
              <Input
                placeholder="Machine / Line Name *"
                value={machineForm.name}
                onChange={(e) => setMachineForm({ ...machineForm, name: e.target.value })}
              />
              <Input
                placeholder="Plant Zone / Bay"
                value={machineForm.zone}
                onChange={(e) => setMachineForm({ ...machineForm, zone: e.target.value })}
              />
              <Input
                placeholder="Assigned Operator"
                value={machineForm.operator}
                onChange={(e) => setMachineForm({ ...machineForm, operator: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Target OEE %"
                value={machineForm.oeePercent}
                onChange={(e) => setMachineForm({ ...machineForm, oeePercent: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Temperature (°C)"
                value={machineForm.temperatureC}
                onChange={(e) => setMachineForm({ ...machineForm, temperatureC: e.target.value })}
              />
              <Input
                type="number"
                step="0.1"
                placeholder="Vibration (mm/s)"
                value={machineForm.vibrationMmS}
                onChange={(e) => setMachineForm({ ...machineForm, vibrationMmS: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Cycle Time (sec)"
                value={machineForm.cycleTimeSec}
                onChange={(e) => setMachineForm({ ...machineForm, cycleTimeSec: e.target.value })}
              />
              <div className="md:col-span-4 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddMachine(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Connect Machine
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pagedMachines.map((m) => (
              <div
                key={m.id}
                className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-emerald-500">
                        {m.machineCode}
                      </span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">{m.zone}</span>
                    </div>
                    <h4 className="text-base font-extrabold mt-1">{m.name}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Operator: {m.operator} · Uptime: {m.uptimeHours.toLocaleString()} hrs
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={cn(
                        'text-xl font-mono font-extrabold tabular-nums',
                        m.oeePercent >= 85
                          ? 'text-emerald-500'
                          : m.oeePercent >= 75
                          ? 'text-amber-500'
                          : 'text-rose-500'
                      )}
                    >
                      {m.oeePercent}% OEE
                    </p>
                    <p
                      className={cn(
                        'text-xs font-bold mt-0.5',
                        m.status === 'Running'
                          ? 'text-emerald-500'
                          : m.status === 'Maintenance'
                          ? 'text-amber-500'
                          : m.status === 'Fault'
                          ? 'text-rose-500'
                          : 'text-muted-foreground'
                      )}
                    >
                      ● {m.status}
                    </p>
                  </div>
                </div>

                {/* Telemetry Readout Grid */}
                <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-muted/40 border border-border text-xs">
                  <div>
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Thermometer size={12} /> Temp
                    </span>
                    <span
                      className={cn(
                        'font-mono font-bold tabular-nums mt-0.5 block',
                        m.temperatureC >= 65 ? 'text-amber-500' : 'text-foreground'
                      )}
                    >
                      {m.temperatureC}°C
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Activity size={12} /> Vibration
                    </span>
                    <span
                      className={cn(
                        'font-mono font-bold tabular-nums mt-0.5 block',
                        m.vibrationMmS >= 2.5 ? 'text-amber-500' : 'text-foreground'
                      )}
                    >
                      {m.vibrationMmS} mm/s
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Gauge size={12} /> Cycle Time
                    </span>
                    <span className="font-mono font-bold tabular-nums mt-0.5 block">
                      {m.cycleTimeSec}s / unit
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={m.status}
                    onChange={(e) =>
                      handleUpdateMachineStatus(m.id, e.target.value as MachineOperationalStatus)
                    }
                    className="h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-bold"
                  >
                    {MACHINE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        Status: {st}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onAddTask(
                          `Preventive Maintenance: ${m.name} (${m.machineCode})`,
                          'Urgent',
                          'High',
                          m.nextMaintenance,
                          45,
                          [
                            { id: `pm-1-${Date.now()}`, title: 'Inspect spindle bearings & vibration calibration', completed: false },
                            { id: `pm-2-${Date.now()}`, title: 'Verify thermal coolant pressure & lubrication', completed: false }
                          ],
                          'Industrial',
                          m.machineCode
                        );
                        toast.success(`Scheduled maintenance task for ${m.machineCode}`);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 text-xs font-bold flex items-center gap-1"
                    >
                      <Wrench size={12} /> Maintenance Task
                    </button>
                    <button
                      type="button"
                      onClick={() => setMachines((prev) => prev.filter((item) => item.id !== m.id))}
                      className="p-1.5 text-muted-foreground hover:text-rose-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {renderPaginationBar(filteredMachines.length, 'machine assets')}
        </div>
      )}

      {/* SECTION 0C: QUALITY CONTROL (QA/QC) & COMPLIANCE */}
      {section === 'quality' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold">Quality Assurance (QA/QC) &amp; ISO Batch Inspections</h3>
              <p className="text-xs text-muted-foreground">
                First-Pass Yield (FPY): <span className="font-mono font-bold text-emerald-500">{metrics.firstPassYield}%</span> across all inspected production lots.
              </p>
            </div>
            <Button
              onClick={() => setShowAddQA((v) => !v)}
              className="rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Plus size={15} className="mr-1.5" /> Log QA Inspection
            </Button>
          </div>

          {showAddQA && (
            <form
              onSubmit={handleCreateQALog}
              className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <Input
                placeholder="Batch / Lot Code * (e.g. WO-2026-401-B2)"
                value={qaForm.batchCode}
                onChange={(e) => setQaForm({ ...qaForm, batchCode: e.target.value })}
              />
              <Input
                placeholder="Product / Assembly Name *"
                value={qaForm.productName}
                onChange={(e) => setQaForm({ ...qaForm, productName: e.target.value })}
              />
              <Input
                placeholder="QA Inspector"
                value={qaForm.inspector}
                onChange={(e) => setQaForm({ ...qaForm, inspector: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Sample Size"
                value={qaForm.sampleSize}
                onChange={(e) => setQaForm({ ...qaForm, sampleSize: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Defects Found"
                value={qaForm.defectsFound}
                onChange={(e) => setQaForm({ ...qaForm, defectsFound: e.target.value })}
              />
              <select
                value={qaForm.result}
                onChange={(e) =>
                  setQaForm({ ...qaForm, result: e.target.value as QualityInspectionLog['result'] })
                }
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {(['Pass', 'Hold', 'Reject'] as const).map((r) => (
                  <option key={r} value={r}>
                    Disposition: {r}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Inspection Notes / ISO Tolerance Remarks"
                className="md:col-span-3"
                value={qaForm.notes}
                onChange={(e) => setQaForm({ ...qaForm, notes: e.target.value })}
              />
              <div className="md:col-span-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddQA(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  Record QA Disposition
                </Button>
              </div>
            </form>
          )}

          <div className="rounded-2xl bg-card border border-border overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-3.5 px-4 font-semibold">Batch Code</th>
                  <th className="py-3.5 px-4 font-semibold">Product</th>
                  <th className="py-3.5 px-4 font-semibold">Inspector</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Sample / Defects</th>
                  <th className="py-3.5 px-4 font-semibold">Result</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {pagedQaLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-xs">{log.batchCode}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-sm">{log.productName}</p>
                      {log.notes && <p className="text-xs text-muted-foreground">{log.notes}</p>}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted-foreground">
                      {log.inspector} · {log.timestamp}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums">
                      {log.sampleSize} sampled · {log.defectsFound} defects
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={cn(
                          'text-xs font-extrabold',
                          log.result === 'Pass'
                            ? 'text-emerald-500'
                            : log.result === 'Hold'
                            ? 'text-amber-500'
                            : 'text-rose-500'
                        )}
                      >
                        {log.result}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {log.result !== 'Pass' && (
                          <button
                            type="button"
                            onClick={() => {
                              onAddTask(
                                `QA Rework [${log.batchCode}]: ${log.productName}`,
                                'Urgent',
                                'High',
                                undefined,
                                40,
                                [],
                                'Industrial',
                                'QualityControl'
                              );
                              toast.success(`Created QA rework task for ${log.batchCode}`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 text-xs font-bold"
                          >
                            + Rework Task
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setQaLogs((prev) => prev.filter((q) => q.id !== log.id))}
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
          {renderPaginationBar(filteredQaLogs.length, 'QA inspection logs')}
        </div>
      )}

      {/* SECTION 1: CLIENTS & CRM */}
      {section === 'crm' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...CLIENT_STAGES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStageFilter(st)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                    stageFilter === st
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground'
                  )}
                >
                  {st}
                </button>
              ))}
            </div>

            <Button
              onClick={() => setShowAddClient((v) => !v)}
              className="rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus size={15} className="mr-1.5" /> Add Client / Deal
            </Button>
          </div>

          {showAddClient && (
            <form
              onSubmit={handleCreateClient}
              className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <Input
                placeholder="Contact Name *"
                value={clientForm.name}
                onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
              />
              <Input
                placeholder="Company / Organization *"
                value={clientForm.company}
                onChange={(e) => setClientForm({ ...clientForm, company: e.target.value })}
              />
              <Input
                placeholder="Email Address"
                value={clientForm.email}
                onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
              />
              <Input
                placeholder="Phone (Optional)"
                value={clientForm.phone}
                onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Deal Value (₹)"
                value={clientForm.dealValue}
                onChange={(e) => setClientForm({ ...clientForm, dealValue: e.target.value })}
              />
              <select
                value={clientForm.stage}
                onChange={(e) => setClientForm({ ...clientForm, stage: e.target.value as ClientStage })}
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {CLIENT_STAGES.map((st) => (
                  <option key={st} value={st}>
                    Stage: {st}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Industry (e.g. SaaS, Retail, EdTech)"
                value={clientForm.industry}
                onChange={(e) => setClientForm({ ...clientForm, industry: e.target.value })}
              />
              <Input
                type="date"
                value={clientForm.nextFollowUp}
                onChange={(e) => setClientForm({ ...clientForm, nextFollowUp: e.target.value })}
              />
              <Input
                placeholder="Account Notes / Scope"
                value={clientForm.notes}
                onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
              />
              <div className="md:col-span-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddClient(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Save Client
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pagedClients.map((client) => (
              <div
                key={client.id}
                className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-base font-extrabold truncate">{client.company}</h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{client.name}</span>
                      <span>·</span>
                      <span>{client.email}</span>
                      {client.industry && (
                        <>
                          <span>·</span>
                          <span>{client.industry}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-base font-mono font-extrabold text-emerald-500 tabular-nums">
                      {formatINR(client.dealValue)}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Stage: {client.stage}
                    </p>
                  </div>
                </div>

                {client.notes && (
                  <p className="text-xs text-muted-foreground leading-relaxed">{client.notes}</p>
                )}

                <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={client.stage}
                    onChange={(e) => handleAdvanceClientStage(client.id, e.target.value as ClientStage)}
                    className="h-8 px-2.5 rounded-lg bg-background border border-border text-xs font-semibold"
                  >
                    {CLIENT_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onAddTask(
                          `Follow up: ${client.company} (${client.name})`,
                          'Not started',
                          'High',
                          client.nextFollowUp,
                          30,
                          [],
                          'Clients',
                          client.company.replace(/\s+/g, '')
                        );
                        toast.success(`Added follow-up task for ${client.company}`);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-background hover:bg-muted border border-border text-xs font-semibold flex items-center gap-1"
                    >
                      <ListTodo size={12} /> Follow-up Task
                    </button>
                    {onOpenClientPortal && (
                      <button
                        type="button"
                        onClick={() => onOpenClientPortal(client.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center gap-1"
                      >
                        <Building2 size={12} /> Open Client Portal
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleStartInvoiceFromClient(client)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-1"
                    >
                      <Receipt size={12} /> Create Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => setClients((prev) => prev.filter((c) => c.id !== client.id))}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500"
                      title="Remove client"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {renderPaginationBar(filteredClients.length, 'client deals')}
        </div>
      )}

      {/* SECTION 2: INVOICES & BILLING */}
      {section === 'invoices' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Draft', 'Sent', 'Paid', 'Overdue'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setInvoiceFilter(st)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                    invoiceFilter === st
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-card border-border text-muted-foreground hover:text-foreground'
                  )}
                >
                  {st}
                </button>
              ))}
            </div>

            <Button
              onClick={() => setShowAddInvoice((v) => !v)}
              className="rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus size={15} className="mr-1.5" /> New Invoice
            </Button>
          </div>

          {showAddInvoice && (
            <form
              onSubmit={handleCreateInvoice}
              className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <Input
                placeholder="Client / Customer Name *"
                value={invoiceForm.clientName}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, clientName: e.target.value })}
              />
              <Input
                placeholder="Client Email"
                value={invoiceForm.clientEmail}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, clientEmail: e.target.value })}
              />
              <Input
                type="date"
                value={invoiceForm.dueDate}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })}
              />
              <Input
                placeholder="Service / Deliverable Description *"
                value={invoiceForm.itemDesc}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, itemDesc: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Quantity"
                value={invoiceForm.itemQty}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, itemQty: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Unit Price (₹)"
                value={invoiceForm.itemPrice}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, itemPrice: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Tax / GST Rate %"
                value={invoiceForm.taxRate}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, taxRate: e.target.value })}
              />
              <Input
                placeholder="Payment Terms / Notes"
                className="md:col-span-2"
                value={invoiceForm.notes}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, notes: e.target.value })}
              />
              <div className="md:col-span-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddInvoice(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Issue Invoice
                </Button>
              </div>
            </form>
          )}

          <div className="rounded-2xl bg-card border border-border overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-3.5 px-4 font-semibold">Invoice #</th>
                  <th className="py-3.5 px-4 font-semibold">Client</th>
                  <th className="py-3.5 px-4 font-semibold">Due Date</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Total (incl. Tax)</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {pagedInvoices.map((inv) => {
                  const total = Math.round(metrics.calcInvTotal(inv));
                  return (
                    <tr key={inv.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-xs">{inv.invoiceNumber}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-sm">{inv.clientName}</p>
                        <p className="text-xs text-muted-foreground">
                          {inv.items.map((i) => i.description).join(', ')}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-muted-foreground">
                        {inv.dueDate}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={inv.status}
                          onChange={(e) => handleUpdateInvoiceStatus(inv, e.target.value as InvoiceStatus)}
                          className={cn(
                            'h-8 px-2.5 rounded-lg border text-xs font-bold bg-background',
                            inv.status === 'Paid'
                              ? 'text-emerald-500 border-emerald-500/30'
                              : inv.status === 'Overdue'
                              ? 'text-rose-500 border-rose-500/30'
                              : 'text-foreground border-border'
                          )}
                        >
                          {(['Draft', 'Sent', 'Paid', 'Overdue'] as InvoiceStatus[]).map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-extrabold tabular-nums">
                        {formatINR(total)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {inv.status !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => handleUpdateInvoiceStatus(inv, 'Paid')}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleExportInvoiceHTML(inv)}
                            className="p-1.5 rounded-lg border border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                            title="Export Printable Invoice"
                          >
                            <Printer size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setInvoices((prev) => prev.filter((i) => i.id !== inv.id))}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500"
                            title="Delete Invoice"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {renderPaginationBar(filteredInvoices.length, 'invoices')}
        </div>
      )}

      {/* SECTION 3: INVENTORY & ASSETS */}
      {section === 'inventory' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setInventoryFilter('All')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                  inventoryFilter === 'All'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground'
                )}
              >
                All Assets ({inventory.length})
              </button>
              <button
                type="button"
                onClick={() => setInventoryFilter('LowStock')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                  inventoryFilter === 'LowStock'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground'
                )}
              >
                Low Stock ({metrics.lowStockCount})
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleExportInventoryCSV} className="rounded-xl font-bold text-xs">
                <Download size={14} className="mr-1.5" /> Export CSV
              </Button>
              <Button
                onClick={() => setShowAddAsset((v) => !v)}
                className="rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Plus size={15} className="mr-1.5" /> Add Asset / SKU
              </Button>
            </div>
          </div>

          {showAddAsset && (
            <form
              onSubmit={handleCreateAsset}
              className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <Input
                placeholder="SKU (e.g. HW-01)"
                value={assetForm.sku}
                onChange={(e) => setAssetForm({ ...assetForm, sku: e.target.value })}
              />
              <Input
                placeholder="Item / Equipment Name *"
                value={assetForm.name}
                onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
              />
              <select
                value={assetForm.category}
                onChange={(e) => setAssetForm({ ...assetForm, category: e.target.value as InventoryItem['category'] })}
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {(['Hardware', 'Software License', 'Office Supply', 'Merchandise', 'Lab Kit', 'Other'] as const).map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
              <Input
                type="number"
                placeholder="Quantity"
                value={assetForm.quantity}
                onChange={(e) => setAssetForm({ ...assetForm, quantity: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Min Stock Alert"
                value={assetForm.minStock}
                onChange={(e) => setAssetForm({ ...assetForm, minStock: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Unit Cost (₹)"
                value={assetForm.unitCost}
                onChange={(e) => setAssetForm({ ...assetForm, unitCost: e.target.value })}
              />
              <Input
                placeholder="Location / Warehouse"
                value={assetForm.location}
                onChange={(e) => setAssetForm({ ...assetForm, location: e.target.value })}
              />
              <Input
                placeholder="Assigned To (Team / Person)"
                value={assetForm.assignedTo}
                onChange={(e) => setAssetForm({ ...assetForm, assignedTo: e.target.value })}
              />
              <div className="md:col-span-4 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddAsset(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Save Asset
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pagedInventory.map((item) => {
              const isLow = item.quantity <= item.minStock;
              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-base font-extrabold">{item.name}</h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                        <span className="font-mono">{item.sku}</span>
                        <span>·</span>
                        <span>{item.category}</span>
                        <span>·</span>
                        <span>{item.location}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-sm font-mono font-extrabold tabular-nums">
                        {formatINR(item.quantity * item.unitCost)}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {formatINR(item.unitCost)} / unit
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(item.id, -1)}
                        className="w-8 h-8 rounded-lg border border-border hover:bg-muted flex items-center justify-center"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="font-mono text-sm font-extrabold px-2 tabular-nums">
                        {item.quantity} in stock
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(item.id, 1)}
                        className="w-8 h-8 rounded-lg border border-border hover:bg-muted flex items-center justify-center"
                      >
                        <Plus size={13} />
                      </button>

                      {isLow && (
                        <span className="text-xs font-bold text-amber-500 flex items-center gap-1 ml-2">
                          <AlertTriangle size={13} /> Low (Min {item.minStock})
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isLow && (
                        <button
                          type="button"
                          onClick={() => {
                            onAddTask(
                              `Reorder Inventory: ${item.name} (${item.sku})`,
                              'Urgent',
                              'High',
                              undefined,
                              20,
                              [],
                              'Operations',
                              'Procurement'
                            );
                            toast.success(`Added procurement reorder task for ${item.name}`);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 text-xs font-bold"
                        >
                          + Reorder Task
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setInventory((prev) => prev.filter((i) => i.id !== item.id))}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {renderPaginationBar(filteredInventory.length, 'inventory SKUs')}
        </div>
      )}

      {/* SECTION 4: TEAM & CAPACITY */}
      {section === 'team' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button
              onClick={() => setShowAddMember((v) => !v)}
              className="rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus size={15} className="mr-1.5" /> Add Team Member
            </Button>
          </div>

          {showAddMember && (
            <form
              onSubmit={handleCreateMember}
              className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <Input
                placeholder="Full Name *"
                value={memberForm.name}
                onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
              />
              <Input
                placeholder="Role / Title *"
                value={memberForm.role}
                onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })}
              />
              <select
                value={memberForm.department}
                onChange={(e) => setMemberForm({ ...memberForm, department: e.target.value as TeamMember['department'] })}
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {(['Executive', 'Engineering', 'Operations', 'Sales & CRM', 'Design', 'Academic Group', 'Finance'] as const).map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
              </select>
              <Input
                placeholder="Email"
                value={memberForm.email}
                onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Workload Capacity % (0-100)"
                value={memberForm.capacityPercent}
                onChange={(e) => setMemberForm({ ...memberForm, capacityPercent: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Monthly Stipend / Payroll (₹)"
                value={memberForm.monthlyCost}
                onChange={(e) => setMemberForm({ ...memberForm, monthlyCost: e.target.value })}
              />
              <Input
                placeholder="Skills (comma-separated)"
                className="md:col-span-2"
                value={memberForm.skills}
                onChange={(e) => setMemberForm({ ...memberForm, skills: e.target.value })}
              />
              <select
                value={memberForm.status}
                onChange={(e) => setMemberForm({ ...memberForm, status: e.target.value as TeamMember['status'] })}
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {(['Active', 'Busy', 'On Leave', 'Contractor'] as const).map((s) => (
                  <option key={s} value={s}>
                    Status: {s}
                  </option>
                ))}
              </select>
              <div className="md:col-span-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddMember(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Save Member
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pagedTeam.map((member) => (
              <div
                key={member.id}
                className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-base font-extrabold">{member.name}</h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{member.role}</span>
                      <span>·</span>
                      <span>{member.department}</span>
                      <span>·</span>
                      <span>{member.status}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono font-extrabold tabular-nums">
                      {member.monthlyCost > 0 ? `${formatINR(member.monthlyCost)}/mo` : 'Partner / Core'}
                    </p>
                    <p className="text-xs text-muted-foreground">{member.email}</p>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground">Workload Allocation</span>
                    <span className="font-mono font-bold tabular-nums">{member.capacityPercent}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all',
                        member.capacityPercent >= 85 ? 'bg-amber-500' : 'bg-emerald-500'
                      )}
                      style={{ width: `${member.capacityPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                  <span className="text-muted-foreground truncate">
                    {member.skills.length > 0 ? member.skills.join(' · ') : 'General Operations'}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onAddTask(
                          `Sync with ${member.name} (${member.role})`,
                          'Not started',
                          'Medium',
                          undefined,
                          25,
                          [],
                          'Operations',
                          member.department.replace(/\s+/g, '')
                        );
                        toast.success(`Added check-in task with ${member.name}`);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-border hover:bg-muted font-semibold"
                    >
                      Assign Task
                    </button>
                    <button
                      type="button"
                      onClick={() => setTeam((prev) => prev.filter((m) => m.id !== member.id))}
                      className="p-1.5 text-muted-foreground hover:text-rose-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {renderPaginationBar(filteredTeam.length, 'workforce members')}
        </div>
      )}

      {/* SECTION 5: SOPs & MEETINGS */}
      {section === 'sops' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button
              onClick={() => setShowAddSOP((v) => !v)}
              className="rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus size={15} className="mr-1.5" /> Create SOP / Meeting Playbook
            </Button>
          </div>

          {showAddSOP && (
            <form
              onSubmit={handleCreateSOP}
              className="p-6 rounded-2xl bg-card border border-border grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              <Input
                placeholder="SOP or Meeting Title *"
                value={sopForm.title}
                onChange={(e) => setSopForm({ ...sopForm, title: e.target.value })}
              />
              <select
                value={sopForm.category}
                onChange={(e) => setSopForm({ ...sopForm, category: e.target.value as OperationSOP['category'] })}
                className="h-10 px-3 rounded-xl bg-background border border-border text-sm font-medium"
              >
                {(
                  [
                    'Standard Operating Procedure',
                    'Meeting Minutes',
                    'Onboarding',
                    'Vendor Contract',
                    'Compliance'
                  ] as const
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Owner Name"
                value={sopForm.owner}
                onChange={(e) => setSopForm({ ...sopForm, owner: e.target.value })}
              />
              <Input
                placeholder="Short Summary"
                className="md:col-span-3"
                value={sopForm.summary}
                onChange={(e) => setSopForm({ ...sopForm, summary: e.target.value })}
              />
              <textarea
                placeholder="Checklist steps (one step per line)..."
                value={sopForm.stepsText}
                onChange={(e) => setSopForm({ ...sopForm, stepsText: e.target.value })}
                className="md:col-span-3 h-28 p-3 rounded-xl bg-background border border-border text-sm resize-none focus:outline-none focus:border-emerald-500"
              />
              <div className="md:col-span-3 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAddSOP(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Save SOP
                </Button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredSops.map((sop) => {
              const doneCount = sop.steps.filter((s) => s.done).length;
              return (
                <div
                  key={sop.id}
                  className="p-6 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-base font-extrabold">{sop.title}</h4>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          <span>{sop.category}</span>
                          <span>·</span>
                          <span>Owner: {sop.owner}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">
                            {doneCount}/{sop.steps.length} complete
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSops((prev) => prev.filter((item) => item.id !== sop.id))}
                        className="p-1.5 text-muted-foreground hover:text-rose-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{sop.summary}</p>

                    <div className="mt-4 space-y-2">
                      {sop.steps.map((step) => (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => handleToggleSopStep(sop.id, step.id)}
                          className="w-full flex items-start gap-2.5 text-left py-1 group"
                        >
                          <span
                            className={cn(
                              'w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 transition-colors',
                              step.done
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-muted-foreground/40 group-hover:border-emerald-500'
                            )}
                          >
                            {step.done && <Check size={10} />}
                          </span>
                          <span
                            className={cn(
                              'text-xs font-medium leading-snug',
                              step.done ? 'line-through text-muted-foreground' : 'text-foreground'
                            )}
                          >
                            {step.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add action step..."
                        value={newStepDrafts[sop.id] || ''}
                        onChange={(e) =>
                          setNewStepDrafts((prev) => ({ ...prev, [sop.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSopStep(sop.id);
                          }
                        }}
                        className="h-8 text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleAddSopStep(sop.id)}
                        className="h-8 text-xs font-bold"
                      >
                        Add
                      </Button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const openSteps = sop.steps.filter((s) => !s.done);
                        if (openSteps.length === 0) {
                          toast.info('All steps in this SOP are already complete!');
                          return;
                        }
                        onAddTask(
                          `Execute SOP: ${sop.title}`,
                          'In progress',
                          'Medium',
                          undefined,
                          45,
                          openSteps.map((s, idx) => ({
                            id: `sop_sub_${Date.now()}_${idx}`,
                            title: s.text,
                            completed: false
                          })),
                          'Operations',
                          'SOP'
                        );
                        toast.success(`Converted ${openSteps.length} open steps into a Task with subtasks!`);
                      }}
                      className="w-full h-8 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ArrowRight size={13} /> Push Open Steps to Task Queue
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 6: HIGH-VOLUME DATA SCALE & MULTI-USER CONCURRENCY ENGINE */}
      {section === 'scale' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-card border border-border flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500 mb-1">
                <Server size={14} />
                <span>High-Throughput Concurrency &amp; Windowed Virtualization Engine</span>
              </div>
              <h3 className="text-xl font-extrabold">
                Large-Dataset Stress Generator &amp; Multi-User Concurrency Telemetry
              </h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-3xl">
                Engineered for simultaneous multi-user load and thousands of in-memory records. Uses O(1) room-indexed WebSockets, coalesced asynchronous write-behind disk persistence, and windowed DOM pagination.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                onClick={fetchServerTelemetry}
                className="rounded-xl text-xs font-bold"
              >
                <RefreshCw size={14} className="mr-1.5" /> Refresh Telemetry
              </Button>
              <Button
                variant="outline"
                onClick={handleExportFullEnterpriseSnapshot}
                className="rounded-xl text-xs font-bold"
              >
                <Download size={14} className="mr-1.5" /> Export Full JSON Snapshot
              </Button>
              <Button
                onClick={handlePruneBulkData}
                className="rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white"
              >
                <Trash2 size={14} className="mr-1.5" /> Prune Stress-Test Data
              </Button>
            </div>
          </div>

          {/* Live Server Concurrency & Dataset Volume Telemetry Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-card border border-border">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Concurrent Users &amp; Sockets</p>
                <Users size={15} className="text-emerald-500" />
              </div>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1 text-emerald-500">
                {(serverTelemetry?.totalRegisteredUsers ?? 1).toLocaleString()} users
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-mono tabular-nums">
                {serverTelemetry?.activeWebSocketConnections ?? 1} live WS ·{' '}
                {serverTelemetry?.activeCollabRooms ?? 1} rooms ({wsConnected ? 'Bus Online' : 'Standby'})
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Total In-Memory ERP Records</p>
                <Database size={15} className="text-amber-500" />
              </div>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1 text-amber-500">
                {(
                  workOrders.length +
                  machines.length +
                  qaLogs.length +
                  inventory.length +
                  clients.length +
                  invoices.length +
                  team.length +
                  sops.length
                ).toLocaleString()}{' '}
                rows
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-mono tabular-nums">
                {workOrders.length.toLocaleString()} WOs · {inventory.length.toLocaleString()} SKUs ·{' '}
                {clients.length.toLocaleString()} Clients
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Async Write-Behind Engine</p>
                <Zap size={15} className="text-indigo-500" />
              </div>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1">
                {(serverTelemetry?.apiRequestCount ?? 0).toLocaleString()} reqs
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-mono tabular-nums">
                {serverTelemetry?.writeBehindFlushes ?? 0} atomic flushes ·{' '}
                {serverTelemetry?.pendingWriteBuffer ? 'Coalescing...' : 'Synced'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">Node.js Heap &amp; RSS Memory</p>
                <Server size={15} className="text-emerald-500" />
              </div>
              <p className="text-2xl font-extrabold font-mono tabular-nums mt-1">
                {serverTelemetry?.heapUsedMB ?? 48} / {serverTelemetry?.heapTotalMB ?? 96} MB
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-mono tabular-nums">
                RSS: {serverTelemetry?.rssMB ?? 120} MB · Uptime: {serverTelemetry?.uptimeSeconds ?? 60}s
              </p>
            </div>
          </div>

          {/* 1-Click High-Volume Batch Injection Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4">
              <div>
                <span className="text-xs font-mono font-bold text-amber-500 uppercase">MES Batch Load</span>
                <h4 className="text-base font-extrabold mt-1">+250 Industrial Work Orders</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Generates 250 multi-shift production orders across 4 assembly lines in a single O(N) batch.
                </p>
              </div>
              <Button
                onClick={() => handleBulkGenerateWorkOrders(250)}
                className="w-full rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-700 text-white"
              >
                <Zap size={14} className="mr-1.5" /> Inject +250 Work Orders
              </Button>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-500 uppercase">Warehouse Scale</span>
                <h4 className="text-base font-extrabold mt-1">+500 Inventory SKUs</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Populates 500 industrial spare parts, microcontrollers, and tooling lots with stock thresholds.
                </p>
              </div>
              <Button
                onClick={() => handleBulkGenerateInventory(500)}
                className="w-full rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Package size={14} className="mr-1.5" /> Inject +500 Inventory SKUs
              </Button>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4">
              <div>
                <span className="text-xs font-mono font-bold text-indigo-500 uppercase">Commercial Pipeline</span>
                <h4 className="text-base font-extrabold mt-1">+200 Enterprise CRM Deals</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Adds 200 B2B enterprise accounts and contract pipelines with instant pagination &amp; search.
                </p>
              </div>
              <Button
                onClick={() => handleBulkGenerateClients(200)}
                className="w-full rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Building2 size={14} className="mr-1.5" /> Inject +200 CRM Accounts
              </Button>
            </div>

            <div className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between gap-4">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-500 uppercase">Multi-User Concurrency</span>
                <h4 className="text-base font-extrabold mt-1">+250 Concurrent Users</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Provisions 250 operator &amp; student accounts on the backend via async write-behind batching.
                </p>
              </div>
              <Button
                disabled={isSeedingServerUsers}
                onClick={() => handleBulkSeedServerUsers(250)}
                className="w-full rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Users size={14} className="mr-1.5" />
                {isSeedingServerUsers ? 'Provisioning...' : 'Seed +250 Server Users'}
              </Button>
            </div>
          </div>

          {/* Real-Time Multi-User Operational Event Stream */}
          <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-extrabold flex items-center gap-2">
                  <Activity size={16} className="text-emerald-500" />
                  <span>Real-Time Multi-User Operational Broadcast Bus (Room: enterprise-live-bus)</span>
                </h4>
                <p className="text-xs text-muted-foreground">
                  Events dispatched here broadcast in O(1) time to all connected operator terminals and browser tabs simultaneously.
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() =>
                  broadcastEnterpriseEvent(
                    `Manual Plant Sync Ping — ${workOrders.length} WOs / ${inventory.length} SKUs verified`
                  )
                }
                className="rounded-xl text-xs font-bold"
              >
                Broadcast Sync Pulse
              </Button>
            </div>

            <div className="rounded-xl bg-background border border-border divide-y divide-border max-h-60 overflow-y-auto">
              {liveBusEvents.length === 0 ? (
                <div className="p-6 text-center text-xs text-muted-foreground">
                  No live broadcast events yet. Trigger a bulk injection or click &ldquo;Broadcast Sync Pulse&rdquo; to test real-time multi-user propagation.
                </div>
              ) : (
                liveBusEvents.map((evt) => (
                  <div key={evt.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold text-emerald-500 shrink-0">[{evt.actor}]</span>
                      <span className="truncate font-medium">{evt.message}</span>
                    </div>
                    <span className="font-mono text-muted-foreground shrink-0 tabular-nums">
                      {evt.timestamp}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
