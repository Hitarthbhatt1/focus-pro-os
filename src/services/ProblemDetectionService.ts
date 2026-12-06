import { Transaction, StudySession, Habit, Task, ProblemSolution } from '../types';

export class ProblemDetectionService {
  static detectProblems(
    transactions: Transaction[],
    studySessions: StudySession[],
    habits: Habit[],
    tasks: Task[]
  ): ProblemSolution[] {
    const problems: ProblemSolution[] = [];

    // 1. Financial: Overspending on Food
    const foodExpenses = transactions
      .filter(t => t.category === 'Food' && t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    
    if (foodExpenses > 5000) { // Arbitrary limit for demo
      problems.push({
        id: 'finance-food-high',
        title: 'Food Budget Leak',
        problem: 'Your food spending has exceeded ₹5,000 this month.',
        solution: 'Try meal prepping on Sundays. It can save you up to 60% on food costs and reduce decision fatigue.',
        category: 'Financial',
        icon: 'Wallet',
        isDetected: true,
        fixAction: 'Lock Food Budget'
      });
    }

    // 2. Focus: Late Night Study
    const lateSessions = studySessions.filter(s => {
      try {
        const hour = new Date(s.date).getHours();
        return hour < 5 || hour > 23;
      } catch {
        return false;
      }
    });

    if (lateSessions.length > 3) {
      problems.push({
        id: 'focus-sleep-late',
        title: 'Circadian Rhythm Disruption',
        problem: 'You have had 3+ late-night study sessions this week.',
        solution: 'Late-night studying reduces memory retention by 40%. Move your "Deep Work" to 8:00 AM for maximum cognitive efficiency.',
        category: 'Focus',
        icon: 'Moon',
        isDetected: true,
        fixAction: 'Force Early Sprints'
      });
    }

    // 3. Health: Dehydration/Habit Neglect
    const waterHabit = habits.find(h => h.title.toLowerCase().includes('water'));
    if (waterHabit && waterHabit.current < waterHabit.goal * 0.5) {
      problems.push({
        id: 'health-water-low',
        title: 'Dehydration Alert',
        problem: 'You are consistently missing your hydration goals.',
        solution: 'Dehydration leads to a 12% drop in focus. Keep a 1L bottle on your desk and set a "sip" reminder every 30 minutes.',
        category: 'Health',
        icon: 'Droplets',
        isDetected: true,
        fixAction: 'Set Sip Reminders'
      });
    }

    // 4. Academic: Task Pileup
    const urgentTasks = tasks.filter(t => t.status === 'Urgent' || t.priority === 'High');
    if (urgentTasks.length > 5) {
      problems.push({
        id: 'academic-pileup',
        title: 'Priority Overload',
        problem: 'You have over 5 high-priority tasks pending.',
        solution: 'Use the Eisenhower Matrix: Delegate or delete non-essential tasks. Focus ONLY on the top 2 items today using 50/10 focus sprints.',
        category: 'Academic',
        icon: 'AlertTriangle',
        isDetected: true,
        fixAction: 'Prune Todo List'
      });
    }

    // 5. Wellness: Burnout Risk (High Study Time, Low Mood/Breaks)
    const totalWeeklyFocus = studySessions.reduce((acc, s) => acc + s.duration, 0);
    if (totalWeeklyFocus > 2400) { // > 40 hours a week
      problems.push({
        id: 'wellness-burnout',
        title: 'Burnout Warning',
        problem: 'You have logged over 40 hours of study this week. Cognitive efficiency is dropping.',
        solution: 'Activate "Force Rest" protocol. Take a 4-hour complete digital detox. Your brain needs neural consolidation time.',
        category: 'Health',
        icon: 'ZapOff',
        isDetected: true,
        fixAction: 'Enter Forced Rest'
      });
    }

    // 6. Social: Isolation Check
    const socialTime = habits.find(h => h.title.toLowerCase().includes('social') || h.title.toLowerCase().includes('friends'));
    if (socialTime && socialTime.current === 0) {
      problems.push({
        id: 'social-isolation',
        title: 'Social Battery Low',
        problem: 'Zero social interactions logged this week.',
        solution: 'Human connection reduces cortisol levels by 25%. Join a group study session or call a friend for 15 minutes today.',
        category: 'Health',
        icon: 'Users',
        isDetected: true,
        fixAction: 'Find Study Buddy'
      });
    }

    // 7. Finance: Subscription Bloat
    const subCount = transactions.filter(t => t.title.toLowerCase().includes('sub') || t.title.toLowerCase().includes('premium')).length;
    if (subCount > 4) {
      problems.push({
        id: 'finance-subs',
        title: 'Subscription Fatigue',
        problem: 'Detected 5+ recurring payments.',
        solution: 'Student budgets are bled dry by "micro-subs". Audit your recurring payments. Cancel at least one unused service today.',
        category: 'Financial',
        icon: 'CreditCard',
        isDetected: true,
        fixAction: 'Launch Audit'
      });
    }

    // 8. Academic: Subject Decay
    const subjectsToTrack = [...new Set(studySessions.map(s => s.subjectId))];
    const fiveDaysAgo = new Date();
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

    subjectsToTrack.forEach(sub => {
      const lastSession = studySessions
        .filter(s => s.subjectId === sub)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      
      if (lastSession && new Date(lastSession.date) < fiveDaysAgo) {
        problems.push({
          id: `academic-decay-${sub}`,
          title: `Knowledge Retention Warning: ${sub}`,
          problem: `You haven't reviewed ${sub} in 5 days. Forgetting curve is accelerating.`,
          solution: `Neural pathways for "${sub}" are weakening. Perform a 15-minute high-intensity active recall session now.`,
          category: 'Academic',
          icon: 'Brain',
          isDetected: true,
          fixAction: `Review ${sub}`
        });
      }
    });

    return problems;
  }
}
