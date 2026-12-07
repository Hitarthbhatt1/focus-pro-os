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
  Flag,
  ListChecks
} from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { Task, TaskStatus, TaskPriority } from '../types';
import StatusBadge from './StatusBadge';
import { cn } from '../lib/utils';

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
  }
> = {
  High: {
    cardBorder: 'border-l-4 border-l-rose-500 border-rose-500/25 hover:border-rose-500/50 bg-rose-500/[0.02]',
    badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    dot: 'bg-rose-500',
    label: 'High Priority'
  },
  Medium: {
    cardBorder: 'border-l-4 border-l-amber-500 border-amber-500/25 hover:border-amber-500/50 bg-amber-500/[0.02]',
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    dot: 'bg-amber-500',
    label: 'Medium Priority'
  },
  Low: {
    cardBorder: 'border-l-4 border-l-emerald-500 border-emerald-500/25 hover:border-emerald-500/50 bg-emerald-500/[0.02]',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    dot: 'bg-emerald-500',
    label: 'Low Priority'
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
  const [editingTaskId, setEditingTaskId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState('');
  const [isSmartSortEnabled, setIsSmartSortEnabled] = React.useState(false);
  const [localSearch, setLocalSearch] = React.useState('');
  const [selectedTasks, setSelectedTasks] = React.useState<Set<string>>(new Set());

  // Inline subtask addition state per task
  const [activeSubtaskInputId, setActiveSubtaskInputId] = React.useState<string | null>(null);
  const [newSubtaskDrafts, setNewSubtaskDrafts] = React.useState<Record<string, string>>({});

  const prevStatusRef = React.useRef<Record<string, TaskStatus>>({});
  const [completedAnim, setCompletedAnim] = React.useState<Record<string, boolean>>({});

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

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedTasks);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedTasks(newSet);
  };

  const handleBatchDelete = () => {
    selectedTasks.forEach((id) => deleteTask(id));
    setSelectedTasks(new Set());
  };

  const handleBatchComplete = () => {
    if (updateTask) {
      tasks
        .filter((t) => selectedTasks.has(t.id))
        .forEach((t) => {
          if (t.status !== 'Completed') {
            updateTask({ ...t, status: 'Completed' });
          }
        });
    } else {
      selectedTasks.forEach((id) => {
        const task = tasks.find((t) => t.id === id);
        if (task && task.status !== 'Completed') cycleTaskStatus(id);
      });
    }
    setSelectedTasks(new Set());
  };

  const cycleTaskPriority = (task: Task) => {
    if (!updateTask) return;
    const order: TaskPriority[] = ['Low', 'Medium', 'High'];
    const nextPriority = order[(order.indexOf(task.priority) + 1) % order.length];
    updateTask({ ...task, priority: nextPriority });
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
    localSearch.trim() !== '' ||
    searchQuery.trim() !== '';

  const filteredAndSortedTasks = React.useMemo(() => {
    if (!isFiltering) return tasks;

    return tasks
      .filter((t) => {
        const matchesGlobalSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
        const searchLower = localSearch.toLowerCase();
        const matchesLocalSearch =
          t.title.toLowerCase().includes(searchLower) || t.priority.toLowerCase().includes(searchLower);
        const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
        const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
        const matchesCategory = categoryFilter === 'All' || t.category === categoryFilter;
        return matchesGlobalSearch && matchesLocalSearch && matchesStatus && matchesPriority && matchesCategory;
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
  }, [tasks, searchQuery, localSearch, statusFilter, priorityFilter, categoryFilter, isSmartSortEnabled, isFiltering]);

  const handleReorder = (newTasks: Task[]) => {
    if (!isFiltering && reorderTasks) {
      reorderTasks(newTasks);
    }
  };

  const renderTaskItem = (task: Task) => {
    const priorityStyle = PRIORITY_VISUALS[task.priority] || PRIORITY_VISUALS.Medium;
    const subtasks = task.subtasks || [];
    const completedSubCount = subtasks.filter((s) => s.completed).length;
    const isSubtaskInputOpen = activeSubtaskInputId === task.id;

    return (
      <div
        className={cn(
          'group relative flex flex-col gap-3 p-4 rounded-xl transition-all border bg-card',
          priorityStyle.cardBorder,
          selectedTasks.has(task.id) && 'ring-2 ring-primary/40 bg-primary/5',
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

                    <button
                      onClick={() => handleSpeak(task.title)}
                      className="text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100"
                      title="Read task aloud"
                    >
                      <Volume2 size={12} />
                    </button>
                  </div>

                  {/* Metadata row */}
                  <div className="flex items-center gap-2 flex-wrap mt-1">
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
                    {task.category && (
                      <p className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 text-muted-foreground border border-border/50 bg-background px-1.5 py-0.5 rounded-md">
                        <Tag size={10} /> {task.category}
                      </p>
                    )}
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
                  </div>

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
    <div className="space-y-8 relative z-10">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-foreground">To Do List</h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> High
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> Medium
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Low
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
              <option value="All">All Categories</option>
              <option value="Personal">Personal</option>
              <option value="Academic">Academic</option>
              <option value="Finance">Finance</option>
              <option value="Other">Other</option>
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
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            type="text"
            placeholder="Filter by title or priority (e.g. High)..."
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
            <div className="bg-primary/5 border border-primary/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-4 mb-4">
              <span className="text-sm font-bold text-primary pl-2">
                {selectedTasks.size} task{selectedTasks.size > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBatchComplete}
                  className="px-4 py-2 bg-card text-foreground border border-border/50 rounded-lg text-xs font-bold hover:bg-muted transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 size={14} className="text-green-500" /> Mark All Done
                </button>
                <button
                  onClick={handleBatchDelete}
                  className="px-4 py-2 bg-card text-foreground border border-border/50 rounded-lg text-xs font-bold hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 transition-colors flex items-center gap-2"
                >
                  <Trash2 size={14} /> Delete Selected
                </button>
                <button
                  onClick={() => setSelectedTasks(new Set())}
                  className="p-2 text-muted-foreground hover:text-foreground transition-colors ml-2"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-card border-border/50 border rounded-2xl p-6">
        <div className="flex flex-col gap-2.5">
          {!isFiltering && reorderTasks ? (
            <Reorder.Group
              axis="y"
              values={filteredAndSortedTasks}
              onReorder={handleReorder}
              className="flex flex-col gap-2.5"
            >
              <AnimatePresence>
                {filteredAndSortedTasks.map((task) => (
                  <Reorder.Item key={task.id} value={task}>
                    {renderTaskItem(task)}
                  </Reorder.Item>
                ))}
              </AnimatePresence>
            </Reorder.Group>
          ) : (
            <div className="flex flex-col gap-2.5">
              <AnimatePresence>
                {filteredAndSortedTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {renderTaskItem(task)}
                  </motion.div>
                ))}
              </AnimatePresence>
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
              <p className="text-muted-foreground font-medium">No tasks yet. Add your first one!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(ToDoList);
