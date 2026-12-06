import React, { useState } from 'react';
import { Check, ClipboardList, BookOpen, Calendar as CalendarIcon, Flag, Tag } from 'lucide-react';
import Modal from '../Modal';
import { Assignment, Subject, AssignmentType } from '../../types';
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

interface AssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  addAssignment: (assignment: Omit<Assignment, 'id'>) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const ASSIGNMENT_TYPES: AssignmentType[] = ['Lab Report', 'Essay', 'Presentation', 'Group Assignment', 'Homework', 'Quiz', 'Other'];

export const AssignmentModal: React.FC<AssignmentModalProps> = ({ isOpen, onClose, subjects, addAssignment }) => {
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id || "");
  const [type, setType] = useState<AssignmentType>(ASSIGNMENT_TYPES[0]);
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Add New Assignment"
    >
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        addAssignment({
          title: formData.get('title') as string, 
          subjectId, 
          dueDate: formData.get('dueDate') as string,
          type,
          priority,
          status: 'Not started'
        });
        onClose();
      }} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <ClipboardList size={12} /> Assignment Title
          </Label>
          <Input 
            name="title"
            required
            autoFocus
            placeholder="e.g. Lab Report 1"
            className="h-11 rounded-xl"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <BookOpen size={12} /> Subject
            </Label>
            <Select value={subjectId} onValueChange={setSubjectId}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select subject" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <CalendarIcon size={12} /> Due Date
            </Label>
            <Input 
              name="dueDate"
              type="date"
              required
              className="h-11 rounded-xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Tag size={12} /> Assignment Type
            </Label>
            <Select value={type} onValueChange={(val: AssignmentType) => setType(val)}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {ASSIGNMENT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Flag size={12} /> Priority
            </Label>
            <Select value={priority} onValueChange={(val: 'Low' | 'Medium' | 'High') => setPriority(val)}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg gap-2 shadow-xl mt-4">
          <Check size={20} /> Create Assignment
        </Button>
      </form>
    </Modal>
  );
};
