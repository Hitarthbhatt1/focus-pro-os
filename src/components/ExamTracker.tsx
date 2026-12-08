import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Calendar,
  Clock,
  Award,
  CheckCircle2,
  Sparkles,
  ListChecks,
  BookOpen,
  Check,
  X,
  Zap,
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Exam, Subject, TaskPriority } from '../types';
import StatusBadge from './StatusBadge';
import { Button } from './ui/button';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generatePracticeQuiz, PracticeQuestion } from '../services/geminiService';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface ExamTopicItem {
  id: string;
  title: string;
  mastered: boolean;
}

interface ExamTrackerProps {
  exams: Exam[];
  subjects: Subject[];
  setIsExamModalOpen: (val: boolean) => void;
  deleteExam: (id: string) => void;
  cycleExamStatus: (id: string) => void;
  onAddTask?: (
    title: string,
    status: any,
    priority: TaskPriority,
    dueDate?: string,
    estimatedDuration?: number,
    subtasks?: any[],
    category?: string,
    subCategory?: string
  ) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const ExamTracker = ({
  exams,
  subjects,
  setIsExamModalOpen,
  deleteExam,
  cycleExamStatus,
  onAddTask,
  theme = 'dark',
  accentColor = 'green'
}: ExamTrackerProps) => {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

  // Persistent syllabus topic checklists per exam ID
  const [examTopicsMap, setExamTopicsMap] = useLocalStorage<Record<string, ExamTopicItem[]>>(
    'exam_prep_topic_checklists',
    {}
  );
  const [expandedExamId, setExpandedExamId] = useState<string | null>(exams[0]?.id || null);
  const [newTopicDrafts, setNewTopicDrafts] = useState<Record<string, string>>({});

  // Rapid Diagnostic Mock Quiz per exam
  const [activeQuizExamId, setActiveQuizExamId] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<PracticeQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);

  const accentColors = {
    green: 'bg-emerald-600',
    blue: 'bg-blue-600',
    purple: 'bg-purple-600',
    red: 'bg-rose-600',
    orange: 'bg-amber-600'
  };

  const getExamTopics = (exam: Exam): ExamTopicItem[] => {
    if (examTopicsMap[exam.id]) return examTopicsMap[exam.id];
    const subject = subjects.find((s) => s.id === exam.subjectId);
    if (subject && subject.chapters.length > 0) {
      return subject.chapters.slice(0, 4).map((ch) => ({
        id: ch.id,
        title: ch.name,
        mastered: ch.completed
      }));
    }
    return [
      { id: 't1', title: 'Core Definitions, Theorems & Invariants', mastered: false },
      { id: 't2', title: 'Lecture Problem Sets & Derivations', mastered: false },
      { id: 't3', title: 'Past Exam Paper Timed Practice', mastered: false }
    ];
  };

  const handleToggleTopic = (exam: Exam, topicId: string) => {
    const current = getExamTopics(exam);
    const updated = current.map((t) => (t.id === topicId ? { ...t, mastered: !t.mastered } : t));
    setExamTopicsMap((prev) => ({ ...prev, [exam.id]: updated }));
  };

  const handleAddTopic = (exam: Exam) => {
    const draft = (newTopicDrafts[exam.id] || '').trim();
    if (!draft) return;
    const current = getExamTopics(exam);
    const updated = [
      ...current,
      { id: `topic_${Date.now()}`, title: draft, mastered: false }
    ];
    setExamTopicsMap((prev) => ({ ...prev, [exam.id]: updated }));
    setNewTopicDrafts((prev) => ({ ...prev, [exam.id]: '' }));
  };

  const handleDeleteTopic = (exam: Exam, topicId: string) => {
    const current = getExamTopics(exam);
    setExamTopicsMap((prev) => ({
      ...prev,
      [exam.id]: current.filter((t) => t.id !== topicId)
    }));
  };

  const handleGenerateRevisionPlan = (exam: Exam) => {
    if (!onAddTask) {
      toast.info('Task handler unavailable.');
      return;
    }
    const subjectName = subjects.find((s) => s.id === exam.subjectId)?.name || exam.title;
    const topics = getExamTopics(exam).filter((t) => !t.mastered);

    const revisionTasks = [
      {
        title: `[${exam.title}] Active Recall & Formula Consolidation (${subjectName})`,
        duration: 45,
        subtasks:
          topics.length > 0
            ? topics.map((t, idx) => ({
                id: `rev_sub_${Date.now()}_${idx}`,
                title: t.title,
                completed: false
              }))
            : [
                { id: `rev_1`, title: 'Review lecture notes & Cornell summaries', completed: false },
                { id: `rev_2`, title: 'Drill weak flashcard concepts', completed: false }
              ]
      },
      {
        title: `[${exam.title}] Timed Past-Paper Simulation & Error Review`,
        duration: 60,
        subtasks: [
          { id: `sim_1`, title: 'Complete 60-min closed-book mock paper', completed: false },
          { id: `sim_2`, title: 'Log mistakes & verify boundary conditions', completed: false }
        ]
      }
    ];

    revisionTasks.forEach((rt) => {
      onAddTask(
        rt.title,
        'Not started',
        'High',
        exam.date,
        rt.duration,
        rt.subtasks,
        'Exam Prep',
        subjectName
      );
    });

    toast.success(`Added 2 structured High-Priority Exam Prep quests for "${exam.title}" to your To-Do List!`);
  };

  const handleStartDiagnosticQuiz = async (exam: Exam) => {
    if (activeQuizExamId === exam.id) {
      setActiveQuizExamId(null);
      return;
    }
    const subjectName = subjects.find((s) => s.id === exam.subjectId)?.name || exam.title;
    setActiveQuizExamId(exam.id);
    setIsLoadingQuiz(true);
    setQuizAnswers({});
    try {
      const qs = await generatePracticeQuiz(`${subjectName} — ${exam.title}`, 'Medium');
      setQuizQuestions(qs.slice(0, 3));
    } catch {
      toast.error('Could not load diagnostic quiz.');
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const getCountdown = (dateStr: string, completed: boolean) => {
    if (completed) return { label: 'Completed', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20', days: 0 };
    const examDate = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    examDate.setHours(0, 0, 0, 0);

    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: 'Concluded', color: 'text-muted-foreground bg-muted/40 border-border/40', days: diffDays };
    if (diffDays === 0) return { label: 'Today 🚨', color: 'text-rose-500 bg-rose-500/15 border-rose-500/30', days: 0 };
    if (diffDays === 1) return { label: 'Tomorrow ⚠️', color: 'text-amber-500 bg-amber-500/15 border-amber-500/30', days: 1 };
    if (diffDays <= 7) return { label: `In ${diffDays} days`, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20', days: diffDays };
    return { label: `In ${diffDays} days`, color: 'text-blue-400 bg-blue-400/10 border-blue-400/20', days: diffDays };
  };

  const filteredExams = exams
    .filter((e) => {
      if (filter === 'upcoming') return !e.completed;
      if (filter === 'completed') return e.completed;
      return true;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const upcomingCount = exams.filter((e) => !e.completed).length;

  const averageReadiness = React.useMemo(() => {
    if (exams.length === 0) return 0;
    const sum = exams.reduce((acc, exam) => {
      if (exam.completed) return acc + 100;
      const topics = getExamTopics(exam);
      if (topics.length === 0) return acc;
      const done = topics.filter((t) => t.mastered).length;
      return acc + Math.round((done / topics.length) * 100);
    }, 0);
    return Math.round(sum / exams.length);
  }, [exams, examTopicsMap]);

  return (
    <div className="space-y-6 relative z-10 pb-16">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-3xl font-black text-foreground tracking-tight flex items-center gap-3">
            Exam Readiness & Revision Command <Award className="text-purple-500" size={28} />
          </h3>
          <p className="text-muted-foreground text-sm font-medium">
            Track syllabus topic mastery, generate AI revision quests, and run rapid diagnostic quizzes
          </p>
        </div>
        <button
          onClick={() => setIsExamModalOpen(true)}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 ${
            accentColors[accentColor as keyof typeof accentColors]
          } text-white font-bold rounded-xl hover:opacity-95 shadow-md transition-all text-xs`}
        >
          <Plus size={16} /> Schedule Exam
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border/50 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total Exams</p>
            <p className="text-2xl font-black mt-1 tabular-nums">{exams.length}</p>
          </div>
          <Calendar size={22} className="text-muted-foreground opacity-50" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/50 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Upcoming</p>
            <p className="text-2xl font-black text-amber-500 mt-1 tabular-nums">{upcomingCount}</p>
          </div>
          <Clock size={22} className="text-amber-500 opacity-60" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/50 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Avg Readiness</p>
            <p className="text-2xl font-black text-indigo-500 mt-1 tabular-nums">{averageReadiness}%</p>
          </div>
          <ListChecks size={22} className="text-indigo-500 opacity-70" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/50 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Completed</p>
            <p className="text-2xl font-black text-emerald-500 mt-1 tabular-nums">{exams.length - upcomingCount}</p>
          </div>
          <CheckCircle2 size={22} className="text-emerald-500 opacity-60" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
          className="rounded-xl text-xs font-bold"
        >
          All ({exams.length})
        </Button>
        <Button
          variant={filter === 'upcoming' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('upcoming')}
          className="rounded-xl text-xs font-bold"
        >
          Upcoming ({upcomingCount})
        </Button>
        <Button
          variant={filter === 'completed' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('completed')}
          className="rounded-xl text-xs font-bold"
        >
          Completed ({exams.length - upcomingCount})
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence>
          {filteredExams.map((exam) => {
            const countdown = getCountdown(exam.date, exam.completed);
            const subject = subjects.find((s) => s.id === exam.subjectId);
            const topics = getExamTopics(exam);
            const masteredCount = topics.filter((t) => t.mastered).length;
            const readinessPercent = exam.completed
              ? 100
              : topics.length > 0
              ? Math.round((masteredCount / topics.length) * 100)
              : 0;
            const isExpanded = expandedExamId === exam.id;
            const isQuizOpen = activeQuizExamId === exam.id;

            return (
              <motion.div
                key={exam.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="group bg-card border-border/60 border rounded-2xl p-5 md:p-6 flex flex-col gap-4 hover:border-primary/40 transition-all shadow-sm"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0">
                      <Calendar size={24} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h4 className="text-lg font-black text-foreground">{exam.title}</h4>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${countdown.color}`}
                        >
                          {countdown.label}
                        </span>
                        <span className="text-xs font-mono font-bold text-indigo-500">
                          {readinessPercent}% Ready
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
                        <span className="font-semibold text-foreground">{subject?.name || 'Academic Course'}</span>
                        <span>·</span>
                        <span>
                          {new Date(exam.date).toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                        <span>·</span>
                        <span>
                          {masteredCount}/{topics.length} syllabus topics mastered
                        </span>
                      </div>

                      {/* Readiness Bar */}
                      <div className="w-full max-w-md h-1.5 bg-muted rounded-full overflow-hidden mt-2.5">
                        <div
                          className={cn(
                            'h-full transition-all duration-300',
                            readinessPercent >= 80
                              ? 'bg-emerald-500'
                              : readinessPercent >= 40
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          )}
                          style={{ width: `${readinessPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-border/40">
                    {!exam.completed && onAddTask && (
                      <button
                        type="button"
                        onClick={() => handleGenerateRevisionPlan(exam)}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/25 text-xs font-bold flex items-center gap-1.5 transition-all"
                        title="Push structured High-Priority revision tasks to your To-Do List"
                      >
                        <Sparkles size={13} /> + AI Revision Plan
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleStartDiagnosticQuiz(exam)}
                      className={cn(
                        'px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all',
                        isQuizOpen
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 border-indigo-500/25'
                      )}
                    >
                      <Zap size={13} /> 3-Q Diagnostic
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedExamId(isExpanded ? null : exam.id)}
                      className="px-3 py-1.5 rounded-xl bg-background border border-border/60 text-xs font-bold text-muted-foreground hover:text-foreground flex items-center gap-1"
                    >
                      <ListChecks size={13} />
                      Topics
                      {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>

                    <StatusBadge
                      status={exam.completed ? 'Completed' : 'Not started'}
                      onClick={() => cycleExamStatus(exam.id)}
                      theme={theme}
                      accentColor={accentColor}
                    />
                    <button
                      onClick={() => deleteExam(exam.id)}
                      className="p-2 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                      title="Delete Exam"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Expandable Syllabus Revision Topic Checklist */}
                {isExpanded && (
                  <div className="pt-3 border-t border-border/50 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <BookOpen size={13} className="text-primary" /> Exam Syllabus Topics & Checkpoints
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Check off topics as you revise to raise your readiness score
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {topics.map((topic) => (
                        <div
                          key={topic.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-background/60 border border-border/50 group/topic"
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleTopic(exam, topic.id)}
                            className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                          >
                            <span
                              className={cn(
                                'w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors',
                                topic.mastered
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-muted-foreground/40 bg-card'
                              )}
                            >
                              {topic.mastered && <Check size={10} />}
                            </span>
                            <span
                              className={cn(
                                'text-xs font-semibold truncate',
                                topic.mastered && 'line-through text-muted-foreground'
                              )}
                            >
                              {topic.title}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTopic(exam, topic.id)}
                            className="opacity-0 group-hover/topic:opacity-100 text-muted-foreground hover:text-rose-500 p-0.5 transition-opacity"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 max-w-md pt-1">
                      <input
                        type="text"
                        value={newTopicDrafts[exam.id] || ''}
                        onChange={(e) =>
                          setNewTopicDrafts((prev) => ({ ...prev, [exam.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddTopic(exam);
                          }
                        }}
                        placeholder="Add exam syllabus topic or chapter..."
                        className="flex-1 h-8 px-3 rounded-xl text-xs bg-background border border-border/70 focus:outline-none focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddTopic(exam)}
                        className="h-8 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold"
                      >
                        + Add Topic
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Rapid 3-Question Diagnostic Mock Quiz */}
                {isQuizOpen && (
                  <div className="pt-3 border-t border-border/50 bg-indigo-500/[0.03] p-4 rounded-xl border border-indigo-500/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
                        <Zap size={14} /> Rapid Exam Readiness Diagnostic — {exam.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveQuizExamId(null)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    {isLoadingQuiz ? (
                      <div className="py-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                        <Loader2 size={16} className="animate-spin text-indigo-500" />
                        Generating exam-calibrated diagnostic questions...
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {quizQuestions.map((q, qIdx) => {
                          const chosen = quizAnswers[q.id];
                          const isAnswered = chosen !== undefined;
                          return (
                            <div
                              key={q.id}
                              className="p-3.5 rounded-xl bg-card border border-border/60 space-y-2.5"
                            >
                              <p className="text-xs font-bold text-foreground">
                                {qIdx + 1}. {q.question}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, oIdx) => {
                                  const isCorrect = oIdx === q.correctIndex;
                                  const isSelected = chosen === oIdx;
                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      disabled={isAnswered}
                                      onClick={() =>
                                        setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                      }
                                      className={cn(
                                        'p-2.5 rounded-lg border text-left text-xs font-medium transition-all flex items-center justify-between gap-2',
                                        !isAnswered && 'bg-background hover:border-indigo-500/50 border-border/60',
                                        isAnswered && isCorrect && 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold',
                                        isAnswered && isSelected && !isCorrect && 'bg-rose-500/15 border-rose-500 text-rose-500',
                                        isAnswered && !isSelected && !isCorrect && 'opacity-50 bg-background border-border/40'
                                      )}
                                    >
                                      <span>{opt}</span>
                                      {isAnswered && isCorrect && <Check size={14} className="shrink-0" />}
                                    </button>
                                  );
                                })}
                              </div>
                              {isAnswered && (
                                <p className="text-[11px] text-muted-foreground pt-1">
                                  <strong className="text-foreground">Explanation:</strong> {q.explanation}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredExams.length === 0 && (
          <div className="text-center py-16 bg-card/40 border border-dashed border-border/60 rounded-3xl">
            <Calendar size={42} className="mx-auto text-muted-foreground mb-3 opacity-30" />
            <p className="text-muted-foreground font-bold text-sm">No exams found in this view.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExamModalOpen(true)}
              className="mt-4 rounded-xl font-bold text-xs"
            >
              <Plus size={14} className="mr-1.5" /> Add Exam
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(ExamTracker);
