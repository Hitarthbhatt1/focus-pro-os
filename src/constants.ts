import { Task, Habit, FocusItem, Subject, Assignment, Exam, TimetableEntry, FlashcardDeck, Note, ScheduleItem, HabitLog, Transaction, InternalMail, StudySession, PlacementApplication } from './types';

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
  { id: 't1', title: 'Complete DFS Assignment 1', status: 'In progress', date: '2026-07-15', dueDate: '2026-07-20', priority: 'High' },
  { id: 't2', title: 'Start C++ Assignment One', status: 'Not started', date: '2026-07-15', dueDate: '2026-07-22', priority: 'High' },
  { id: 't3', title: 'Revise MMRJG Notes', status: 'Not started', date: '2026-07-16', priority: 'Medium' },
  { id: 't4', title: 'Finish DFS Assignment Not Even Completed', status: 'Not started', date: '2026-07-15', dueDate: '2026-07-18', priority: 'High' },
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
