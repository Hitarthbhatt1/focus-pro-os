import { Task, Habit, FocusItem, Subject, Assignment, Exam, TimetableEntry, FlashcardDeck, Note, ScheduleItem, HabitLog, Transaction, InternalMail, StudySession, PlacementApplication, ClientDeal, BusinessInvoice, InventoryItem, TeamMember, OperationSOP, Project, ClientPortalMessage, IndustrialWorkOrder, PlantMachineAsset, QualityInspectionLog, ERPCompanyEntity, HRLeaveAttendanceRecord, SalesOrderQuote, PurchaseOrderVendor, MarketingCampaign, SupportTicket, EnterpriseDocument, ERPRolePermission, ERPWorkflowRule, ERPAuditLogEntry } from './types';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { id: '1', title: 'Monthly Allowance', amount: 15000, type: 'income', category: 'Allowance', date: '2026-07-01' },
  { id: '2', title: 'Apartment Rent', amount: 6000, type: 'expense', category: 'Other', date: '2026-07-02' },
  { id: '3', title: 'Groceries', amount: 2500, type: 'expense', category: 'Food', date: '2026-07-03' },
  { id: '4', title: 'Cafeteria Lunch', amount: 150, type: 'expense', category: 'Food', date: '2026-07-10' },
  { id: '5', title: 'Books', amount: 800, type: 'expense', category: 'Stationery', date: '2026-07-12' },
  { id: '6', title: 'Bus Pass', amount: 500, type: 'expense', category: 'Transport', date: '2026-07-15' },
  { id: '7', title: 'Project Materials', amount: 400, type: 'expense', category: 'Stationery', date: '2026-07-14' },
];

export const INITIAL_MAIL: InternalMail[] = [
  { 
    id: 'm1', 
    sender: 'University Admin', 
    subject: 'Upcoming Semester Registration', 
    preview: 'Please ensure you register for your courses by next Friday.', 
    content: 'Dear Student,\n\nWe are writing to remind you that the registration for the upcoming semester is now open. Please log in to the portal and select your courses by next Friday to avoid late fees.\n\nBest regards,\nUniversity Administration',
    timestamp: '2026-04-18T10:00:00Z',
    read: false,
    priority: 'Academic' 
  },
  { 
    id: 'm2', 
    sender: 'Professor Alistair', 
    subject: 'Biology Lab postponed', 
    preview: 'The lab session scheduled for Tuesday has been moved to Thursday.', 
    content: 'Hello everyone,\n\nDue to unforeseen maintenance in the lab, our session scheduled for this Tuesday has been moved to Thursday at the same time. Apologies for the inconvenience.\n\nBest,\nProf. Alistair',
    timestamp: '2026-04-19T08:30:00Z',
    read: false,
    priority: 'Urgent' 
  },
  { 
    id: 'm3', 
    sender: 'Student Guild', 
    subject: 'Weekend Social Event!', 
    preview: 'Join us this Saturday for a student mixer and pizza party.', 
    content: 'Hi all!\n\nThe Student Guild is hosting a mixer this Saturday at 7 PM in the main hall. There will be free pizza and music. Come meet your fellow students!\n\nCheers!',
    timestamp: '2026-04-17T15:00:00Z',
    read: true,
    priority: 'Normal' 
  }
];

const getRelativeDateStr = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const INITIAL_STUDY_SESSIONS: StudySession[] = [
  { id: 's1', subjectId: 'dfs', duration: 50, date: getRelativeDateStr(6), mode: 'work' },
  { id: 's2', subjectId: 'cpp', duration: 35, date: getRelativeDateStr(5), mode: 'work' },
  { id: 's3', subjectId: 'mmrjg', duration: 65, date: getRelativeDateStr(4), mode: 'work' },
  { id: 's4', subjectId: 'dfs', duration: 45, date: getRelativeDateStr(3), mode: 'work' },
  { id: 's5', subjectId: 'cpp', duration: 80, date: getRelativeDateStr(2), mode: 'work' },
  { id: 's6', subjectId: 'dfs', duration: 55, date: getRelativeDateStr(1), mode: 'work' },
  { id: 's7', subjectId: 'cpp', duration: 40, date: getRelativeDateStr(0), mode: 'work' },
];

export const INITIAL_HABITS: Habit[] = [
  { id: 'h1', title: 'Drink 2L Water', current: 0, goal: 1, icon: 'Droplets', color: 'text-blue-500' },
  { id: 'h2', title: 'Read 20 pages', current: 0, goal: 1, icon: 'BookOpen', color: 'text-purple-500' },
  { id: 'h3', title: 'Solve 2 Leetcode', current: 0, goal: 1, icon: 'Code', color: 'text-orange-500' },
  { id: 'h4', title: 'Morning Workout', current: 0, goal: 1, icon: 'Dumbbell', color: 'text-green-500' },
];

export const INITIAL_HABIT_LOGS: HabitLog[] = [
  { date: '2026-04-01', completions: { h1: true, h2: true, h3: false, h4: true, h5: true, h6: false } },
  { date: '2026-04-02', completions: { h1: true, h2: true, h3: true, h4: true, h5: true, h6: true } },
  { date: '2026-04-03', completions: { h1: false, h2: true, h3: true, h4: false, h5: true, h6: true } },
  { date: '2026-04-04', completions: { h1: true, h2: false, h3: true, h4: true, h5: false, h6: true } },
  { date: '2026-04-05', completions: { h1: true, h2: true, h3: true, h4: true, h5: true, h6: true } },
  { date: '2026-04-06', completions: { h1: true, h2: true, h3: true, h4: true, h5: true, h6: true } },
];

export const INITIAL_FOCUS: FocusItem[] = [];

export const INITIAL_SUBJECTS: Subject[] = [
  { 
    id: 'dfs', 
    name: 'Data File Structures (DFS)', 
    chapters: [
      { id: 'dfs-u1', name: 'Unit 1', completed: false },
      { id: 'dfs-u2', name: 'Unit 2', completed: false },
      { id: 'dfs-u3', name: 'Unit 3', completed: false }
    ], 
    color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
  },
  { id: 'dfs3', name: 'DFS Three', chapters: [], color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  { 
    id: 'cpp', 
    name: 'C++ Programming', 
    chapters: [
      { id: 'cpp-u1', name: 'Unit 1', completed: false },
      { id: 'cpp-u2', name: 'Unit 2', completed: false },
      { id: 'cpp-u3', name: 'Unit 3', completed: false }
    ], 
    color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' 
  },
  { 
    id: 'mmrjg', 
    name: 'MMRJG (MM)', 
    chapters: [
      { id: 'mm-u1', name: 'Unit 1', completed: false },
      { id: 'mm-u2', name: 'Unit 2', completed: false },
      { id: 'mm-u3', name: 'Unit 3', completed: false },
      { id: 'mm-u4', name: 'Unit 4', completed: false }
    ], 
    color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' 
  },
  { id: 'pemkt', name: 'PEMKT (PS)', chapters: [], color: 'bg-green-500/10 text-green-400 border-green-500/20' },
  { 
    id: 'eng', 
    name: 'Eng HSVI', 
    chapters: [
      { id: 'eng-c1', name: 'Chapter 1', completed: false },
      { id: 'eng-c2', name: 'Chapter 2', completed: false }
    ], 
    color: 'bg-red-500/10 text-red-400 border-red-500/20' 
  },
  { 
    id: 'mbsjm', 
    name: 'MBSJM (IBM)', 
    chapters: [
      { id: 'ibm-c1', name: 'Chapter 1', completed: false },
      { id: 'ibm-c2', name: 'Chapter 2', completed: false }
    ], 
    color: 'bg-teal-500/10 text-teal-400 border-teal-500/20' 
  },
  { 
    id: 'os', 
    name: 'Operating Systems (OS)', 
    chapters: [
      { id: 'os-u1', name: 'Unit 1', completed: false },
      { id: 'os-u2', name: 'Unit 2', completed: false },
      { id: 'os-u3', name: 'Unit 3', completed: false },
      { id: 'os-u4', name: 'Unit 4', completed: false }
    ], 
    color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
  }
];

export const INITIAL_TASKS: Task[] = [
  { id: 't1', title: 'Complete DFS Assignment 1', status: 'In progress', date: getRelativeDateStr(1), dueDate: getRelativeDateStr(-3), priority: 'High', category: 'Academic', subCategory: 'DataStructures' },
  { id: 't2', title: 'Send Q4 Retainer Proposal to Apex Labs', status: 'In progress', date: getRelativeDateStr(0), dueDate: getRelativeDateStr(-2), priority: 'High', category: 'Business', subCategory: 'ClientSales' },
  { id: 't3', title: 'Restock Lab & Office Inventory Kits', status: 'Not started', date: getRelativeDateStr(0), priority: 'Medium', category: 'Operations', subCategory: 'Procurement' },
  { id: 't4', title: 'Start C++ Assignment One', status: 'Not started', date: getRelativeDateStr(1), dueDate: getRelativeDateStr(-5), priority: 'High', category: 'Academic', subCategory: 'CppLab' },
  { id: 't5', title: 'Reconcile Monthly Tax & Vendor Invoices', status: 'Not started', date: getRelativeDateStr(0), priority: 'Medium', category: 'Finance', subCategory: 'Accounting' },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  { id: '1', title: 'Assignment 1', subjectId: 'dfs', dueDate: '2026-07-20', type: 'Homework', status: 'In progress', priority: 'High' },
  { id: '2', title: 'Assignment 2', subjectId: 'dfs', dueDate: '2026-07-25', type: 'Project', status: 'Not started', priority: 'Medium' },
  { id: '3', title: 'Assignment 1', subjectId: 'dfs3', dueDate: '2026-07-10', type: 'Homework', status: 'Done', priority: 'Low' },
  { id: '4', title: 'Assignment 2', subjectId: 'dfs3', dueDate: '2026-07-12', type: 'Project', status: 'Done', priority: 'Low' },
  { id: '5', title: 'Assignment Not Even Completed', subjectId: 'dfs3', dueDate: '2026-07-18', type: 'Homework', status: 'Not started', priority: 'High' },
  { id: '6', title: 'C++ Assignment One', subjectId: 'cpp', dueDate: '2026-07-22', type: 'Homework', status: 'Not started', priority: 'High' },
];

export const INITIAL_EXAMS: Exam[] = [
  { id: 'e1', title: 'Physics Midterm', subjectId: 'physics', date: '2026-05-15T09:00:00Z', duration: 120, format: 'Written', status: 'Upcoming', syllabus: ['Kinematics', 'Laws of Motion', 'Work, Energy and Power'], completed: false },
  { id: 'e2', title: 'Chemistry Quiz', subjectId: 'chemistry', date: '2026-05-01T10:30:00Z', duration: 45, format: 'Multiple Choice', status: 'Upcoming', syllabus: ['Thermodynamics'], completed: false },
  { id: 'e3', title: 'Math Final', subjectId: 'math', date: '2026-06-10T14:00:00Z', duration: 180, format: 'Written', status: 'Upcoming', syllabus: ['Calculus full syllabus'], completed: false },
];

export const INITIAL_TIMETABLE: TimetableEntry[] = [
  { id: 'm1', day: 'Monday', startTime: '13:15', endTime: '14:15', subject: 'mmrjg', room: 'C - 3', location: 'C - 3', completed: false },
  { id: 'm2', day: 'Monday', startTime: '14:15', endTime: '16:15', subject: 'Lab', room: 'Lab - 4', location: 'Lab - 4', completed: false },
  { id: 'm3', day: 'Monday', startTime: '16:30', endTime: '17:30', subject: 'pemkt', room: 'C - 5', location: 'C - 5', completed: false },
  { id: 'm4', day: 'Monday', startTime: '17:30', endTime: '18:30', subject: 'pemkt', room: 'C - 5', location: 'C - 5', completed: false },

  { id: 'tu1', day: 'Tuesday', startTime: '13:15', endTime: '14:15', subject: 'cpp', room: 'EMB', location: 'EMB', completed: false },
  { id: 'tu2', day: 'Tuesday', startTime: '16:30', endTime: '17:30', subject: 'eng', room: 'HSVI', location: 'HSVI', completed: false },

  { id: 'w1', day: 'Wednesday', startTime: '13:15', endTime: '14:15', subject: 'mmrjg', room: '', location: '', completed: false },
  { id: 'w2', day: 'Wednesday', startTime: '16:30', endTime: '17:30', subject: 'mbsjm', room: '', location: '', completed: false },

  { id: 'th1', day: 'Thursday', startTime: '13:15', endTime: '14:15', subject: 'cpp', room: 'EMB', location: 'EMB', completed: false },
  { id: 'th2', day: 'Thursday', startTime: '16:30', endTime: '17:30', subject: 'pemkt', room: '', location: '', completed: false },

  { id: 'f1', day: 'Friday', startTime: '13:15', endTime: '14:15', subject: 'mmrjg', room: '', location: '', completed: false },
  { id: 'f2', day: 'Friday', startTime: '16:30', endTime: '17:30', subject: 'eng', room: 'HSVI', location: 'HSVI', completed: false },

  { id: 's1', day: 'Saturday', startTime: '13:15', endTime: '14:15', subject: 'cpp', room: 'EMB', location: 'EMB', completed: false },
  { id: 's2', day: 'Saturday', startTime: '16:30', endTime: '17:30', subject: 'mbsjm', room: 'BMSJM', location: 'BMSJM', completed: false }
];

export const INITIAL_APPLICATIONS: PlacementApplication[] = [
  { id: '1', company: 'Google', role: 'SWE Intern', status: 'Interested', deadline: '2026-06-01' },
  { id: '2', company: 'Amazon', role: 'SDE Intern', status: 'Applied', dateApplied: '2026-04-10', deadline: '2026-05-15' },
  { id: '3', company: 'Microsoft', role: 'Product Manager Intern', status: 'Interviewing', dateApplied: '2026-03-25', notes: 'Round 2 scheduled for Monday.' }
];

export const INITIAL_DECKS: FlashcardDeck[] = [
  { id: '1', name: 'Physics - Kinematics Formulas', subjectId: 'physics', color: '#6366f1', cards: [
    { id: 'c1', front: 'What is the formula for average velocity?', back: 'v_avg = Δx / Δt\n(Displacement over time)', lastReviewed: Date.now() - 86400000, nextReview: Date.now(), level: 1, difficulty: 'Medium', subjectId: 'physics' },
    { id: 'c2', front: 'First kinematic equation (velocity, acceleration, time)', back: 'v = v0 + at', lastReviewed: Date.now() - 172800000, nextReview: Date.now() - 10000, level: 0, difficulty: 'Easy', subjectId: 'physics' }
  ]},
  { id: '2', name: 'Chemistry - Organic Groups', subjectId: 'chemistry', color: '#f59e0b', cards: [
    { id: 'c3', front: 'Structure of an Alcohol', back: 'R-OH', lastReviewed: Date.now() - 10000, nextReview: Date.now() + 86400000, level: 2, difficulty: 'Medium', subjectId: 'chemistry' },
    { id: 'c4', front: 'Structure of a Carboxylic Acid', back: 'R-COOH', level: 0, difficulty: 'Hard', subjectId: 'chemistry' },
    { id: 'c5', front: 'Structure of an Amine', back: 'R-NH2', level: 0, difficulty: 'Easy', subjectId: 'chemistry' }
  ]},
  { id: '3', name: 'Engineering Mathematics 2 (M2)', subjectId: 'math', color: '#10b981', cards: [
    { id: 'm1', front: 'What is a Linear Differential Equation?', back: 'An Equation of the form dy/dx + Py = Q where P and Q are constants or functions of x.', level: 1, difficulty: 'Medium', subjectId: 'math' },
    { id: 'm2', front: 'Infinite Series: Ratio Test', back: 'L = lim (n->inf) |a_{n+1}/a_n|. If L < 1, series converges.', level: 0, difficulty: 'Hard', subjectId: 'math' },
    { id: 'm3', front: 'Euler\'s Theorem for Homogeneous Functions', back: 'x(∂f/∂x) + y(∂f/∂y) = nf', level: 0, difficulty: 'Medium', subjectId: 'math' }
  ]}
];

export const INITIAL_NOTES: Note[] = [
  { id: 'n1', title: 'DFS Basics', content: '# Data and File Structures\n\n## Trees\n- Binary Trees\n- BST\n- AVL Trees\n\nStored in base file as requested.', date: '2026-07-14', tags: ['dfs', 'programming'] },
  { id: 'n2', title: 'C++ Pointers', content: '# Pointers\n\n- Memory addresses\n- References vs Pointers\n- Smart pointers (std::unique_ptr)\n\nStored in base file.', date: '2026-07-15', tags: ['cpp'] }
];

export const INITIAL_SCHEDULE: ScheduleItem[] = [
  { id: '1', block: '07:00-08:00', activity: 'Morning routine ☕', category: 'Break', location: 'Home', energyLevel: 'Low', notes: 'Shower, breakfast etc.' },
  { id: '2', block: '08:00-10:00', activity: 'Class: Math 📐', category: 'School', location: 'Campus', energyLevel: 'High', notes: 'Focus on new chapter' },
  { id: '3', block: '10:00-11:00', activity: 'Break 🍎', category: 'Break', location: 'Campus', energyLevel: 'Medium', notes: 'Take a short walk' },
  { id: '4', block: '11:00-12:00', activity: 'Study: History 📜', category: 'Study Time', location: 'Campus', energyLevel: 'High', notes: 'Outline key points for essay draft' },
  { id: '5', block: '12:00-13:00', activity: 'Lunch + rest 🥗', category: 'Break', location: 'Park', energyLevel: 'Medium' },
  { id: '6', block: '13:00-15:00', activity: 'Class: Chemistry 🧪', category: 'Study Time', location: 'Campus', energyLevel: 'High', notes: 'Complete lab sheet & prep tomorrow' },
  { id: '7', block: '15:00-16:00', activity: 'Self Study Block 📚', category: 'Study Time', location: 'Library', energyLevel: 'Medium', notes: 'Quiz prep' },
  { id: '8', block: '16:00-17:00', activity: 'Chill / Hobby 🎨', category: 'Break', location: 'Home', energyLevel: 'Low', notes: 'Free time' },
  { id: '9', block: '17:00-18:00', activity: 'Gym or walk 🏃', category: 'Break', location: 'Gym', energyLevel: 'Medium', notes: 'Move & reset' },
  { id: '10', block: '18:00-19:00', activity: 'Dinner 🍽️', category: 'Break', location: 'Home', energyLevel: 'Low', notes: 'Family/solo time' },
  { id: '11', block: '19:00-21:00', activity: 'Revision or Projects 💻', category: 'Study Time', location: 'Home', energyLevel: 'Medium', notes: 'Assignments / deep work' },
  { id: '12', block: '21:00-22:00', activity: 'Relax / Journal ✍️', category: 'Break', location: 'Home', energyLevel: 'Low', notes: 'Reflect & wind down' },
];

export const INITIAL_CLIENTS: ClientDeal[] = [
  {
    id: 'cli-1',
    name: 'Elena Rostova',
    company: 'Apex Cloud Systems',
    email: 'elena@apexcloud.io',
    phone: '+1 (415) 890-2214',
    stage: 'Active',
    dealValue: 48000,
    nextFollowUp: getRelativeDateStr(-2),
    industry: 'SaaS & Cloud',
    notes: 'Monthly UI/platform engineering retainer.',
    createdAt: getRelativeDateStr(14),
    portalAccessCode: 'APEX-2026',
  },
  {
    id: 'cli-2',
    name: 'Rohan Mehta',
    company: 'Vanguard Retail Co.',
    email: 'rohan@vanguardretail.in',
    phone: '+91 98112 34091',
    stage: 'Proposal',
    dealValue: 32500,
    nextFollowUp: getRelativeDateStr(-1),
    industry: 'E-Commerce',
    notes: 'Requested custom inventory & analytics portal.',
    createdAt: getRelativeDateStr(5),
    portalAccessCode: 'VANG-2026',
  },
  {
    id: 'cli-3',
    name: 'Marcus Vance',
    company: 'Northstar Logistics',
    email: 'mvance@northstar.co',
    phone: '+1 (312) 445-9012',
    stage: 'Negotiation',
    dealValue: 75000,
    nextFollowUp: getRelativeDateStr(0),
    industry: 'Supply Chain',
    notes: 'Reviewing SLA terms and onboarding timeline.',
    createdAt: getRelativeDateStr(8),
    portalAccessCode: 'NSTR-2026',
  },
  {
    id: 'cli-4',
    name: 'Dr. Priya Nair',
    company: 'BioMed EdTech Lab',
    email: 'priya@biomedlab.org',
    stage: 'Lead',
    dealValue: 18000,
    nextFollowUp: getRelativeDateStr(-4),
    industry: 'EdTech',
    notes: 'Interested in student assessment integration.',
    createdAt: getRelativeDateStr(2),
    portalAccessCode: 'BIOM-2026',
  },
];

export const INITIAL_INVOICES: BusinessInvoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2026-104',
    clientId: 'cli-1',
    clientName: 'Apex Cloud Systems',
    clientEmail: 'elena@apexcloud.io',
    issueDate: getRelativeDateStr(10),
    dueDate: getRelativeDateStr(-5),
    status: 'Paid',
    taxRate: 18,
    items: [
      { id: 'ii-1', description: 'Platform Architecture & Sprint Delivery', quantity: 1, unitPrice: 30000 },
      { id: 'ii-2', description: 'Cloud Performance Optimization', quantity: 1, unitPrice: 10000 },
    ],
    notes: 'Settled via wire transfer.',
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2026-105',
    clientId: 'cli-3',
    clientName: 'Northstar Logistics',
    clientEmail: 'mvance@northstar.co',
    issueDate: getRelativeDateStr(3),
    dueDate: getRelativeDateStr(-11),
    status: 'Sent',
    taxRate: 18,
    items: [
      { id: 'ii-3', description: 'Operations Dashboard Phase 1 Milestone', quantity: 1, unitPrice: 25000 },
    ],
    notes: 'Net-14 payment terms.',
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2026-103',
    clientId: 'cli-2',
    clientName: 'Vanguard Retail Co.',
    clientEmail: 'rohan@vanguardretail.in',
    issueDate: getRelativeDateStr(20),
    dueDate: getRelativeDateStr(2),
    status: 'Overdue',
    taxRate: 18,
    items: [
      { id: 'ii-4', description: 'Discovery Audit & Technical Blueprint', quantity: 1, unitPrice: 12000 },
    ],
    notes: 'Send polite follow-up reminder.',
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'asset-1',
    sku: 'HW-MBP-01',
    name: 'MacBook Pro M3 Workstations',
    category: 'Hardware',
    quantity: 4,
    minStock: 2,
    unitCost: 145000,
    location: 'HQ Tech Locker',
    assignedTo: 'Engineering Team',
    updatedAt: getRelativeDateStr(2),
  },
  {
    id: 'asset-2',
    sku: 'LIC-FIG-12',
    name: 'Figma & Cloud Pro Seats',
    category: 'Software License',
    quantity: 6,
    minStock: 5,
    unitCost: 1200,
    location: 'Cloud Admin Portal',
    assignedTo: 'Design & Product',
    updatedAt: getRelativeDateStr(1),
  },
  {
    id: 'asset-3',
    sku: 'LAB-ARD-08',
    name: 'IoT & Microcontroller Prototyping Kits',
    category: 'Lab Kit',
    quantity: 2,
    minStock: 5,
    unitCost: 3500,
    location: 'Campus Lab B-12',
    assignedTo: 'Hardware R&D',
    updatedAt: getRelativeDateStr(0),
  },
  {
    id: 'asset-4',
    sku: 'OFF-SSD-04',
    name: 'NVMe 2TB Backup Drives',
    category: 'Hardware',
    quantity: 3,
    minStock: 2,
    unitCost: 11500,
    location: 'Studio Safe',
    assignedTo: 'Operations',
    updatedAt: getRelativeDateStr(4),
  },
];

export const INITIAL_TEAM: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Hitarth Bhatt',
    role: 'Founder & Systems Lead',
    department: 'Executive',
    email: 'hitarth@focuspro.os',
    status: 'Active',
    capacityPercent: 85,
    monthlyCost: 0,
    skills: ['Architecture', 'Product Strategy', 'Full-Stack'],
  },
  {
    id: 'tm-2',
    name: 'Ananya Verma',
    role: 'Operations & Client Manager',
    department: 'Operations',
    email: 'ananya@focuspro.os',
    status: 'Active',
    capacityPercent: 72,
    monthlyCost: 28000,
    skills: ['CRM', 'Billing', 'SOP Automation'],
  },
  {
    id: 'tm-3',
    name: 'Liam O’Connor',
    role: 'Frontend & Mobile Engineer',
    department: 'Engineering',
    email: 'liam@focuspro.os',
    status: 'Busy',
    capacityPercent: 92,
    monthlyCost: 35000,
    skills: ['React', 'Electron', 'Capacitor'],
  },
  {
    id: 'tm-4',
    name: 'Sophia Chen',
    role: 'Academic Research Collaborator',
    department: 'Academic Group',
    email: 'sophia@university.edu',
    status: 'Active',
    capacityPercent: 60,
    monthlyCost: 0,
    skills: ['Data Structures', 'Technical Writing', 'QA'],
  },
];

export const INITIAL_SOPS: OperationSOP[] = [
  {
    id: 'sop-1',
    title: 'Client Onboarding & Project Kickoff Playbook',
    category: 'Standard Operating Procedure',
    owner: 'Ananya Verma',
    updatedAt: getRelativeDateStr(1),
    summary: 'Repeatable checklist executed whenever a client deal moves to Active.',
    steps: [
      { id: 's-1', text: 'Create signed scope agreement & send 50% deposit invoice', done: true },
      { id: 's-2', text: 'Provision Shared Collaborative Pad & project milestone board', done: true },
      { id: 's-3', text: 'Assign engineering owner & schedule weekly check-in slot', done: false },
    ],
  },
  {
    id: 'sop-2',
    title: 'Weekly Operations, Finance & Study Review',
    category: 'Meeting Minutes',
    owner: 'Hitarth Bhatt',
    updatedAt: getRelativeDateStr(0),
    summary: 'Every Sunday evening review across client receivables, low-stock alerts, and upcoming exams.',
    steps: [
      { id: 's-4', text: 'Follow up on overdue invoices and pending proposals', done: true },
      { id: 's-5', text: 'Reorder inventory items below minimum stock threshold', done: false },
      { id: 's-6', text: 'Lock Top 3 Priorities for Monday execution', done: false },
    ],
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'Cloud Infrastructure & Multi-Tenant Console v2',
    description: 'End-to-end redesign of the cloud deployment dashboard, telemetry APIs, and RBAC permission engine.',
    status: 'In Progress',
    clientId: 'cli-1',
    clientName: 'Apex Cloud Systems',
    progress: 72,
    dueDate: getRelativeDateStr(-12),
    budget: 48000,
    githubLink: 'https://github.com/focuspro/apex-cloud-console',
    liveLink: 'https://staging.apexcloud.io',
    tags: ['React', 'TypeScript', 'Cloud API', 'Telemetry'],
    milestones: [
      { id: 'ms-1', title: 'Discovery & Architecture Blueprint', dueDate: getRelativeDateStr(10), status: 'Completed', approvedByClient: true },
      { id: 'ms-2', title: 'Multi-Region Telemetry Pipeline & UI Kit', dueDate: getRelativeDateStr(3), status: 'Completed', approvedByClient: true },
      { id: 'ms-3', title: 'Staging UAT & Role-Based Security Audit', dueDate: getRelativeDateStr(-2), status: 'Awaiting Sign-Off', approvedByClient: false },
      { id: 'ms-4', title: 'Production Cutover & Team Handover', dueDate: getRelativeDateStr(-12), status: 'Upcoming', approvedByClient: false },
    ],
  },
  {
    id: 'proj-2',
    title: 'Omnichannel Inventory & POS Analytics Portal',
    description: 'Real-time SKU stock synchronization, warehouse reorder automation, and executive margin reporting.',
    status: 'In Progress',
    clientId: 'cli-2',
    clientName: 'Vanguard Retail Co.',
    progress: 45,
    dueDate: getRelativeDateStr(-18),
    budget: 32500,
    liveLink: 'https://preview.vanguardretail.in',
    tags: ['E-Commerce', 'Inventory Sync', 'Analytics'],
    milestones: [
      { id: 'ms-5', title: 'ERP Schema Mapping & Data Connectors', dueDate: getRelativeDateStr(5), status: 'Completed', approvedByClient: true },
      { id: 'ms-6', title: 'Warehouse Low-Stock Alert Engine', dueDate: getRelativeDateStr(-4), status: 'Awaiting Sign-Off', approvedByClient: false },
      { id: 'ms-7', title: 'Store Manager Mobile PWA Deployment', dueDate: getRelativeDateStr(-18), status: 'Upcoming', approvedByClient: false },
    ],
  },
  {
    id: 'proj-3',
    title: 'Fleet Dispatch & Route Optimization Engine',
    description: 'Automated carrier scheduling, live shipment milestone tracking, and SLA compliance alerts.',
    status: 'In Progress',
    clientId: 'cli-3',
    clientName: 'Northstar Logistics',
    progress: 60,
    dueDate: getRelativeDateStr(-9),
    budget: 75000,
    tags: ['Logistics', 'Route AI', 'Operations'],
    milestones: [
      { id: 'ms-8', title: 'Phase 1 Dispatch Dashboard Core', dueDate: getRelativeDateStr(2), status: 'Completed', approvedByClient: true },
      { id: 'ms-9', title: 'Live Carrier Telemetry & Webhook Integration', dueDate: getRelativeDateStr(-3), status: 'Awaiting Sign-Off', approvedByClient: false },
      { id: 'ms-10', title: 'Automated Billing & Pod Verification', dueDate: getRelativeDateStr(-9), status: 'Upcoming', approvedByClient: false },
    ],
  },
  {
    id: 'proj-4',
    title: 'Interactive Adaptive Assessment Module',
    description: 'Spaced-repetition lab quiz generator and clinical competency tracker for medical students.',
    status: 'Planning',
    clientId: 'cli-4',
    clientName: 'BioMed EdTech Lab',
    progress: 25,
    dueDate: getRelativeDateStr(-21),
    budget: 18000,
    tags: ['EdTech', 'Assessment', 'Analytics'],
    milestones: [
      { id: 'ms-11', title: 'Curriculum Rubric & Question Bank Import', dueDate: getRelativeDateStr(-2), status: 'Awaiting Sign-Off', approvedByClient: false },
      { id: 'ms-12', title: 'Student Mastery Analytics Dashboard', dueDate: getRelativeDateStr(-21), status: 'Upcoming', approvedByClient: false },
    ],
  },
];

export const INITIAL_CLIENT_MESSAGES: ClientPortalMessage[] = [
  {
    id: 'cmsg-1',
    clientId: 'cli-1',
    clientName: 'Apex Cloud Systems',
    senderName: 'Ananya Verma (Account Manager)',
    senderRole: 'team',
    channel: 'Project & Deliverables',
    message: 'Hi Elena! We have deployed Milestone 3 (Staging UAT & RBAC Audit) to your staging environment. You can review and sign off directly in your Project Progress tab.',
    timestamp: `${getRelativeDateStr(1)} 14:20`,
  },
  {
    id: 'cmsg-2',
    clientId: 'cli-1',
    clientName: 'Apex Cloud Systems',
    senderName: 'Elena Rostova',
    senderRole: 'client',
    channel: 'Project & Deliverables',
    message: 'Thanks Ananya! The telemetry charts look super crisp. Our security lead is reviewing the RBAC roles this afternoon and I will approve Milestone 3 shortly.',
    timestamp: `${getRelativeDateStr(1)} 16:05`,
  },
  {
    id: 'cmsg-3',
    clientId: 'cli-2',
    clientName: 'Vanguard Retail Co.',
    senderName: 'Hitarth Bhatt (Systems Lead)',
    senderRole: 'team',
    channel: 'Billing & Support',
    message: 'Hello Rohan, we have uploaded the Warehouse Low-Stock Alert Engine preview along with Invoice INV-2026-103. Let us know if you need any adjustments!',
    timestamp: `${getRelativeDateStr(2)} 11:15`,
  },
  {
    id: 'cmsg-4',
    clientId: 'cli-3',
    clientName: 'Northstar Logistics',
    senderName: 'Marcus Vance',
    senderRole: 'client',
    channel: 'General',
    message: 'Team, can we prioritize the carrier webhook retry logic before Friday’s live dispatch test?',
    timestamp: `${getRelativeDateStr(0)} 09:40`,
  },
];

export const INITIAL_WORK_ORDERS: IndustrialWorkOrder[] = [
  {
    id: 'wo-1',
    orderCode: 'WO-2026-401',
    productName: 'Industrial Servo Actuator Assembly',
    sku: 'IND-SRV-900',
    productionLine: 'Line A — Precision Robotics',
    batchQuantity: 250,
    completedUnits: 195,
    scrapUnits: 3,
    status: 'In Production',
    priority: 'High',
    shift: 'Shift A (06:00-14:00)',
    supervisor: 'Hitarth Bhatt',
    dueDate: getRelativeDateStr(-2),
    notes: 'Maintain ±0.02mm torque housing tolerance.'
  },
  {
    id: 'wo-2',
    orderCode: 'WO-2026-402',
    productName: 'IoT Edge Telemetry Gateway Enclosure',
    sku: 'IND-GW-410',
    productionLine: 'Line B — SMT & Assembly',
    batchQuantity: 400,
    completedUnits: 400,
    scrapUnits: 4,
    status: 'Quality Check',
    priority: 'High',
    shift: 'Shift B (14:00-22:00)',
    supervisor: 'Liam O’Connor',
    dueDate: getRelativeDateStr(-1),
    notes: 'Awaiting IP67 thermal pressure seal sign-off.'
  },
  {
    id: 'wo-3',
    orderCode: 'WO-2026-403',
    productName: 'Heavy-Duty CNC Spindle Carrier Block',
    sku: 'IND-CNC-220',
    productionLine: 'Line C — 5-Axis Machining',
    batchQuantity: 120,
    completedUnits: 45,
    scrapUnits: 1,
    status: 'In Production',
    priority: 'Medium',
    shift: 'Shift A (06:00-14:00)',
    supervisor: 'Ananya Verma',
    dueDate: getRelativeDateStr(-5),
    notes: 'Ultrasonic deburring required before anodizing.'
  },
  {
    id: 'wo-4',
    orderCode: 'WO-2026-404',
    productName: 'Modular Power Distribution Busbar',
    sku: 'IND-PWR-780',
    productionLine: 'Line A — Precision Robotics',
    batchQuantity: 300,
    completedUnits: 300,
    scrapUnits: 2,
    status: 'Completed',
    priority: 'Low',
    shift: 'Shift C (22:00-06:00)',
    supervisor: 'Hitarth Bhatt',
    dueDate: getRelativeDateStr(2),
    notes: 'Packed and transferred to dispatch bay.'
  }
];

export const INITIAL_MACHINES: PlantMachineAsset[] = [
  {
    id: 'mch-1',
    machineCode: 'CNC-5X-01',
    name: 'Haas 5-Axis CNC Machining Center',
    zone: 'Bay 1 — Precision Milling',
    status: 'Running',
    oeePercent: 93,
    temperatureC: 58,
    vibrationMmS: 1.4,
    cycleTimeSec: 42,
    uptimeHours: 1420,
    lastMaintenance: getRelativeDateStr(18),
    nextMaintenance: getRelativeDateStr(-12),
    operator: 'R. Sharma'
  },
  {
    id: 'mch-2',
    machineCode: 'SMT-PK-02',
    name: 'High-Speed SMT Pick & Place Line',
    zone: 'Bay 2 — Cleanroom Electronics',
    status: 'Running',
    oeePercent: 96,
    temperatureC: 44,
    vibrationMmS: 0.8,
    cycleTimeSec: 14,
    uptimeHours: 2190,
    lastMaintenance: getRelativeDateStr(10),
    nextMaintenance: getRelativeDateStr(-20),
    operator: 'L. O’Connor'
  },
  {
    id: 'mch-3',
    machineCode: 'ROB-WLD-03',
    name: '6-DOF Robotic Laser Welding Cell',
    zone: 'Bay 3 — Heavy Fabrication',
    status: 'Maintenance',
    oeePercent: 78,
    temperatureC: 69,
    vibrationMmS: 2.9,
    cycleTimeSec: 55,
    uptimeHours: 890,
    lastMaintenance: getRelativeDateStr(0),
    nextMaintenance: getRelativeDateStr(-30),
    operator: 'A. Verma'
  },
  {
    id: 'mch-4',
    machineCode: 'HYD-PRS-04',
    name: '400-Ton Servo Hydraulic Stamping Press',
    zone: 'Bay 4 — Stamping & Forming',
    status: 'Running',
    oeePercent: 89,
    temperatureC: 62,
    vibrationMmS: 2.1,
    cycleTimeSec: 28,
    uptimeHours: 1640,
    lastMaintenance: getRelativeDateStr(25),
    nextMaintenance: getRelativeDateStr(-4),
    operator: 'K. Patel'
  }
];

export const INITIAL_QA_LOGS: QualityInspectionLog[] = [
  {
    id: 'qa-1',
    batchCode: 'WO-2026-404-B1',
    productName: 'Modular Power Distribution Busbar',
    inspector: 'Sophia Chen',
    sampleSize: 50,
    defectsFound: 0,
    result: 'Pass',
    notes: 'Dielectric withstand test passed at 2.5 kV.',
    timestamp: getRelativeDateStr(1)
  },
  {
    id: 'qa-2',
    batchCode: 'WO-2026-402-B1',
    productName: 'IoT Edge Telemetry Gateway Enclosure',
    inspector: 'Sophia Chen',
    sampleSize: 40,
    defectsFound: 2,
    result: 'Hold',
    notes: 'Minor gasket compression variance on 2 units; re-torquing fasteners.',
    timestamp: getRelativeDateStr(0)
  },
  {
    id: 'qa-3',
    batchCode: 'WO-2026-401-B1',
    productName: 'Industrial Servo Actuator Assembly',
    inspector: 'Hitarth Bhatt',
    sampleSize: 30,
    defectsFound: 0,
    result: 'Pass',
    notes: 'Backlash and thermal load profile within ISO-9001 spec.',
    timestamp: getRelativeDateStr(0)
  }
];

export const INITIAL_ERP_COMPANIES: ERPCompanyEntity[] = [
  {
    id: 'comp-1',
    code: 'APEX-IND',
    name: 'Apex Industrial Manufacturing Ltd.',
    industry: 'Robotics & Precision Manufacturing',
    currency: 'INR',
    taxId: 'GSTIN-24AABCA9011K1Z5',
    headquarters: 'Ahmedabad & Pune Plant',
    status: 'Active'
  },
  {
    id: 'comp-2',
    code: 'FPRO-SAAS',
    name: 'Focus Pro Enterprise Cloud Inc.',
    industry: 'Enterprise Software & AI Systems',
    currency: 'INR',
    taxId: 'GSTIN-27AAACF4412M1Z2',
    headquarters: 'Bengaluru Tech Park',
    status: 'Active'
  },
  {
    id: 'comp-3',
    code: 'NSTR-LOG',
    name: 'Northstar Global Supply & Logistics',
    industry: 'Warehousing & Cold-Chain Distribution',
    currency: 'INR',
    taxId: 'GSTIN-07AABCN8821P1Z9',
    headquarters: 'Delhi NCR Freight Hub',
    status: 'Active'
  }
];

export const INITIAL_HR_ATTENDANCE: HRLeaveAttendanceRecord[] = [
  {
    id: 'hr-1',
    employeeId: 'tm-1',
    employeeName: 'Hitarth Bhatt',
    department: 'Executive',
    companyId: 'comp-1',
    date: getRelativeDateStr(0),
    checkInTime: '08:15',
    attendanceStatus: 'Present',
    leaveType: 'None',
    leaveDays: 0,
    leaveApproval: 'N/A',
    payrollStatus: 'Processed',
    netPay: 145000
  },
  {
    id: 'hr-2',
    employeeId: 'tm-2',
    employeeName: 'Ananya Verma',
    department: 'Operations',
    companyId: 'comp-1',
    date: getRelativeDateStr(0),
    checkInTime: '08:50',
    attendanceStatus: 'Present',
    leaveType: 'None',
    leaveDays: 0,
    leaveApproval: 'N/A',
    payrollStatus: 'Processed',
    netPay: 88000
  },
  {
    id: 'hr-3',
    employeeId: 'tm-3',
    employeeName: 'Liam O’Connor',
    department: 'Engineering',
    companyId: 'comp-2',
    date: getRelativeDateStr(0),
    checkInTime: '09:10',
    attendanceStatus: 'Remote',
    leaveType: 'Annual Leave',
    leaveDays: 2,
    leaveApproval: 'Pending',
    payrollStatus: 'Scheduled',
    netPay: 112000
  },
  {
    id: 'hr-4',
    employeeId: 'tm-4',
    employeeName: 'Sophia Chen',
    department: 'Quality & R&D',
    companyId: 'comp-1',
    date: getRelativeDateStr(0),
    checkInTime: '--:--',
    attendanceStatus: 'On Leave',
    leaveType: 'Academic Leave',
    leaveDays: 3,
    leaveApproval: 'Approved',
    payrollStatus: 'Processed',
    netPay: 76000
  }
];

export const INITIAL_SALES_ORDERS: SalesOrderQuote[] = [
  {
    id: 'so-1',
    orderNumber: 'SO-2026-8801',
    companyId: 'comp-1',
    clientName: 'Apex Cloud Systems',
    type: 'Sales Order',
    status: 'Confirmed Order',
    itemsSummary: '120x Industrial Servo Actuator Assembly + 24x Edge Telemetry Gateways',
    totalAmount: 640000,
    taxAmount: 115200,
    salesRep: 'Ananya Verma',
    createdAt: getRelativeDateStr(3),
    validUntil: getRelativeDateStr(-15)
  },
  {
    id: 'so-2',
    orderNumber: 'QT-2026-8802',
    companyId: 'comp-2',
    clientName: 'Vanguard Retail Co.',
    type: 'Quotation',
    status: 'Sent Quote',
    itemsSummary: 'Omnichannel ERP Warehouse License (250 Terminals) + Annual SLA',
    totalAmount: 385000,
    taxAmount: 69300,
    salesRep: 'Hitarth Bhatt',
    createdAt: getRelativeDateStr(1),
    validUntil: getRelativeDateStr(-10)
  },
  {
    id: 'so-3',
    orderNumber: 'SO-2026-8803',
    companyId: 'comp-3',
    clientName: 'Northstar Logistics',
    type: 'Sales Order',
    status: 'Fulfilled',
    itemsSummary: '40x Cold-Chain RFID Telemetry Nodes + Fleet Router Array',
    totalAmount: 520000,
    taxAmount: 93600,
    salesRep: 'Ananya Verma',
    createdAt: getRelativeDateStr(7),
    validUntil: getRelativeDateStr(-5)
  }
];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrderVendor[] = [
  {
    id: 'po-1',
    poNumber: 'PO-2026-3101',
    companyId: 'comp-1',
    vendorName: 'Bharat Precision Alloys & Titanium Ltd.',
    vendorCategory: 'Raw Materials',
    itemsSummary: '500 kg Aerospace-Grade 6061-T6 Billet Stock & Harmonic Bearings',
    totalCost: 285000,
    status: 'Ordered',
    paymentDueDate: getRelativeDateStr(-7),
    warehouse: 'Bay 1 — Tool Crib'
  },
  {
    id: 'po-2',
    poNumber: 'PO-2026-3102',
    companyId: 'comp-1',
    vendorName: 'Taiwan Semiconductor & SMT Components Co.',
    vendorCategory: 'Semiconductors & PCB',
    itemsSummary: '1,200x STM32H7 Industrial Microcontrollers + 4-Layer Immersion Gold PCBs',
    totalCost: 410000,
    status: 'Received',
    paymentDueDate: getRelativeDateStr(-3),
    warehouse: 'SMT Component Vault'
  },
  {
    id: 'po-3',
    poNumber: 'PO-2026-3103',
    companyId: 'comp-2',
    vendorName: 'Global Cloud Infrastructure & GPU Cluster Corp',
    vendorCategory: 'Cloud & SaaS',
    itemsSummary: 'Dedicated Multi-Region Kubernetes & High-Throughput DB Cluster',
    totalCost: 145000,
    status: 'Paid',
    paymentDueDate: getRelativeDateStr(5),
    warehouse: 'Cloud Admin Portal'
  }
];

export const INITIAL_MARKETING_CAMPAIGNS: MarketingCampaign[] = [
  {
    id: 'mkt-1',
    campaignCode: 'CMP-2026-Q3-01',
    companyId: 'comp-1',
    name: 'Industrial 4.0 Smart Plant OEE & Robotics Roadshow',
    channel: 'Trade Show',
    status: 'Active',
    budget: 250000,
    spend: 182000,
    emailsSent: 18500,
    openRatePercent: 44.8,
    leadsGenerated: 142,
    roiPercent: 318
  },
  {
    id: 'mkt-2',
    campaignCode: 'CMP-2026-Q3-02',
    companyId: 'comp-2',
    name: 'Enterprise ERP & Automated Supply Chain Executive Drip',
    channel: 'Email Marketing',
    status: 'Active',
    budget: 95000,
    spend: 64000,
    emailsSent: 42000,
    openRatePercent: 51.2,
    leadsGenerated: 215,
    roiPercent: 460
  },
  {
    id: 'mkt-3',
    campaignCode: 'CMP-2026-Q3-03',
    companyId: 'comp-3',
    name: 'B2B Supply Chain & Warehouse Automation Webinar Series',
    channel: 'LinkedIn B2B',
    status: 'Scheduled',
    budget: 120000,
    spend: 35000,
    emailsSent: 11200,
    openRatePercent: 39.5,
    leadsGenerated: 78,
    roiPercent: 245
  }
];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'tkt-1',
    ticketNumber: 'TKT-9041',
    companyId: 'comp-1',
    customerName: 'Apex Cloud Systems',
    subject: 'Modbus TCP Telemetry Webhook Rate Limit Adjustment',
    category: 'Technical Issue',
    priority: 'High',
    status: 'In Progress',
    assignedAgent: 'Liam O’Connor',
    slaHoursRemaining: 3.5,
    createdAt: getRelativeDateStr(0),
    resolutionNotes: 'Upgrading customer tenant rate limit to 5,000 req/15m on edge gateway.'
  },
  {
    id: 'tkt-2',
    ticketNumber: 'TKT-9042',
    companyId: 'comp-2',
    customerName: 'Vanguard Retail Co.',
    subject: 'Request for Multi-Warehouse GST Tax Split on Invoice INV-2026-103',
    category: 'Billing & Invoice',
    priority: 'Medium',
    status: 'Open',
    assignedAgent: 'Ananya Verma',
    slaHoursRemaining: 8.0,
    createdAt: getRelativeDateStr(1)
  },
  {
    id: 'tkt-3',
    ticketNumber: 'TKT-9043',
    companyId: 'comp-3',
    customerName: 'Northstar Logistics',
    subject: 'Replacement Sensor Calibration Certificate for Cold-Chain Node #14',
    category: 'Hardware Warranty',
    priority: 'Critical',
    status: 'Resolved',
    assignedAgent: 'Sophia Chen',
    slaHoursRemaining: 12.0,
    createdAt: getRelativeDateStr(2),
    resolutionNotes: 'Dispatched replacement ISO-calibrated probe and uploaded signed QA certificate.'
  }
];

export const INITIAL_ERP_DOCUMENTS: EnterpriseDocument[] = [
  {
    id: 'doc-1',
    docCode: 'DOC-ISO-9001-A',
    companyId: 'comp-1',
    title: 'ISO-9001:2026 Precision Robotics & CNC Tolerance Manual',
    category: 'ISO & Engineering Spec',
    version: 'v4.2',
    accessLevel: 'Public Internal',
    owner: 'Hitarth Bhatt',
    updatedAt: getRelativeDateStr(1),
    fileSize: '4.8 MB',
    history: [
      { version: 'v4.2', updatedBy: 'Hitarth Bhatt', date: getRelativeDateStr(1), changeNote: 'Added 5-Axis spindle thermal drift thresholds.' },
      { version: 'v4.1', updatedBy: 'Sophia Chen', date: getRelativeDateStr(12), changeNote: 'Updated dielectric test voltage to 2.5 kV.' }
    ]
  },
  {
    id: 'doc-2',
    docCode: 'DOC-SLA-2026-09',
    companyId: 'comp-2',
    title: 'Master Enterprise SaaS SLA & Multi-Tenant Security Addendum',
    category: 'Contract & SLA',
    version: 'v2.0',
    accessLevel: 'Confidential RBAC',
    owner: 'Ananya Verma',
    updatedAt: getRelativeDateStr(3),
    fileSize: '2.1 MB',
    history: [
      { version: 'v2.0', updatedBy: 'Ananya Verma', date: getRelativeDateStr(3), changeNote: 'Aligned 99.95% uptime SLA with 4-hour critical ticket response.' }
    ]
  },
  {
    id: 'doc-3',
    docCode: 'DOC-FIN-Q3-AUD',
    companyId: 'comp-1',
    title: 'Consolidated Multi-Entity Q3 Tax, Payroll & Statutory Audit Report',
    category: 'Financial Audit',
    version: 'v1.4',
    accessLevel: 'Executive Only',
    owner: 'Hitarth Bhatt',
    updatedAt: getRelativeDateStr(0),
    fileSize: '6.3 MB',
    history: [
      { version: 'v1.4', updatedBy: 'Hitarth Bhatt', date: getRelativeDateStr(0), changeNote: 'Reconciled GST input tax credits across 3 company entities.' }
    ]
  }
];

export const INITIAL_ERP_ROLES: ERPRolePermission[] = [
  {
    roleId: 'role-super-admin',
    roleName: 'Enterprise Super Admin',
    description: 'Unrestricted multi-company control, RBAC administration, financial sign-off, and database backup.',
    modulesAccess: ['HR', 'Finance', 'CRM', 'Projects', 'Inventory', 'Sales', 'Purchase', 'Marketing', 'Support', 'Analytics', 'Documents', 'Admin'],
    canWrite: true,
    canApproveFinancials: true,
    canExportData: true,
    canManageUsers: true
  },
  {
    roleId: 'role-plant-ops',
    roleName: 'Plant & Operations Director',
    description: 'Full access to MES production, inventory warehouses, purchase orders, QA, and project milestones.',
    modulesAccess: ['Inventory', 'Purchase', 'Projects', 'Support', 'Documents', 'Analytics'],
    canWrite: true,
    canApproveFinancials: true,
    canExportData: true,
    canManageUsers: false
  },
  {
    roleId: 'role-hr-finance',
    roleName: 'HR & Finance Controller',
    description: 'Manages employee attendance, leave approvals, payroll disbursement, invoices, taxes, and budgets.',
    modulesAccess: ['HR', 'Finance', 'Sales', 'Purchase', 'Analytics', 'Documents'],
    canWrite: true,
    canApproveFinancials: true,
    canExportData: true,
    canManageUsers: false
  },
  {
    roleId: 'role-sales-crm',
    roleName: 'Commercial Sales & Support Lead',
    description: 'Manages CRM pipeline, quotations, sales orders, marketing campaigns, and customer support SLA tickets.',
    modulesAccess: ['CRM', 'Sales', 'Marketing', 'Support', 'Documents'],
    canWrite: true,
    canApproveFinancials: false,
    canExportData: true,
    canManageUsers: false
  },
  {
    roleId: 'role-auditor',
    roleName: 'Compliance & Read-Only Auditor',
    description: 'Read-only inspection of financial ledgers, ISO quality logs, document history, and security audit trails.',
    modulesAccess: ['Finance', 'Inventory', 'Analytics', 'Documents', 'Admin'],
    canWrite: false,
    canApproveFinancials: false,
    canExportData: true,
    canManageUsers: false
  }
];

export const INITIAL_ERP_WORKFLOWS: ERPWorkflowRule[] = [
  {
    id: 'wf-1',
    name: 'Auto-Generate Purchase Order on Low Warehouse Stock',
    trigger: 'Inventory SKU Quantity <= Min Stock Threshold',
    condition: 'Warehouse status is Active & no open PO exists for SKU',
    action: 'Create Draft Purchase Order & notify Procurement Lead',
    enabled: true,
    lastTriggeredAt: getRelativeDateStr(0),
    executionCount: 19
  },
  {
    id: 'wf-2',
    name: 'Quote-to-Cash Invoice & Ledger Synchronization',
    trigger: 'Sales Order Status -> Invoiced / Paid',
    condition: 'Tax rate & client GSTIN verified',
    action: 'Issue Business Invoice, post Income to Finance Ledger & log Audit Entry',
    enabled: true,
    lastTriggeredAt: getRelativeDateStr(1),
    executionCount: 42
  },
  {
    id: 'wf-3',
    name: 'Critical Support Ticket SLA Escalation',
    trigger: 'Support Ticket SLA Remaining < 4.0 Hours',
    condition: 'Ticket Priority is Critical or High & Status != Resolved',
    action: 'Assign High-Priority Task to Engineering On-Call & broadcast WebSocket alert',
    enabled: true,
    lastTriggeredAt: getRelativeDateStr(0),
    executionCount: 11
  },
  {
    id: 'wf-4',
    name: 'HR Leave Approval -> Team Capacity & Payroll Sync',
    trigger: 'HR Leave Request -> Approved',
    condition: 'Employee status is Active',
    action: 'Update Team Member status to On Leave & recalculate shift capacity',
    enabled: true,
    lastTriggeredAt: getRelativeDateStr(2),
    executionCount: 27
  }
];

export const INITIAL_ERP_AUDIT_LOGS: ERPAuditLogEntry[] = [
  {
    id: 'aud-1',
    timestamp: `${getRelativeDateStr(0)} 09:42:11`,
    actor: 'Hitarth Bhatt',
    role: 'Enterprise Super Admin',
    companyId: 'comp-1',
    module: 'Administration',
    action: 'Verified centralized write-behind database engine & multi-company RBAC matrix',
    severity: 'Security'
  },
  {
    id: 'aud-2',
    timestamp: `${getRelativeDateStr(0)} 09:15:04`,
    actor: 'Ananya Verma',
    role: 'Commercial Sales & Support Lead',
    companyId: 'comp-1',
    module: 'Sales Management',
    action: 'Converted Quotation QT-2026-8801 into Confirmed Sales Order SO-2026-8801 (₹6,40,000)',
    severity: 'Info'
  },
  {
    id: 'aud-3',
    timestamp: `${getRelativeDateStr(0)} 08:50:29`,
    actor: 'Workflow Engine',
    role: 'System Automation',
    companyId: 'comp-1',
    module: 'Purchase Management',
    action: 'Triggered rule [wf-1]: Created PO-2026-3101 for low-stock SKU LAB-ARD-08',
    severity: 'Warning'
  },
  {
    id: 'aud-4',
    timestamp: `${getRelativeDateStr(1)} 17:30:00`,
    actor: 'Sophia Chen',
    role: 'Plant & Operations Director',
    companyId: 'comp-1',
    module: 'Document Management',
    action: 'Published revision v4.2 of DOC-ISO-9001-A (Precision Robotics Tolerance Manual)',
    severity: 'Info'
  }
];




