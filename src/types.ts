export type TaskStatus = 'Not started' | 'In progress' | 'Urgent' | 'Completed';

export type TaskPriority = 'Low' | 'Medium' | 'High';

export type WorkspaceMode = 'student' | 'business' | 'company' | 'industrial' | 'personal';

export type DefaultTaskCategory =
  | 'Personal'
  | 'Academic'
  | 'Industrial'
  | 'Production'
  | 'Business'
  | 'Clients'
  | 'Operations'
  | 'Finance'
  | 'Other';
export type TaskCategory = DefaultTaskCategory | string;

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  date: string;
  dueDate?: string;
  estimatedDuration?: number; // in minutes
  subtasks?: { id: string; title: string; completed: boolean }[];
  category?: TaskCategory;
  subCategory?: string;
  xpReward?: number;
}

export interface Habit {
  id: string;
  title: string;
  current: number;
  goal: number;
  icon: string;
  color: string;
}

export interface HabitLog {
  date: string; // YYYY-MM-DD
  completions: { [habitId: string]: boolean };
}

export interface FocusItem {
  id: string;
  title: string;
  completed: boolean;
  category?: string;
}

export interface Chapter {
  id: string;
  name: string;
  completed: boolean;
}

export interface Subject {
  id: string;
  name: string;
  chapters: Chapter[];
  color: string;
  resourceLink?: string;
  credits?: number;
  masteryPoints?: number;
  certificate?: string;
}

export interface ClientProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  status: 'Completed' | 'In Progress' | 'Upcoming' | 'Awaiting Sign-Off';
  approvedByClient?: boolean;
  deliverableUrl?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'Planning' | 'In Progress' | 'Completed';
  githubLink?: string;
  liveLink?: string;
  tags: string[];
  progress: number;
  clientId?: string;
  clientName?: string;
  dueDate?: string;
  budget?: number;
  milestones?: ClientProjectMilestone[];
}

export interface ClientPortalMessage {
  id: string;
  clientId: string;
  clientName: string;
  senderName: string;
  senderRole: 'client' | 'team';
  message: string;
  timestamp: string;
  channel: 'General' | 'Project & Deliverables' | 'Billing & Support';
  attachmentName?: string;
}

export type AssignmentType = 'Lab Report' | 'Essay' | 'Presentation' | 'Group Assignment' | 'Homework' | 'Quiz' | 'Project' | 'Other';
export type SubmissionStatus = 'Not started' | 'In progress' | 'Done';

export interface Assignment {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string;
  type: AssignmentType;
  status: SubmissionStatus;
  priority: 'Low' | 'Medium' | 'High';
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string;
  date: string;
  completed: boolean;
  duration?: number;
  format?: 'Written' | 'Multiple Choice' | 'Oral' | 'Practical' | 'Other';
  status?: 'Upcoming' | 'Completed' | 'Graded';
  syllabus?: string[];
}

export interface BrainDump {
  id: string;
  content: string;
  timestamp: number;
}

export interface Grade {
  id: string;
  subjectId: string;
  name: string;
  score: number;
  maxScore: number;
  weight: number;
}

export interface GradeItem {
  id: string;
  name: string;
  grade: number;
  credits: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  type: 'task' | 'exam' | 'assignment' | 'custom' | 'birthday' | 'anniversary' | 'revision';
  color?: string;
  time?: string;
  location?: string;
}

export interface TimetableEntry {
  id: string;
  subject: string;
  teacher?: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
  room?: string;
  location?: string;
  color?: string;
  completed?: boolean;
  recurrence?: 'Weekly' | 'Week A' | 'Week B' | 'Odd Days' | 'Even Days';
  isPaused?: boolean;
}

export interface ClassCheckIn {
  id: string;
  timetableEntryId: string;
  subject: string;
  date: string;
  coveredTopic: string;
  homeworkAssigned: boolean;
  homeworkDetails?: string;
  estimatedMinutes?: number;
  status: 'Pending' | 'Completed' | 'Dismissed' | 'DidNotHappen';
  snoozeUntil?: number;
}

export interface Flashcard {
  id: string;
  subjectId?: string;
  front: string;
  back: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  lastReviewed?: number; // timestamp
  nextReview?: number; // timestamp
  level?: number; // Spaced repetition level (e.g. 0 to 5)
}

export interface FlashcardDeck {
  id: string;
  name: string;
  cards: Flashcard[];
  color: string;
  subjectId?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  tags: string[];
  isPinned?: boolean;
  subjectId?: string;
  folderId?: string;
  pdfUrl?: string;
}

export interface ProblemSolution {
   id: string;
   title: string;
   problem: string;
   solution: string;
   category: 'Financial' | 'Focus' | 'Health' | 'Academic';
   icon: string;
   isDetected: boolean;
   fixAction?: string;
 }

export interface CareerMilestone {
  id: string;
  title: string;
  isCompleted: boolean;
  type: 'Skill' | 'Project' | 'Certificate';
}

export interface CareerPath {
  id: string;
  name: string;
  description: string;
  matchPercentage: number;
  requiredSkills: string[];
  milestones: CareerMilestone[];
  salaryRange: string;
}

export interface MoodLog {
  id: string;
  date: string;
  score: number; // 1-10
  tags: string[];
}

export interface BudgetProjection {
  currentSavings: number;
  projectedExpense: number;
  burnRate: number; // monthly
  safeToSpend: number;
}

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: 'Scholarship' | 'Hackathon' | 'Internship';
  deadline: string;
  reward?: string;
  matchScore: number;
}

export type ApplicationStatus = 'Interested' | 'Applied' | 'Interviewing' | 'Offer' | 'Rejected' | 'Accepted';

export interface PlacementApplication {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  dateApplied?: string;
  deadline?: string;
  link?: string;
  notes?: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: 'Food' | 'Transport' | 'Study' | 'Leisure' | 'Stationery' | 'Allowance' | 'Work' | 'Other';
  date: string;
}

export interface InternalMail {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  content: string;
  timestamp: string;
  read: boolean;
  priority: 'Normal' | 'Urgent' | 'Academic';
}

export interface StudySession {
  id: string;
  subjectId: string;
  duration: number; // in minutes
  date: string;
  mode: 'work' | 'break';
}

export interface ScheduleItem {
  id: string;
  block: string; // e.g., "7:00-8:00"
  activity: string;
  category: 'Break' | 'School' | 'Study Time' | 'Work Block' | 'Client Call' | 'Other';
  location: 'Home' | 'Campus' | 'Office' | 'Remote' | 'Park' | 'Library' | 'Gym' | 'Other';
  energyLevel: 'Low' | 'Medium' | 'High';
  notes?: string;
}

export type ClientStage = 'Lead' | 'Proposal' | 'Negotiation' | 'Active' | 'Retained' | 'Archived';

export interface ClientDeal {
  id: string;
  name: string;
  company: string;
  email: string;
  phone?: string;
  stage: ClientStage;
  dealValue: number;
  nextFollowUp?: string;
  industry?: string;
  notes?: string;
  createdAt: string;
  portalAccessCode?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue';

export interface BusinessInvoice {
  id: string;
  invoiceNumber: string;
  clientId?: string;
  clientName: string;
  clientEmail?: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  taxRate: number; // percentage e.g. 18
  items: InvoiceLineItem[];
  notes?: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Hardware' | 'Software License' | 'Office Supply' | 'Merchandise' | 'Lab Kit' | 'Other';
  quantity: number;
  minStock: number;
  unitCost: number;
  location: string;
  assignedTo?: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: 'Executive' | 'Engineering' | 'Operations' | 'Sales & CRM' | 'Design' | 'Academic Group' | 'Finance';
  email: string;
  status: 'Active' | 'Busy' | 'On Leave' | 'Contractor';
  capacityPercent: number; // 0-100 workload
  monthlyCost: number;
  skills: string[];
}

export interface SOPChecklistStep {
  id: string;
  text: string;
  done: boolean;
}

export interface OperationSOP {
  id: string;
  title: string;
  category: 'Standard Operating Procedure' | 'Meeting Minutes' | 'Onboarding' | 'Vendor Contract' | 'Compliance';
  owner: string;
  updatedAt: string;
  summary: string;
  steps: SOPChecklistStep[];
}

export type WorkOrderStatus = 'Queued' | 'In Production' | 'Quality Check' | 'Completed' | 'Halted';

export interface IndustrialWorkOrder {
  id: string;
  orderCode: string;
  productName: string;
  sku: string;
  productionLine: string;
  batchQuantity: number;
  completedUnits: number;
  scrapUnits: number;
  status: WorkOrderStatus;
  priority: TaskPriority;
  shift: 'Shift A (06:00-14:00)' | 'Shift B (14:00-22:00)' | 'Shift C (22:00-06:00)';
  supervisor: string;
  dueDate: string;
  notes?: string;
}

export type MachineOperationalStatus = 'Running' | 'Idle' | 'Maintenance' | 'Fault';

export interface PlantMachineAsset {
  id: string;
  machineCode: string;
  name: string;
  zone: string;
  status: MachineOperationalStatus;
  oeePercent: number; // Overall Equipment Effectiveness 0-100
  temperatureC: number;
  vibrationMmS: number;
  cycleTimeSec: number;
  uptimeHours: number;
  lastMaintenance: string;
  nextMaintenance: string;
  operator: string;
}

export interface QualityInspectionLog {
  id: string;
  batchCode: string;
  productName: string;
  inspector: string;
  sampleSize: number;
  defectsFound: number;
  result: 'Pass' | 'Hold' | 'Reject';
  notes?: string;
  timestamp: string;
}

export interface ERPCompanyEntity {
  id: string;
  code: string;
  name: string;
  industry: string;
  currency: string;
  taxId: string;
  headquarters: string;
  status: 'Active' | 'Consolidated';
}

export interface HRLeaveAttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  companyId: string;
  date: string;
  checkInTime: string;
  attendanceStatus: 'Present' | 'Remote' | 'On Leave' | 'Late';
  leaveType?: 'None' | 'Annual Leave' | 'Sick Leave' | 'Academic Leave';
  leaveDays: number;
  leaveApproval: 'Approved' | 'Pending' | 'N/A';
  payrollStatus: 'Processed' | 'Scheduled' | 'On Hold';
  netPay: number;
}

export interface SalesOrderQuote {
  id: string;
  orderNumber: string;
  companyId: string;
  clientName: string;
  type: 'Quotation' | 'Sales Order';
  status: 'Draft Quote' | 'Sent Quote' | 'Confirmed Order' | 'Fulfilled' | 'Invoiced';
  itemsSummary: string;
  totalAmount: number;
  taxAmount: number;
  salesRep: string;
  createdAt: string;
  validUntil: string;
}

export interface PurchaseOrderVendor {
  id: string;
  poNumber: string;
  companyId: string;
  vendorName: string;
  vendorCategory: 'Raw Materials' | 'Semiconductors & PCB' | 'Cloud & SaaS' | 'Logistics & Freight' | 'Industrial Tooling';
  itemsSummary: string;
  totalCost: number;
  status: 'Draft PO' | 'Ordered' | 'Received' | 'Paid';
  paymentDueDate: string;
  warehouse: string;
}

export interface MarketingCampaign {
  id: string;
  campaignCode: string;
  companyId: string;
  name: string;
  channel: 'Email Marketing' | 'LinkedIn B2B' | 'Search SEM' | 'Trade Show' | 'Product Webinar';
  status: 'Active' | 'Scheduled' | 'Completed' | 'Paused';
  budget: number;
  spend: number;
  emailsSent: number;
  openRatePercent: number;
  leadsGenerated: number;
  roiPercent: number;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  companyId: string;
  customerName: string;
  subject: string;
  category: 'Technical Issue' | 'Billing & Invoice' | 'SLA Complaint' | 'Feature Request' | 'Hardware Warranty';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Waiting on Customer' | 'Resolved';
  assignedAgent: string;
  slaHoursRemaining: number;
  createdAt: string;
  resolutionNotes?: string;
}

export interface EnterpriseDocument {
  id: string;
  docCode: string;
  companyId: string;
  title: string;
  category: 'Contract & SLA' | 'Financial Audit' | 'ISO & Engineering Spec' | 'HR Policy' | 'Vendor Agreement';
  version: string;
  accessLevel: 'Public Internal' | 'Department Only' | 'Confidential RBAC' | 'Executive Only';
  owner: string;
  updatedAt: string;
  fileSize: string;
  history: { version: string; updatedBy: string; date: string; changeNote: string }[];
}

export interface ERPRolePermission {
  roleId: string;
  roleName: string;
  description: string;
  modulesAccess: string[];
  canWrite: boolean;
  canApproveFinancials: boolean;
  canExportData: boolean;
  canManageUsers: boolean;
}

export interface ERPWorkflowRule {
  id: string;
  name: string;
  trigger: string;
  condition: string;
  action: string;
  enabled: boolean;
  lastTriggeredAt: string;
  executionCount: number;
}

export interface ERPAuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  companyId: string;
  module: string;
  action: string;
  severity: 'Info' | 'Warning' | 'Security';
}




