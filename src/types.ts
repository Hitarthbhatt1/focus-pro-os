export type TaskStatus = 'Not started' | 'In progress' | 'Urgent' | 'Completed';

export type TaskPriority = 'Low' | 'Medium' | 'High';

export type DefaultTaskCategory = 'Personal' | 'Academic' | 'Finance' | 'Other';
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

export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'Planning' | 'In Progress' | 'Completed';
  githubLink?: string;
  liveLink?: string;
  tags: string[];
  progress: number;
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
  category: 'Break' | 'School' | 'Study Time' | 'Other';
  location: 'Home' | 'Campus' | 'Park' | 'Library' | 'Gym' | 'Other';
  energyLevel: 'Low' | 'Medium' | 'High';
  notes?: string;
}
