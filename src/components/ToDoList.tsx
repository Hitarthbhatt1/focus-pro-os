import React from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Volume2,
  Edit2,
  X,
  Check,
  Sparkles,
  Clock,
  Search,
  GripVertical,
  Tag,
  ListChecks,
  Trophy,
  Flame,
  Swords,
  Dices,
  Zap,
  FolderPlus,
  Play,
  Pause,
  RotateCcw,
  Layers,
  Database,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { Task, TaskStatus, TaskPriority } from '../types';
import StatusBadge from './StatusBadge';
import { cn } from '../lib/utils';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DEFAULT_TASK_CATEGORIES } from './modals/TaskModal';
import { toast } from 'sonner';

interface ToDoListProps {
  tasks: Task[];
  setIsTaskModalOpen: (val: boolean) => void;
  deleteTask: (id: string) => void;
  updateTask?: (task: Task) => void;
  cycleTaskStatus: (id: string) => void;
  handleSpeak: (text: string) => void;
  searchQuery: string;
  theme?: 'light' | 'dark';
  accentColor?: string;
  reorderTasks?: (newTasks: Task[]) => void;
}

const PRIORITY_VISUALS: Record<
  TaskPriority,
  {
    cardBorder: string;
    badge: string;
    dot: string;
    label: string;
    xp: number;
  }
> = {
  High: {
    cardBorder: 'border-l-4 border-l-rose-500 border-rose-500/25 hover:border-rose-500/50 bg-rose-500/[0.02]',
    badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    dot: 'bg-rose-500',
    label: 'High Priority',
    xp: 200
  },
  Medium: {
    cardBorder: 'border-l-4 border-l-amber-500 border-amber-500/25 hover:border-amber-500/50 bg-amber-500/[0.02]',
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    dot: 'bg-amber-500',
    label: 'Medium Priority',
    xp: 120
  },
  Low: {
    cardBorder: 'border-l-4 border-l-emerald-500 border-emerald-500/25 hover:border-emerald-500/50 bg-emerald-500/[0.02]',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    dot: 'bg-emerald-500',
    label: 'Low Priority',
    xp: 80
  }
};

const ToDoList = ({
  tasks,
  setIsTaskModalOpen,
  deleteTask,
  updateTask,
  cycleTaskStatus,
  handleSpeak,
  searchQuery,
  theme = 'dark',
  accentColor = 'green',
  reorderTasks
}: ToDoListProps) => {
  const [statusFilter, setStatusFilter] = React.useState<TaskStatus | 'All'>('All');
  const [priorityFilter, setPriorityFilter] = React.useState<TaskPriority | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('All');
  const [subCategoryFilter, setSubCategoryFilter] = React.useState<string>('All');
  const [quickWinFilter, setQuickWinFilter] = React.useState<boolean>(false);

  const [editingTaskId, setEditingTaskId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState('');
  const [isSmartSortEnabled, setIsSmartSortEnabled] = React.useState(false);
  const [localSearch, setLocalSearch] = React.useState('');
  const [selectedTasks, setSelectedTasks] = React.useState<Set<string>>(new Set());

  // High-volume windowed pagination state (keeps DOM fast with 1,000+ tasks)
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [pageSize, setPageSize] = React.useState<number>(25);

  // Persistent custom categories shared with TaskModal
  const [customCategories, setCustomCategories] = useLocalStorage<string[]>('custom_task_categories', [
    'Exam Prep',
    'Lab & Project',
    'Coding & DSA',
    'Career & Internship'
  ]);
  const [isAddingCategory, setIsAddingCategory] = React.useState(false);
  const [newCategoryDraft, setNewCategoryDraft] = React.useState('');

  // Inline category/sub-category editor per task
  const [activeCategoryEditorId, setActiveCategoryEditorId] = React.useState<string | null>(null);
  const [subCategoryDrafts, setSubCategoryDrafts] = React.useState<Record<string, string>>({});

  // Inline subtask addition state per task
  const [activeSubtaskInputId, setActiveSubtaskInputId] = React.useState<string | null>(null);
  const [newSubtaskDrafts, setNewSubtaskDrafts] = React.useState<Record<string, string>>({});

  // Gamified Student Study Quest Arena State
  const [rouletteTaskId, setRouletteTaskId] = React.useState<string | null>(null);
  const [isSpinningRoulette, setIsSpinningRoulette] = React.useState(false);
  const [activeBattleTaskId, setActiveBattleTaskId] = React.useState<string | null>(null);
  const [battleSecondsLeft, setBattleSecondsLeft] = React.useState<number>(25 * 60);
  const [isBattleRunning, setIsBattleRunning] = React.useState<boolean>(false);

  const prevStatusRef = React.useRef<Record<string, TaskStatus>>({});
  const [completedAnim, setCompletedAnim] = React.useState<Record<string, boolean>>({});

  // All available categories (default + custom + any present on tasks)
  const allCategories = React.useMemo(() => {
    const fromTasks = tasks
      .map((t) => t.category)
      .filter((c): c is string => Boolean(c && c.trim()));
    return Array.from(new Set([...DEFAULT_TASK_CATEGORIES, ...customCategories, ...fromTasks]));
  }, [customCategories, tasks]);

  // All available sub-categories across tasks
  const allSubCategories = React.useMemo(() => {
    const fromTasks = tasks
      .filter((t) => categoryFilter === 'All' || t.category === categoryFilter)
      .map((t) => t.subCategory)
      .filter((s): s is string => Boolean(s && s.trim()));
    return Array.from(new Set(fromTasks));
  }, [tasks, categoryFilter]);

  // Reset subCategoryFilter if it no longer exists under selected category
  React.useEffect(() => {
    if (subCategoryFilter !== 'All' && !allSubCategories.includes(subCategoryFilter)) {
      setSubCategoryFilter('All');
    }
  }, [allSubCategories, subCategoryFilter]);

  // Focus Battle countdown timer
  React.useEffect(() => {
    if (!isBattleRunning) return;
    const interval = setInterval(() => {
      setBattleSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsBattleRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isBattleRunning]);

  React.useEffect(() => {
    const newAnims = { ...completedAnim };
    let changed = false;
    tasks.forEach((t) => {
      if (t.status === 'Completed' && prevStatusRef.current[t.id] && prevStatusRef.current[t.id] !== 'Completed') {
        newAnims[t.id] = true;
        changed = true;
        setTimeout(() => {
          setCompletedAnim((prev) => ({ ...prev, [t.id]: false }));
        }, 800);
      }
      prevStatusRef.current[t.id] = t.status;
    });
    if (changed) setCompletedAnim(newAnims);
  }, [tasks]);

  // Gamified Quest Metrics
  const questStats = React.useMemo(() => {
    const completedTasks = tasks.filter((t) => t.status === 'Completed');
    const pendingTasks = tasks.filter((t) => t.status !== 'Completed');

    const getTaskXp = (t: Task) => {
      const base = t.xpReward || PRIORITY_VISUALS[t.priority]?.xp || 100;
      const subBonus = (t.subtasks?.filter((s) => s.completed).length || 0) * 20;
      return base + subBonus;
    };

    const earnedXp = completedTasks.reduce((sum, t) => sum + getTaskXp(t), 0);
    const availableXp = pendingTasks.reduce((sum, t) => sum + getTaskXp(t), 0);
    const comboMultiplier =
      completedTasks.length >= 5 ? 2.0 : completedTasks.length >= 2 ? 1.5 : 1.0;

    // Identify Boss Quest (top High priority or urgent uncompleted task)
    const bossQuest =
      pendingTasks.find((t) => t.priority === 'High' && t.status === 'Urgent') ||
      pendingTasks.find((t) => t.priority === 'High') ||
      pendingTasks[0] ||
      null;

    const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

    return {
      completedCount: completedTasks.length,
      pendingCount: pendingTasks.length,
      earnedXp: Math.round(earnedXp * comboMultiplier),
      availableXp,
      comboMultiplier,
      bossQuest,
      completionRate
    };
  }, [tasks]);

  const handleAddCustomCategory = () => {
    const trimmed = newCategoryDraft.trim();
    if (!trimmed) return;
    const existing = allCategories.find((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      setCategoryFilter(existing);
    } else {
      setCustomCategories((prev) => [...prev, trimmed]);
      setCategoryFilter(trimmed);
    }
    setNewCategoryDraft('');
    setIsAddingCategory(false);
  };

  const handleSpinRandomQuest = () => {
    const pending = tasks.filter((t) => t.status !== 'Completed');
    if (pending.length === 0) return;
    setIsSpinningRoulette(true);
    let spins = 0;
    const interval = setInterval(() => {
      const randomTask = pending[Math.floor(Math.random() * pending.length)];
      setRouletteTaskId(randomTask.id);
      spins++;
      if (spins >= 8) {
        clearInterval(interval);
        setIsSpinningRoulette(false);
      }
    }, 90);
  };

  const handleStartFocusBattle = (task: Task) => {
    if (activeBattleTaskId === task.id) {
      setIsBattleRunning((prev) => !prev);
    } else {
      setActiveBattleTaskId(task.id);
      setBattleSecondsLeft((task.estimatedDuration || 25) * 60);
      setIsBattleRunning(true);
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedTasks);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedTasks(newSet);
  };

  const handleBatchDelete = () => {
    const count = selectedTasks.size;
    if (count === 0) return;
    if (reorderTasks) {
      reorderTasks(tasks.filter((t) => !selectedTasks.has(t.id)));
    } else {
      selectedTasks.forEach((id) => deleteTask(id));
    }
    setSelectedTasks(new Set());
    toast.success(`Deleted ${count} selected task${count > 1 ? 's' : ''} in 1 atomic batch`);
  };

  const handleBatchStatusUpdate = (targetStatus: TaskStatus) => {
    const count = selectedTasks.size;
    if (count === 0) return;
    if (reorderTasks) {
      reorderTasks(
        tasks.map((t) => (selectedTasks.has(t.id) ? { ...t, status: targetStatus } : t))
      );
    } else if (updateTask) {
      tasks
        .filter((t) => selectedTasks.has(t.id))
        .forEach((t) => {
          if (t.status !== targetStatus) {
            updateTask({ ...t, status: targetStatus });
          }
        });
    } else {
      selectedTasks.forEach((id) => {
        const task = tasks.find((t) => t.id === id);
        if (task && task.status !== targetStatus) cycleTaskStatus(id);
      });
    }
    setSelectedTasks(new Set());
    toast.success(`Updated status to "${targetStatus}" for ${count} task${count > 1 ? 's' : ''}`);
  };

  const handleBatchComplete = () => {
    handleBatchStatusUpdate('Completed');
  };

  const handleBatchPriorityUpdate = (targetPriority: TaskPriority) => {
    const count = selectedTasks.size;
    if (count === 0) return;
    if (reorderTasks) {
      reorderTasks(
        tasks.map((t) =>
          selectedTasks.has(t.id)
            ? { ...t, priority: targetPriority, xpReward: PRIORITY_VISUALS[targetPriority].xp }
            : t
        )
      );
    } else if (updateTask) {
      tasks
        .filter((t) => selectedTasks.has(t.id))
        .forEach((t) => {
          updateTask({
            ...t,
            priority: targetPriority,
            xpReward: PRIORITY_VISUALS[targetPriority].xp
          });
        });
    }
    setSelectedTasks(new Set());
    toast.success(`Set priority to "${targetPriority}" for ${count} task${count > 1 ? 's' : ''}`);
  };

  const handleBatchCategoryUpdate = (targetCategory: string) => {
    const count = selectedTasks.size;
    if (count === 0 || !targetCategory) return;
    if (reorderTasks) {
      reorderTasks(
        tasks.map((t) => (selectedTasks.has(t.id) ? { ...t, category: targetCategory } : t))
      );
    } else if (updateTask) {
      tasks
        .filter((t) => selectedTasks.has(t.id))
        .forEach((t) => {
          updateTask({ ...t, category: targetCategory });
        });
    }
    setSelectedTasks(new Set());
    toast.success(`Moved ${count} task${count > 1 ? 's' : ''} to "${targetCategory}"`);
  };

  const handleBulkGenerateTasks = (count = 200) => {
    if (!reorderTasks) return;
    const t0 = performance.now();
    const titles = [
      'Inspect CNC Spindle Vibration Telemetry',
      'Calibrate SMT Pick-and-Place Optical Nozzle',
      'Review ISO-9001 Batch Quality Tolerance Log',
      'Complete System Architecture Load-Testing Lab',
      'Audit Warehouse Spare-Part Safety Stock Thresholds',
      'Prepare Enterprise Client Q3 SLA Deliverable',
      'Optimize Database Write-Behind Coalescing Queue',
      'Verify Shift-B Autonomous AGV Routing Protocol'
    ];
    const categories = ['Industrial', 'Production', 'Operations', 'Academic', 'Coding & DSA', 'Clients'];
    const priorities: TaskPriority[] = ['High', 'Medium', 'Low'];
    const statuses: TaskStatus[] = ['Not started', 'In progress', 'Urgent', 'Completed'];
    const todayStr = new Date().toISOString().split('T')[0];

    const generated: Task[] = Array.from({ length: count }, (_, idx) => {
      const prio = priorities[idx % priorities.length];
      return {
        id: `bulk-task-${Date.now()}-${idx}`,
        title: `${titles[idx % titles.length]} [Batch #${tasks.length + idx + 1}]`,
        status: statuses[idx % statuses.length],
        priority: prio,
        date: todayStr,
        dueDate: new Date(Date.now() + ((idx % 12) + 1) * 86400000).toISOString().split('T')[0],
        estimatedDuration: 15 + ((idx * 5) % 45),
        category: categories[idx % categories.length],
        subCategory: `LOT-${100 + (idx % 20)}`,
        xpReward: PRIORITY_VISUALS[prio].xp,
        subtasks: []
      };
    });

    reorderTasks([...generated, ...tasks]);
    const elapsed = Math.round(performance.now() - t0);
    toast.success(`Injected +${count} tasks in ${elapsed}ms (Windowed pagination active)`);
  };

  const handlePruneBulkTasks = () => {
    if (!reorderTasks) return;
    const remaining = tasks.filter((t) => !t.id.startsWith('bulk-task-'));
    const removed = tasks.length - remaining.length;
    reorderTasks(remaining);
    setSelectedTasks(new Set());
    toast.success(`Pruned ${removed} synthetic bulk tasks.`);
  };

  const cycleTaskPriority = (task: Task) => {
    if (!updateTask) return;
    const order: TaskPriority[] = ['Low', 'Medium', 'High'];
    const nextPriority = order[(order.indexOf(task.priority) + 1) % order.length];
    updateTask({
      ...task,
      priority: nextPriority,
      xpReward: PRIORITY_VISUALS[nextPriority].xp
    });
  };

  const handleUpdateTaskCategory = (task: Task, newCategory: string, newSubCategory?: string) => {
    if (!updateTask) return;
    updateTask({
      ...task,
      category: newCategory,
      subCategory: newSubCategory !== undefined ? (newSubCategory.trim() || undefined) : task.subCategory
    });
  };

  const handleToggleSubtask = (task: Task, subId: string) => {
    if (!updateTask) return;
    const currentSubs = task.subtasks || [];
    const updatedSubs = currentSubs.map((s) =>
      s.id === subId ? { ...s, completed: !s.completed } : s
    );
    updateTask({ ...task, subtasks: updatedSubs });
  };

  const handleAddInlineSubtask = (task: Task) => {
    if (!updateTask) return;
    const draft = (newSubtaskDrafts[task.id] || '').trim();
    if (!draft) return;

    const currentSubs = task.subtasks || [];
    const updatedSubs = [
      ...currentSubs,
      {
        id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: draft,
        completed: false
      }
    ];
    updateTask({ ...task, subtasks: updatedSubs });
    setNewSubtaskDrafts((prev) => ({ ...prev, [task.id]: '' }));
  };

  const handleDeleteSubtask = (task: Task, subId: string) => {
    if (!updateTask) return;
    const currentSubs = task.subtasks || [];
    updateTask({
      ...task,
      subtasks: currentSubs.filter((s) => s.id !== subId)
    });
  };

  const accentColors = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500'
  };

  const isFiltering =
    isSmartSortEnabled ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All' ||
    subCategoryFilter !== 'All' ||
    quickWinFilter ||
    localSearch.trim() !== '' ||
    searchQuery.trim() !== '';

  const filteredAndSortedTasks = React.useMemo(() => {
    if (!isFiltering) return tasks;

    return tasks
      .filter((t) => {
        const matchesGlobalSearch =
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (t.subCategory && t.subCategory.toLowerCase().includes(searchQuery.toLowerCase()));
        const searchLower = localSearch.toLowerCase();
        const matchesLocalSearch =
          t.title.toLowerCase().includes(searchLower) ||
          t.priority.toLowerCase().includes(searchLower) ||
          (t.category && t.category.toLowerCase().includes(searchLower)) ||
          (t.subCategory && t.subCategory.toLowerCase().includes(searchLower));
        const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
        const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
        const matchesCategory = categoryFilter === 'All' || (t.category || 'Personal') === categoryFilter;
        const matchesSubCategory =
          subCategoryFilter === 'All' || (t.subCategory || '') === subCategoryFilter;
        const matchesQuickWin =
          !quickWinFilter || ((t.estimatedDuration || 15) <= 20 && t.status !== 'Completed');

        return (
          matchesGlobalSearch &&
          matchesLocalSearch &&
          matchesStatus &&
          matchesPriority &&
          matchesCategory &&
          matchesSubCategory &&
          matchesQuickWin
        );
      })
      .sort((a, b) => {
        if (isSmartSortEnabled) {
          const priorityMap = { High: 3, Medium: 2, Low: 1 };
          const pA = priorityMap[a.priority as keyof typeof priorityMap] || 0;
          const pB = priorityMap[b.priority as keyof typeof priorityMap] || 0;

          const now = new Date().getTime();
          const getDaysToDue = (dateStr?: string) => {
            if (!dateStr) return 9999;
            return (new Date(dateStr).getTime() - now) / (1000 * 3600 * 24);
          };
          const dToA = getDaysToDue(a.dueDate);
          const dToB = getDaysToDue(b.dueDate);

          const durA = a.estimatedDuration || 999;
          const durB = b.estimatedDuration || 999;

          const scoreA = pA * 50 - dToA * 5 - durA * 0.1;
          const scoreB = pB * 50 - dToB * 5 - durB * 0.1;

          return scoreB - scoreA;
        }
        return 0;
      });
  }, [
    tasks,
    searchQuery,
    localSearch,
    statusFilter,
    priorityFilter,
    categoryFilter,
    subCategoryFilter,
    quickWinFilter,
    isSmartSortEnabled,
    isFiltering
  ]);

  // Reset to page 1 when filters or search change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    localSearch,
    statusFilter,
    priorityFilter,
    categoryFilter,
    subCategoryFilter,
    quickWinFilter,
    isSmartSortEnabled,
    pageSize
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedTasks.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedTasks = React.useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSortedTasks.slice(start, start + pageSize);
  }, [filteredAndSortedTasks, safePage, pageSize]);

  const handleReorder = (newPagedTasks: Task[]) => {
    if (!isFiltering && reorderTasks && filteredAndSortedTasks.length <= pageSize) {
      reorderTasks(newPagedTasks);
    }
  };

  const renderTaskItem = (task: Task) => {
    const priorityStyle = PRIORITY_VISUALS[task.priority] || PRIORITY_VISUALS.Medium;
    const subtasks = task.subtasks || [];
    const completedSubCount = subtasks.filter((s) => s.completed).length;
    const isSubtaskInputOpen = activeSubtaskInputId === task.id;
    const isCategoryEditorOpen = activeCategoryEditorId === task.id;
    const isBossTask = questStats.bossQuest?.id === task.id && task.status !== 'Completed';
    const isRoulettePicked = rouletteTaskId === task.id;
    const isBattleActive = activeBattleTaskId === task.id;
    const taskXp = (task.xpReward || priorityStyle.xp) + completedSubCount * 20;

    return (
      <div
        className={cn(
          'group relative flex flex-col gap-3 p-4 rounded-xl transition-all border bg-card',
          priorityStyle.cardBorder,
          selectedTasks.has(task.id) && 'ring-2 ring-primary/40 bg-primary/5',
          isRoulettePicked && 'ring-2 ring-amber-500 shadow-lg shadow-amber-500/10 bg-amber-500/[0.04]',
          isBattleActive && 'ring-2 ring-indigo-500 shadow-lg shadow-indigo-500/10',
          task.status === 'Completed' && 'opacity-75'
        )}
      >
        {completedAnim[task.id] && (
          <div className="absolute inset-x-0 inset-y-0 flex items-center justify-center pointer-events-none z-50 overflow-hidden rounded-xl">
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                animate={{
                  opacity: 0,
                  scale: Math.random() * 1.5 + 0.5,
                  x: (Math.random() - 0.5) * 150,
                  y: (Math.random() - 0.5) * 150
                }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={`w-2 h-2 rounded-full ${
                  ['bg-green-500', 'bg-blue-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500'][
                    Math.floor(Math.random() * 5)
                  ]
                } absolute`}
              />
            ))}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [1.5, 1], opacity: [1, 0] }}
              transition={{ duration: 0.8 }}
            >
              <CheckCircle2 size={48} className="text-green-500 opacity-50" />
            </motion.div>
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          {editingTaskId === task.id ? (
            <form
              className="flex-1 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (updateTask && editTitle.trim()) {
                  updateTask({ ...task, title: editTitle.trim() });
                }
                setEditingTaskId(null);
              }}
            >
              <input
                autoFocus
                type="text"
                className="flex-1 px-3 py-2 rounded-lg text-sm border focus:outline-none bg-card border-border/50 text-foreground"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <button
                type="submit"
                className={`p-2 rounded-lg ${accentColors[accentColor as keyof typeof accentColors]} text-white`}
              >
                <Check size={16} />
              </button>
              <button
                type="button"
                onClick={() => setEditingTaskId(null)}
                className="p-2 rounded-lg bg-muted text-muted-foreground"
              >
                <X size={16} />
              </button>
            </form>
          ) : (
            <>
              <div className="flex items-start gap-3 min-w-0 flex-1">
                {!isFiltering && reorderTasks && (
                  <div className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground mt-0.5 touch-none">
                    <GripVertical size={16} />
                  </div>
                )}
                <button
                  onClick={() => toggleSelection(task.id)}
                  className={cn(
                    'text-muted-foreground hover:text-primary transition-colors flex-shrink-0 mt-0.5',
                    selectedTasks.has(task.id) && 'text-primary'
                  )}
                >
                  {selectedTasks.has(task.id) ? (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <CheckCircle2 size={18} className="fill-primary/20" />
                    </motion.div>
                  ) : (
                    <Circle size={18} />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {isBossTask && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
                        <Swords size={11} /> Boss Quest
                      </span>
                    )}
                    {isRoulettePicked && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
                        <Dices size={11} /> Roulette Pick
                      </span>
                    )}
                    <p
                      onDoubleClick={() => {
                        setEditingTaskId(task.id);
                        setEditTitle(task.title);
                      }}
                      className={cn(
                        'text-sm font-bold cursor-text select-none',
                        task.status === 'Completed' ? 'text-muted-foreground line-through' : 'text-foreground'
                      )}
                    >
                      {task.title}
                    </p>

                    {/* Color-Coded Priority Badge (Click to cycle priority) */}
                    <button
                      type="button"
                      onClick={() => cycleTaskPriority(task)}
                      title="Click to cycle priority (Low → Medium → High)"
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-extrabold uppercase tracking-wider transition-all hover:scale-105',
                        priorityStyle.badge
                      )}
                    >
                      <span className={cn('w-1.5 h-1.5 rounded-full', priorityStyle.dot)} />
                      {task.priority}
                    </button>

                    {/* Quest XP Badge */}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-extrabold uppercase tracking-wider">
                      <Zap size={10} /> +{taskXp} XP
                    </span>

                    <button
                      onClick={() => handleSpeak(task.title)}
                      className="text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100"
                      title="Read task aloud"
                    >
                      <Volume2 size={12} />
                    </button>
                  </div>

                  {/* Metadata row */}
                  <div className="flex items-center gap-2 flex-wrap mt-1.5">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                      {task.date.includes('-')
                        ? new Date(task.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        : task.date}
                    </p>
                    {task.dueDate && (
                      <p
                        className={cn(
                          'text-[10px] font-bold uppercase tracking-widest flex items-center gap-1',
                          new Date(task.dueDate) < new Date() && task.status !== 'Completed'
                            ? 'text-rose-500'
                            : 'text-amber-500'
                        )}
                      >
                        •{' '}
                        {new Date(task.dueDate) < new Date() && task.status !== 'Completed'
                          ? 'Overdue '
                          : 'Due '}
                        {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                    )}
                    {task.estimatedDuration && (
                      <p className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 text-muted-foreground border border-border/50 bg-background px-1.5 py-0.5 rounded-md">
                        <Clock size={10} /> {task.estimatedDuration}m
                      </p>
                    )}

                    {/* Category & Sub-Category Interactive Pill */}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategoryEditorId((prev) => (prev === task.id ? null : task.id));
                        setSubCategoryDrafts((prev) => ({
                          ...prev,
                          [task.id]: task.subCategory || ''
                        }));
                      }}
                      title="Click to change category or sub-category tag"
                      className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 text-primary border border-primary/25 bg-primary/5 hover:bg-primary/10 px-2 py-0.5 rounded-md transition-colors"
                    >
                      <Tag size={10} />
                      <span>{task.category || 'Personal'}</span>
                      {task.subCategory && (
                        <span className="text-muted-foreground font-extrabold">
                          / {task.subCategory}
                        </span>
                      )}
                    </button>

                    {subtasks.length > 0 && (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-md">
                        <ListChecks size={11} /> {completedSubCount}/{subtasks.length} steps
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSubtaskInputId((prev) => (prev === task.id ? null : task.id))
                      }
                      className="text-[10px] font-bold text-muted-foreground hover:text-primary flex items-center gap-0.5 transition-colors"
                    >
                      <Plus size={11} /> Subtask
                    </button>

                    {task.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => handleStartFocusBattle(task)}
                        className={cn(
                          'text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 px-2 py-0.5 rounded-md border transition-all',
                          isBattleActive
                            ? 'bg-indigo-500 text-white border-indigo-500'
                            : 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20 hover:bg-indigo-500/20'
                        )}
                      >
                        {isBattleActive && isBattleRunning ? (
                          <>
                            <Pause size={10} /> {formatTimer(battleSecondsLeft)}
                          </>
                        ) : (
                          <>
                            <Play size={10} /> Focus Sprint
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Inline Category & Sub-Category Editor */}
                  {isCategoryEditorOpen && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-background/90 border border-border/70 space-y-2 max-w-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                          <Layers size={11} /> Assign Category & Sub-Category
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveCategoryEditorId(null)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {allCategories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => handleUpdateTaskCategory(task, cat)}
                            className={cn(
                              'px-2 py-1 rounded-md text-[10px] font-bold border transition-all',
                              (task.category || 'Personal') === cat
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-card text-muted-foreground border-border/60 hover:text-foreground'
                            )}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={subCategoryDrafts[task.id] ?? (task.subCategory || '')}
                          onChange={(e) =>
                            setSubCategoryDrafts((prev) => ({
                              ...prev,
                              [task.id]: e.target.value
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleUpdateTaskCategory(
                                task,
                                task.category || 'Personal',
                                subCategoryDrafts[task.id] || ''
                              );
                              setActiveCategoryEditorId(null);
                            }
                          }}
                          placeholder="Sub-category tag (e.g. CS101, Midterm, Tuition)..."
                          className="flex-1 h-7 px-2.5 rounded-lg text-xs bg-card border border-border/70 focus:outline-none focus:border-primary"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            handleUpdateTaskCategory(
                              task,
                              task.category || 'Personal',
                              subCategoryDrafts[task.id] || ''
                            );
                            setActiveCategoryEditorId(null);
                          }}
                          className="h-7 px-2.5 rounded-lg bg-primary text-primary-foreground text-[10px] font-bold"
                        >
                          Save Tag
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Nested Subtasks Section */}
                  {(subtasks.length > 0 || isSubtaskInputOpen) && (
                    <div className="mt-3 pl-2 border-l-2 border-border/60 space-y-2 max-w-lg">
                      {subtasks.length > 0 && (
                        <div className="space-y-1.5">
                          {subtasks.map((sub) => (
                            <div
                              key={sub.id}
                              className="flex items-center justify-between gap-2 group/sub bg-background/50 hover:bg-background/80 px-2.5 py-1.5 rounded-lg border border-border/40 transition-colors"
                            >
                              <button
                                type="button"
                                onClick={() => handleToggleSubtask(task, sub.id)}
                                className="flex items-center gap-2 text-left flex-1 min-w-0"
                              >
                                <span
                                  className={cn(
                                    'w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0',
                                    sub.completed
                                      ? `${accentColors[accentColor as keyof typeof accentColors]} border-transparent text-white`
                                      : 'border-muted-foreground/40 bg-background'
                                  )}
                                >
                                  {sub.completed && <Check size={10} className="text-white" />}
                                </span>
                                <span
                                  className={cn(
                                    'text-xs font-medium truncate',
                                    sub.completed
                                      ? 'line-through text-muted-foreground opacity-70'
                                      : 'text-foreground'
                                  )}
                                >
                                  {sub.title}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSubtask(task, sub.id)}
                                className="opacity-0 group-hover/sub:opacity-100 text-muted-foreground hover:text-rose-500 p-0.5 transition-opacity"
                                title="Remove subtask"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {isSubtaskInputOpen && (
                        <div className="flex items-center gap-1.5 pt-0.5">
                          <input
                            type="text"
                            value={newSubtaskDrafts[task.id] || ''}
                            onChange={(e) =>
                              setNewSubtaskDrafts((prev) => ({
                                ...prev,
                                [task.id]: e.target.value
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddInlineSubtask(task);
                              } else if (e.key === 'Escape') {
                                setActiveSubtaskInputId(null);
                              }
                            }}
                            placeholder="New subtask step... (Enter to save)"
                            className="flex-1 h-7 px-2.5 rounded-lg text-xs bg-background border border-border/70 focus:outline-none focus:border-primary"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleAddInlineSubtask(task)}
                            className="h-7 px-2.5 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold"
                          >
                            Add
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveSubtaskInputId(null)}
                            className="h-7 px-1.5 rounded-lg text-muted-foreground hover:text-foreground"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 ml-auto shrink-0">
                <StatusBadge
                  status={task.status}
                  onClick={() => cycleTaskStatus(task.id)}
                  theme={theme}
                  accentColor={accentColor}
                />
                <button
                  onClick={() => {
                    setEditingTaskId(task.id);
                    setEditTitle(task.title);
                  }}
                  className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-blue-500/10 text-blue-500/60 hover:text-blue-500 rounded transition-all"
                  title="Edit task title"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-red-500/60 hover:text-red-500 rounded transition-all"
                  title="Delete task"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 relative z-10">
      {/* Gamified Study Quest Arena Banner */}
      <div className="bg-card border border-border/60 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500 border border-amber-500/30 text-xs font-black uppercase tracking-wider">
                <Trophy size={14} /> Study Quest Arena
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/15 text-orange-500 border border-orange-500/30 text-xs font-extrabold">
                <Flame size={13} /> {questStats.comboMultiplier}x XP Combo
              </span>
              <span className="text-xs font-bold text-muted-foreground">
                {questStats.earnedXp} XP Earned • {questStats.availableXp} XP Claimable
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Complete high-priority quests & subtasks to build your multiplier, spin the Quest Roulette when stuck, or launch a 25m Boss Battle sprint.
            </p>
          </div>

          {/* Gamified Student Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSpinRandomQuest}
              disabled={questStats.pendingCount === 0 || isSpinningRoulette}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-extrabold transition-all disabled:opacity-40"
              title="Overwhelmed? Pick a random pending quest to tackle right now!"
            >
              <Dices size={15} className={cn(isSpinningRoulette && 'animate-spin')} />
              {isSpinningRoulette ? 'Rolling Quest...' : 'Random Quest Roulette'}
            </button>

            <button
              type="button"
              onClick={() => setQuickWinFilter((prev) => !prev)}
              className={cn(
                'flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-extrabold transition-all',
                quickWinFilter
                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
              )}
              title="Show only short tasks (≤20 mins) for quick momentum"
            >
              <Zap size={14} /> Quick Wins (≤20m)
            </button>

            {questStats.bossQuest && (
              <button
                type="button"
                onClick={() => handleStartFocusBattle(questStats.bossQuest!)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-extrabold transition-all shadow-sm"
                title={`Launch Focus Battle on Boss Quest: ${questStats.bossQuest.title}`}
              >
                <Swords size={14} />
                {activeBattleTaskId === questStats.bossQuest.id && isBattleRunning
                  ? `Boss Battle (${formatTimer(battleSecondsLeft)})`
                  : 'Battle Boss Quest'}
              </button>
            )}
          </div>
        </div>

        {/* Active Focus Battle Bar */}
        {activeBattleTaskId && (
          <div className="mt-4 pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-3 bg-indigo-500/5 px-3.5 py-2.5 rounded-xl border border-indigo-500/20">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-indigo-500 text-white text-[10px] font-black uppercase tracking-wider">
                Active Sprint
              </span>
              <span className="text-xs font-bold text-foreground truncate">
                {tasks.find((t) => t.id === activeBattleTaskId)?.title || 'Focus Quest'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-black text-indigo-500">
                {formatTimer(battleSecondsLeft)}
              </span>
              <button
                type="button"
                onClick={() => setIsBattleRunning((prev) => !prev)}
                className="px-2.5 py-1 rounded-lg bg-indigo-500 text-white text-xs font-bold flex items-center gap-1"
              >
                {isBattleRunning ? <Pause size={12} /> : <Play size={12} />}
                {isBattleRunning ? 'Pause' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={() => setBattleSecondsLeft(25 * 60)}
                className="p-1.5 rounded-lg bg-card border border-border/60 text-muted-foreground hover:text-foreground"
                title="Reset 25m timer"
              >
                <RotateCcw size={12} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const battleTask = tasks.find((t) => t.id === activeBattleTaskId);
                  if (battleTask && updateTask) {
                    updateTask({ ...battleTask, status: 'Completed' });
                  }
                  setIsBattleRunning(false);
                  setActiveBattleTaskId(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white text-xs font-bold flex items-center gap-1"
              >
                <Check size={12} /> Victory (+XP)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsBattleRunning(false);
                  setActiveBattleTaskId(null);
                }}
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Header & Controls */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-foreground">To Do List</h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> High (+200 XP)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> Medium (+120 XP)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Low (+80 XP)
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={() => setIsSmartSortEnabled(!isSmartSortEnabled)}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 ${
                isSmartSortEnabled
                  ? `${accentColors[accentColor as keyof typeof accentColors]} text-white`
                  : 'bg-card text-muted-foreground border-border/50 border'
              } font-bold rounded-xl transition-all shadow-sm text-xs`}
            >
              <Sparkles size={15} />
              Smart Sort
            </button>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="flex-1 sm:flex-none bg-card border-border/50 text-muted-foreground border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none transition-all"
            >
              <option value="All">All Status</option>
              <option value="Not started">Not started</option>
              <option value="In progress">In progress</option>
              <option value="Urgent">Urgent</option>
              <option value="Completed">Completed</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="flex-1 sm:flex-none bg-card border-border/50 text-muted-foreground border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none transition-all"
            >
              <option value="All">All Categories ({allCategories.length})</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="flex-1 sm:flex-none bg-card border-border/50 text-muted-foreground border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none transition-all"
            >
              <option value="All">All Priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            {reorderTasks && (
              <button
                type="button"
                onClick={() => handleBulkGenerateTasks(200)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 border border-amber-500/30 font-bold rounded-xl transition-all text-xs"
                title="Stress-test high-volume task queue with +200 industrial & academic tasks"
              >
                <Database size={14} /> +200 Bulk Tasks
              </button>
            )}
            {reorderTasks && tasks.some((t) => t.id.startsWith('bulk-task-')) && (
              <button
                type="button"
                onClick={handlePruneBulkTasks}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 border border-rose-500/30 font-bold rounded-xl transition-all text-xs"
                title="Remove synthetic bulk tasks"
              >
                <Trash2 size={14} /> Prune Bulk
              </button>
            )}
            <button
              onClick={() => setIsTaskModalOpen(true)}
              className={`w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 ${
                accentColors[accentColor as keyof typeof accentColors]
              } text-white font-bold rounded-xl hover:opacity-90 transition-colors shadow-sm text-xs`}
            >
              <Plus size={16} /> Add Task
            </button>
          </div>
        </div>

        {/* Dynamic Category & Sub-Category Filter Pills Bar */}
        <div className="flex flex-col gap-2 bg-card/60 border border-border/50 rounded-xl p-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1">
              <Tag size={11} /> Categories:
            </span>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('All');
                setSubCategoryFilter('All');
              }}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-bold transition-all border',
                categoryFilter === 'All'
                  ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                  : 'bg-background text-muted-foreground border-border/60 hover:text-foreground'
              )}
            >
              All ({tasks.length})
            </button>
            {allCategories.map((cat) => {
              const count = tasks.filter((t) => (t.category || 'Personal') === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-bold transition-all border flex items-center gap-1.5',
                    categoryFilter === cat
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-background text-muted-foreground border-border/60 hover:text-foreground'
                  )}
                >
                  <span>{cat}</span>
                  <span className="text-[10px] opacity-75">({count})</span>
                </button>
              );
            })}

            {isAddingCategory ? (
              <div className="inline-flex items-center gap-1 ml-1">
                <input
                  type="text"
                  value={newCategoryDraft}
                  onChange={(e) => setNewCategoryDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomCategory();
                    } else if (e.key === 'Escape') {
                      setIsAddingCategory(false);
                    }
                  }}
                  placeholder="New category..."
                  className="h-7 px-2.5 rounded-lg text-xs bg-background border border-primary/50 focus:outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={handleAddCustomCategory}
                  className="h-7 px-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(false)}
                  className="h-7 px-1.5 text-muted-foreground hover:text-foreground"
                >
                  <X size={13} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAddingCategory(true)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold border border-dashed border-primary/40 text-primary hover:bg-primary/5 transition-all flex items-center gap-1"
              >
                <FolderPlus size={12} /> + Custom Category
              </button>
            )}
          </div>

          {/* Sub-Category Filter Row (when sub-categories exist) */}
          {allSubCategories.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-border/40">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1">
                <Layers size={11} /> Sub-Categories:
              </span>
              <button
                type="button"
                onClick={() => setSubCategoryFilter('All')}
                className={cn(
                  'px-2 py-0.5 rounded-md text-[11px] font-bold transition-all border',
                  subCategoryFilter === 'All'
                    ? 'bg-accent text-foreground border-border'
                    : 'bg-background/60 text-muted-foreground border-border/40 hover:text-foreground'
                )}
              >
                All Sub-Tags
              </button>
              {allSubCategories.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSubCategoryFilter(sub)}
                  className={cn(
                    'px-2 py-0.5 rounded-md text-[11px] font-bold transition-all border',
                    subCategoryFilter === sub
                      ? 'bg-primary/15 text-primary border-primary/40'
                      : 'bg-background/60 text-muted-foreground border-border/40 hover:text-foreground'
                  )}
                >
                  #{sub}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            type="text"
            placeholder="Filter by title, priority, custom category, or #sub-category..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-card border border-border/50 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
          />
        </div>
      </div>

      <AnimatePresence>
        {selectedTasks.size > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-2 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-primary text-primary-foreground text-xs font-black">
                  {selectedTasks.size}
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {selectedTasks.size} task{selectedTasks.size > 1 ? 's' : ''} selected for bulk action
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Apply batch status updates, priority changes, category moves, or bulk deletion
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Bulk Status Buttons */}
                <div className="flex items-center gap-1 bg-card border border-border/60 rounded-xl p-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground px-2">
                    Status:
                  </span>
                  {(['Not started', 'In progress', 'Urgent', 'Completed'] as TaskStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleBatchStatusUpdate(st)}
                      className={cn(
                        'px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors',
                        st === 'Completed'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white'
                          : st === 'Urgent'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white'
                          : st === 'In progress'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white'
                          : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {st === 'Completed' ? '✓ Completed' : st}
                    </button>
                  ))}
                </div>

                {/* Bulk Priority Selector */}
                {updateTask && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleBatchPriorityUpdate(e.target.value as TaskPriority);
                        e.target.value = '';
                      }
                    }}
                    className="bg-card border border-border/60 text-foreground rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                  >
                    <option value="" disabled>
                      Set Priority...
                    </option>
                    <option value="High">High Priority (+200 XP)</option>
                    <option value="Medium">Medium Priority (+120 XP)</option>
                    <option value="Low">Low Priority (+80 XP)</option>
                  </select>
                )}

                {/* Bulk Category Selector */}
                {updateTask && (
                  <select
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleBatchCategoryUpdate(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="bg-card border border-border/60 text-foreground rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                  >
                    <option value="" disabled>
                      Move to Category...
                    </option>
                    {allCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={handleBatchDelete}
                  className="px-3.5 py-2 bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 rounded-xl text-xs font-bold hover:bg-rose-500 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <Trash2 size={14} /> Delete ({selectedTasks.size})
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTasks(new Set())}
                  className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                  title="Clear selection"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-card border-border/50 border rounded-2xl p-6">
        {/* Batch Selection Master Bar */}
        {filteredAndSortedTasks.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-border/50">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const visibleIds = filteredAndSortedTasks.map((t) => t.id);
                  const allVisibleSelected =
                    visibleIds.length > 0 && visibleIds.every((id) => selectedTasks.has(id));
                  const next = new Set(selectedTasks);
                  if (allVisibleSelected) {
                    visibleIds.forEach((id) => next.delete(id));
                  } else {
                    visibleIds.forEach((id) => next.add(id));
                  }
                  setSelectedTasks(next);
                }}
                className="flex items-center gap-2 text-xs font-bold text-foreground hover:text-primary transition-colors"
              >
                {filteredAndSortedTasks.every((t) => selectedTasks.has(t.id)) ? (
                  <CheckCircle2 size={17} className="text-primary fill-primary/20" />
                ) : (
                  <Circle size={17} className="text-muted-foreground" />
                )}
                <span>
                  {filteredAndSortedTasks.every((t) => selectedTasks.has(t.id))
                    ? 'Deselect All Visible'
                    : `Select All Visible (${filteredAndSortedTasks.length})`}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-muted-foreground font-semibold mr-1">Quick Batch Select:</span>
              <button
                type="button"
                onClick={() => {
                  const pendingIds = filteredAndSortedTasks
                    .filter((t) => t.status !== 'Completed')
                    .map((t) => t.id);
                  setSelectedTasks(new Set(pendingIds));
                }}
                className="px-2.5 py-1 rounded-lg bg-background border border-border/60 hover:border-primary/40 font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                Pending ({filteredAndSortedTasks.filter((t) => t.status !== 'Completed').length})
              </button>
              <button
                type="button"
                onClick={() => {
                  const completedIds = filteredAndSortedTasks
                    .filter((t) => t.status === 'Completed')
                    .map((t) => t.id);
                  setSelectedTasks(new Set(completedIds));
                }}
                className="px-2.5 py-1 rounded-lg bg-background border border-border/60 hover:border-primary/40 font-semibold text-muted-foreground hover:text-foreground transition-colors"
              >
                Completed ({filteredAndSortedTasks.filter((t) => t.status === 'Completed').length})
              </button>
              {selectedTasks.size > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedTasks(new Set())}
                  className="px-2.5 py-1 rounded-lg text-rose-500 hover:bg-rose-500/10 font-bold transition-colors"
                >
                  Clear ({selectedTasks.size})
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {!isFiltering && reorderTasks && filteredAndSortedTasks.length <= pageSize ? (
            <Reorder.Group
              axis="y"
              values={pagedTasks}
              onReorder={handleReorder}
              className="flex flex-col gap-2.5"
            >
              <AnimatePresence>
                {pagedTasks.map((task) => (
                  <Reorder.Item key={task.id} value={task}>
                    {renderTaskItem(task)}
                  </Reorder.Item>
                ))}
              </AnimatePresence>
            </Reorder.Group>
          ) : (
            <div className="flex flex-col gap-2.5">
              {pagedTasks.map((task) => (
                <div key={task.id}>{renderTaskItem(task)}</div>
              ))}
            </div>
          )}
          {filteredAndSortedTasks.length === 0 && searchQuery && (
            <p className="text-center py-8 text-muted-foreground text-sm">
              No tasks matching "{searchQuery}"
            </p>
          )}
          {filteredAndSortedTasks.length === 0 && !searchQuery && (
            <div className="text-center py-20">
              <Circle size={48} className="mx-auto text-muted-foreground mb-4 opacity-20" />
              <p className="text-muted-foreground font-medium">No tasks match the current filter. Add or adjust your filters!</p>
            </div>
          )}
        </div>

        {/* High-Speed Windowed Pagination Footer */}
        {filteredAndSortedTasks.length > 0 && (
          <div className="mt-5 pt-4 border-t border-border/50 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground font-mono tabular-nums">
              <span>
                Showing{' '}
                <strong className="text-foreground">
                  {((safePage - 1) * pageSize + 1).toLocaleString()}
                </strong>
                –
                <strong className="text-foreground">
                  {Math.min(filteredAndSortedTasks.length, safePage * pageSize).toLocaleString()}
                </strong>{' '}
                of{' '}
                <strong className="text-foreground">
                  {filteredAndSortedTasks.length.toLocaleString()}
                </strong>{' '}
                tasks
              </span>
              <span className="text-muted-foreground/40">·</span>
              <span className="text-emerald-500 font-bold">60 FPS Windowed Queue</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="text-muted-foreground font-semibold flex items-center gap-1.5">
                <span>Rows/page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="h-7 px-2 rounded-lg bg-background border border-border text-xs font-mono font-bold text-foreground"
                >
                  {[25, 50, 100, 250].map((sz) => (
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
        )}
      </div>
    </div>
  );
};

export default React.memo(ToDoList);
