import React, { useState } from 'react';
import { Check, Calendar as CalendarIcon, Flag, ListTodo, Clock, Tag } from 'lucide-react';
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
} from "../ui/select";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  addTask: (title: string, status: TaskStatus, priority: TaskPriority, dueDate: string, estimatedDuration?: number, subtasks?: {id: string, title: string, completed: boolean}[], category?: "Personal" | "Academic" | "Finance" | "Other") => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, addTask }) => {
  const [day, setDay] = useState(new Date().getDate().toString());
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString());
  const [status, setStatus] = useState<TaskStatus>("Not started");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [category, setCategory] = useState<"Personal" | "Academic" | "Finance" | "Other">("Academic");
  const [duration, setDuration] = useState('');
  const [subtasks, setSubtasks] = useState<{ id: string; title: string; completed: boolean }[]>([]);
  const [newSubtask, setNewSubtask] = useState('');

  const handleAddSubtask = () => {
    if (newSubtask.trim()) {
      setSubtasks([...subtasks, { id: Math.random().toString(), title: newSubtask.trim(), completed: false }]);
      setNewSubtask('');
    }
  };

  const removeSubtask = (id: string) => {
    setSubtasks(subtasks.filter(s => s.id !== id));
  };


  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Add New Task"
    >
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const year = new Date().getFullYear();
        const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        
        addTask(
          formData.get('title') as string, 
          status,
          priority,
          formattedDate,
          duration ? parseInt(duration) : undefined,
          subtasks,
          category
        );
        onClose();
        setSubtasks([]); // Reset after submission
      }} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <ListTodo size={12} /> Task Title
          </Label>
          <Input 
            name="title"
            required
            autoFocus
            placeholder="e.g. Study for Biology Exam"
            className="h-11 rounded-xl"
          />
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
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Flag size={12} /> Status
            </Label>
            <Select value={status} onValueChange={(val: TaskStatus) => setStatus(val)}>
              <SelectTrigger className="h-11 rounded-xl">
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
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Flag size={12} /> Priority
            </Label>
            <Select value={priority} onValueChange={(val: TaskPriority) => setPriority(val)}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Tag size={12} /> Category
            </Label>
            <Select value={category} onValueChange={(val: any) => setCategory(val)}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Personal">Personal</SelectItem>
                <SelectItem value="Academic">Academic</SelectItem>
                <SelectItem value="Finance">Finance</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Clock size={12} /> Est. Duration
            </Label>
            <Input 
              type="number"
              min="1"
              placeholder="mins"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="h-11 rounded-xl"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <ListTodo size={12} /> Subtasks
          </Label>
          <div className="flex gap-2">
            <Input 
              value={newSubtask}
              onChange={e => setNewSubtask(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder="Add a subtask..."
              className="h-10 rounded-lg flex-1"
            />
            <Button type="button" onClick={handleAddSubtask} variant="outline" className="h-10 px-4 rounded-lg">Add</Button>
          </div>
          {subtasks.length > 0 && (
            <div className="space-y-2 mt-3">
              {subtasks.map((sub, index) => (
                <div key={sub.id} className="flex items-center justify-between bg-muted/30 p-2 rounded-lg border border-border/50 text-sm">
                  <span>{index + 1}. {sub.title}</span>
                  <button type="button" onClick={() => removeSubtask(sub.id)} className="text-muted-foreground hover:text-red-500 font-black px-2">×</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg gap-2 shadow-xl mt-4">
          <Check size={20} /> Create Task
        </Button>
      </form>
    </Modal>
  );
};
