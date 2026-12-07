import React, { useState } from 'react';
import {
  Check,
  Calendar as CalendarIcon,
  Flag,
  ListTodo,
  Clock,
  Tag,
  Plus,
  Trash2,
  Sparkles,
  CheckSquare,
  Square
} from 'lucide-react';
import Modal from '../Modal';
import { TaskStatus, TaskPriority } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { cn } from '../../lib/utils';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  addTask: (
    title: string,
    status: TaskStatus,
    priority: TaskPriority,
    dueDate: string,
    estimatedDuration?: number,
    subtasks?: { id: string; title: string; completed: boolean }[],
    category?: 'Personal' | 'Academic' | 'Finance' | 'Other'
  ) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const PRIORITY_STYLES: Record<
  TaskPriority,
  { label: string; badge: string; activeRing: string; dot: string }
> = {
  High: {
    label: 'High Priority',
    badge: 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20',
    activeRing: 'border-rose-500 bg-rose-500/20 text-rose-600 dark:text-rose-300 ring-2 ring-rose-500/30',
    dot: 'bg-rose-500'
  },
  Medium: {
    label: 'Medium Priority',
    badge: 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20',
    activeRing: 'border-amber-500 bg-amber-500/20 text-amber-600 dark:text-amber-300 ring-2 ring-amber-500/30',
    dot: 'bg-amber-500'
  },
  Low: {
    label: 'Low Priority',
    badge: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20',
    activeRing: 'border-emerald-500 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 ring-2 ring-emerald-500/30',
    dot: 'bg-emerald-500'
  }
};

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, addTask }) => {
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(new Date().getDate().toString());
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString());
  const [status, setStatus] = useState<TaskStatus>('Not started');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [category, setCategory] = useState<'Personal' | 'Academic' | 'Finance' | 'Other'>('Academic');
  const [duration, setDuration] = useState('');
  const [subtasks, setSubtasks] = useState<{ id: string; title: string; completed: boolean }[]>([]);
  const [newSubtask, setNewSubtask] = useState('');

  const handleAddSubtask = () => {
    if (newSubtask.trim()) {
      setSubtasks((prev) => [
        ...prev,
        {
          id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title: newSubtask.trim(),
          completed: false
        }
      ]);
      setNewSubtask('');
    }
  };

  const toggleSubtask = (id: string) => {
    setSubtasks((prev) => prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)));
  };

  const removeSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAutoBreakdown = () => {
    const baseTopic = title.trim() || 'Study Session';
    const generated = [
      `Review core concepts & notes for ${baseTopic}`,
      `Complete practice exercises / draft outline`,
      `Run active-recall self-check & finalize`
    ].map((t, idx) => ({
      id: `sub_${Date.now()}_${idx}`,
      title: t,
      completed: false
    }));
    setSubtasks((prev) => [...prev, ...generated]);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return;

    const year = new Date().getFullYear();
    const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;

    // Include any typed subtask that wasn't explicitly added yet
    const finalSubtasks = newSubtask.trim()
      ? [
          ...subtasks,
          {
            id: `sub_${Date.now()}`,
            title: newSubtask.trim(),
            completed: false
          }
        ]
      : subtasks;

    addTask(
      title.trim(),
      status,
      priority,
      formattedDate,
      duration ? parseInt(duration, 10) : undefined,
      finalSubtasks,
      category
    );

    setTitle('');
    setNewSubtask('');
    setSubtasks([]);
    setDuration('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Task">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <ListTodo size={12} /> Task Title
          </Label>
          <Input
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
            placeholder="e.g. Study for Biology Midterm"
            className="h-11 rounded-xl"
          />
        </div>

        {/* Color-Coded Priority Selector */}
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Flag size={12} /> Priority Level
          </Label>
          <div className="grid grid-cols-3 gap-2.5">
            {(['High', 'Medium', 'Low'] as TaskPriority[]).map((level) => {
              const style = PRIORITY_STYLES[level];
              const isSelected = priority === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriority(level)}
                  className={cn(
                    'h-10 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 transition-all',
                    isSelected ? style.activeRing : style.badge
                  )}
                >
                  <span className={cn('w-2 h-2 rounded-full', style.dot)} />
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <CalendarIcon size={12} /> Day
            </Label>
            <Input
              type="number"
              min="1"
              max="31"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <CalendarIcon size={12} /> Month
            </Label>
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {new Date(0, i).toLocaleString('en-US', { month: 'long' })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
              <Flag size={12} /> Status
            </Label>
            <Select value={status} onValueChange={(val: TaskStatus) => setStatus(val)}>
              <SelectTrigger className="h-10 rounded-xl text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Not started">Not started</SelectItem>
                <SelectItem value="In progress">In progress</SelectItem>
                <SelectItem value="Urgent">Urgent</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
              <Tag size={12} /> Category
            </Label>
            <Select value={category} onValueChange={(val: any) => setCategory(val)}>
              <SelectTrigger className="h-10 rounded-xl text-xs">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Academic">Academic</SelectItem>
                <SelectItem value="Personal">Personal</SelectItem>
                <SelectItem value="Finance">Finance</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
              <Clock size={12} /> Duration
            </Label>
            <Input
              type="number"
              min="1"
              placeholder="mins"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="h-10 rounded-xl text-xs"
            />
          </div>
        </div>

        {/* Nested Subtasks Builder */}
        <div className="space-y-2.5 pt-1 border-t border-border/50">
          <div className="flex items-center justify-between">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <ListTodo size={12} /> Nested Subtasks ({subtasks.length})
            </Label>
            <button
              type="button"
              onClick={handleAutoBreakdown}
              className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1"
            >
              <Sparkles size={12} /> Auto-generate 3 steps
            </button>
          </div>

          <div className="flex gap-2">
            <Input
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder="Add a nested step or checklist item..."
              className="h-10 rounded-xl flex-1 text-xs"
            />
            <Button
              type="button"
              onClick={handleAddSubtask}
              variant="outline"
              className="h-10 px-3.5 rounded-xl font-bold text-xs gap-1"
            >
              <Plus size={14} /> Add
            </Button>
          </div>

          {subtasks.length > 0 && (
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 custom-scrollbar mt-2">
              {subtasks.map((sub, index) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-2 bg-muted/40 px-3 py-2 rounded-xl border border-border/60 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => toggleSubtask(sub.id)}
                    className="flex items-center gap-2 text-left flex-1 min-w-0"
                  >
                    {sub.completed ? (
                      <CheckSquare size={15} className="text-emerald-500 shrink-0" />
                    ) : (
                      <Square size={15} className="text-muted-foreground shrink-0" />
                    )}
                    <span
                      className={cn(
                        'truncate font-medium',
                        sub.completed && 'line-through text-muted-foreground'
                      )}
                    >
                      {index + 1}. {sub.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSubtask(sub.id)}
                    className="text-muted-foreground hover:text-rose-500 p-1 rounded-md transition-colors shrink-0"
                    title="Remove subtask"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Button type="submit" className="w-full h-12 rounded-xl font-bold text-base gap-2 shadow-xl mt-2">
          <Check size={18} /> Create Task
        </Button>
      </form>
    </Modal>
  );
};
