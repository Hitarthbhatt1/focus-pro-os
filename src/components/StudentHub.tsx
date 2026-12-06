import React from 'react';
import { motion } from 'motion/react';
import { 
  Lightbulb, CheckCircle2, AlertCircle, TrendingDown, 
  Target, Zap, Coffee, Heart, Briefcase, Calculator, Wallet,
  BookOpen, Code, FileEdit, MessageSquare
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { cn } from '../lib/utils';

const problems = [
  {
    icon: Calculator,
    title: "Struggling with Advanced Math (M2)",
    problem: "Engineering Mathematics 2 is often seen as a wall. Integration and Series can be overwhelming.",
    solution: "Break down problems into 'Pattern Recognition'. Use the Flashcards tool for Bernoulli equations and Taylor series. Set a 25-min Pomodoro exclusively for practice problems (no theory).",
    color: "text-blue-500",
    bg: "bg-blue-500/10"
  },
  {
    icon: Wallet,
    title: "Running out of Pocket Money",
    problem: "Most students overspend on food and leisure in the first 2 weeks, leading to a 'broke month'.",
    solution: "Use the Finance Tracker to log every 'Small Spend'. If you reach 80% of your leisure budget, switch to university cinema or library events for free fun. Always log your 'Fixed' costs like Rent first.",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10"
  },
  {
    icon: Briefcase,
    title: "Placement / Internship Anxiety",
    problem: "Missing deadlines and feeling under-prepared compared to peers.",
    solution: "Use the Placement Tracker to organize applications. Treat application as a 'Habit' (e.g., '1 application per day'). Review 'Interview Questions' flashcard deck daily.",
    color: "text-purple-500",
    bg: "bg-purple-500/10"
  },
  {
    icon: TrendingDown,
    title: "Procrastination & Low Attendance",
    problem: "Skipping one 9 AM lecture often leads to skipping the week.",
    solution: "Use the Timetable tracker. Mark courses as 'Completed' for the day to get a visual dopamine hit. If you skip a lecture, you MUST log a 30-min 'Lecture Notes' review session the same evening to catch up.",
    color: "text-amber-500",
    bg: "bg-amber-500/10"
  },
  {
    icon: Coffee,
    title: "Burnout & Sleep Deprivation",
    problem: "Pulling all-nighters before exams reduces cognitive performance by 40%.",
    solution: "Strictly use the 'Academic Planner' to distribute your syllabus. If you have an exam in 10 days, finish your 'First Pass' by day 5. Use the 11 PM 'Sleep Habit' in the tracker and don't cheat on it.",
    color: "text-rose-500",
    bg: "bg-rose-500/10"
  }
];

const StudentHub = ({ theme = 'dark' }: { theme?: 'light' | 'dark' }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <header className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-primary/10 flex items-center justify-center text-primary">
            <Lightbulb size={32} />
          </div>
          <div>
            <h2 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Success Hub</h2>
            <p className="text-muted-foreground font-medium tracking-tight mt-2 text-lg">
              Practical solutions for the everyday student struggle.
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {problems.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: idx * 0.1, type: "spring", stiffness: 450, damping: 25 }}
          >
            <Card className={cn(
              "p-8 rounded-[2.5rem] border hover:shadow-2xl transition-all h-full flex flex-col",
              "bg-card/40 border-border/40 shadow-sm"
            )}>
              <div className="flex items-start justify-between mb-8">
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner", item.bg, item.color)}>
                  <item.icon size={28} />
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
                    <Zap size={10} className="text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">AI Strategy</span>
                </div>
              </div>

              <div className="space-y-4 flex-1">
                <h3 className="text-2xl font-black tracking-tight">{item.title}</h3>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic flex items-center gap-2">
                      <AlertCircle size={12} /> The Problem
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                      {item.problem}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary italic flex items-center gap-2">
                      <CheckCircle2 size={12} /> The Solution
                    </p>
                    <p className={cn(
                      "text-sm leading-relaxed font-bold p-4 rounded-2xl",
                      theme === 'dark' ? "bg-card/50 text-foreground" : "bg-background text-foreground"
                    )}>
                      {item.solution}
                    </p>
                  </div>
                </div>
              </div>

              <button className="mt-8 w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black uppercase tracking-widest text-xs italic hover:scale-[1.02] transition-all">
                Activate Plan
              </button>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Offline Tools Section */}
      <Card className="p-8 md:p-12 rounded-[3rem] border border-border/50 bg-card/50">
        <h3 className="text-3xl font-black tracking-tight uppercase italic mb-8">Offline Academic Tools</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-secondary/50 border border-border/50 space-y-4">
            <div className="w-12 h-12 bg-blue-500/20 text-blue-500 rounded-2xl flex items-center justify-center">
              <BookOpen size={24} />
            </div>
            <h4 className="text-xl font-bold">Local Dictionary</h4>
            <p className="text-sm text-muted-foreground font-medium">Find definitions and synonyms instantly without an internet connection. Works across all your notes.</p>
            <button className="text-xs font-black uppercase tracking-widest text-blue-500 py-2">Open Tool &rarr;</button>
          </div>
          <div className="p-6 rounded-3xl bg-secondary/50 border border-border/50 space-y-4">
            <div className="w-12 h-12 bg-purple-500/20 text-purple-500 rounded-2xl flex items-center justify-center">
              <Code size={24} />
            </div>
            <h4 className="text-xl font-bold">Syntax Checker</h4>
            <p className="text-sm text-muted-foreground font-medium">Lightweight NLP engine scans your C, Python, and Java snippets for missing semicolons and typos offline.</p>
            <button className="text-xs font-black uppercase tracking-widest text-purple-500 py-2">Open Tool &rarr;</button>
          </div>
          <div className="p-6 rounded-3xl bg-secondary/50 border border-border/50 space-y-4">
            <div className="w-12 h-12 bg-emerald-500/20 text-emerald-500 rounded-2xl flex items-center justify-center">
              <FileEdit size={24} />
            </div>
            <h4 className="text-xl font-bold">Grammar Fix</h4>
            <p className="text-sm text-muted-foreground font-medium">Proofread your essays locally. Ensures your data never leaves your device during drafting.</p>
            <button className="text-xs font-black uppercase tracking-widest text-emerald-500 py-2">Open Tool &rarr;</button>
          </div>
        </div>
      </Card>

      {/* Peer Success Feed (New Focus Pro Community Feature) */}
      <div className="space-y-6">
         <div className="flex items-center justify-between px-4">
            <h3 className="text-2xl font-black tracking-tight uppercase italic flex items-center gap-2">
              <MessageSquare size={24} className="text-primary" /> Peer Success Feed
            </h3>
            <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest bg-primary/5 text-primary border-primary/20">Live Community</Badge>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { user: 'Sarah M.', action: 'Completed a 4h deep work session', time: '2m ago', icon: '🔥', detail: 'Advanced Calculus' },
              { user: 'Jason K.', action: 'Hit 7-day budget streak!', time: '15m ago', icon: '💰', detail: '₹1400 saved' },
              { user: 'Elena V.', action: 'Mastered 20 flashcards', time: '1h ago', icon: '🧠', detail: 'Neuroscience' },
            ].map((post, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, type: "spring", stiffness: 450, damping: 25 }}
                whileHover={{ y: -5 }}
                className="bg-card/40 md border border-border/40 p-5 rounded-3xl relative overflow-hidden"
              >
                <div className="flex items-start justify-between mb-3">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-black">{post.user[0]}</div>
                      <div>
                         <p className="text-xs font-black">{post.user}</p>
                         <p className="text-[10px] text-muted-foreground font-medium">{post.time}</p>
                      </div>
                   </div>
                   <div className="text-xl">{post.icon}</div>
                </div>
                <p className="text-sm font-bold tracking-tight mb-2">{post.action}</p>
                <div className="px-3 py-1 rounded-lg bg-card/50 inline-block text-[10px] font-black uppercase tracking-widest text-primary border border-primary/10">
                   {post.detail}
                </div>
              </motion.div>
            ))}
         </div>
      </div>

      <Card className="p-12 rounded-[3rem] border-primary/20 bg-primary/5 text-center space-y-6">
          <Heart className="mx-auto text-primary" size={48} fill="currentColor" />
          <h3 className="text-3xl font-black tracking-tight uppercase italic">You're not alone in this journey.</h3>
          <p className="text-muted-foreground max-w-xl mx-auto font-medium">
            College is hard, but it's where you build your foundation. Use the tools accurately, be honest with your data, and you'll see the difference.
          </p>
          <div className="pt-4 flex justify-center gap-4">
            <div className="px-6 py-2 rounded-full border border-primary/20 text-xs font-bold text-primary italic">#StudentGrowth</div>
            <div className="px-6 py-2 rounded-full border border-primary/20 text-xs font-bold text-primary italic">#Math2Conquered</div>
          </div>
      </Card>
    </div>
  );
};

export default StudentHub;
