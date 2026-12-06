import { Task, Assignment, CalendarEvent } from '../types';

export class NotificationService {
  private static readonly NOTIFIED_KEYS_STORAGE = 'milestone_notifications_sent';

  private static getNotifiedKeys(): string[] {
    try {
      const stored = localStorage.getItem(this.NOTIFIED_KEYS_STORAGE);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private static markAsNotified(key: string) {
    const keys = this.getNotifiedKeys();
    if (!keys.includes(key)) {
      keys.push(key);
      localStorage.setItem(this.NOTIFIED_KEYS_STORAGE, JSON.stringify(keys));
    }
  }

  public static async requestPermission() {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }

  private static sendNotification(title: string, body: string) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/favicon.ico' }); // fallback icon if any
    }
  }

  public static checkAndTriggerNotifications(
    assignments: Assignment[],
    calendarEvents: CalendarEvent[]
  ) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const now = new Date();
    const notifiedKeys = this.getNotifiedKeys();

    // Grouping constants
    const msInDay = 1000 * 3600 * 24;

    // 1. Assignments due tomorrow or today
    assignments.forEach(assignment => {
      if (assignment.status === 'Done' || !assignment.dueDate) return;
      const dueDate = new Date(assignment.dueDate);
      const diffMs = dueDate.getTime() - now.getTime();
      const diffDays = diffMs / msInDay;

      let milestoneKey = null;
      let title = '';
      let body = '';

      if (diffDays >= 0 && diffDays <= 1) { // Due within 24 hours
        milestoneKey = `assignment_${assignment.id}_1day`;
        title = `Assignment Due Soon: ${assignment.title}`;
        body = `Your assignment is due in less than 24 hours!`;
      } else if (diffDays > 1 && diffDays <= 3) {
        milestoneKey = `assignment_${assignment.id}_3days`;
        title = `Upcoming Assignment: ${assignment.title}`;
        body = `Your assignment is due in about ${Math.ceil(diffDays)} days.`;
      }

      if (milestoneKey && !notifiedKeys.includes(milestoneKey)) {
        this.sendNotification(title, body);
        this.markAsNotified(milestoneKey);
      }
    });

    // 2. Exams starting in 7 days or 2 days
    calendarEvents.filter(e => e.type === 'exam').forEach(exam => {
      const examDate = new Date(exam.date);
      const diffMs = examDate.getTime() - now.getTime();
      const diffDays = diffMs / msInDay;

      let milestoneKey = null;
      let title = '';
      let body = '';

      if (diffDays >= 0 && diffDays <= 2) {
        milestoneKey = `exam_${exam.id}_2days`;
        title = `Critical Exam Alert: ${exam.title}`;
        body = `Your exam is in less than 48 hours. Focus time!`;
      } else if (diffDays > 2 && diffDays <= 7) {
        milestoneKey = `exam_${exam.id}_7days`;
        title = `Exam Approaching: ${exam.title}`;
        body = `Your exam is in about ${Math.ceil(diffDays)} days. Time to review your syllabus.`;
      }

      if (milestoneKey && !notifiedKeys.includes(milestoneKey)) {
        this.sendNotification(title, body);
        this.markAsNotified(milestoneKey);
      }
    });
  }
}
