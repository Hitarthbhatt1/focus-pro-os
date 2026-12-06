import React, { useState } from 'react';
import { Check, GraduationCap, BookOpen, Calendar as CalendarIcon } from 'lucide-react';
import Modal from '../Modal';
import { Subject } from '../../types';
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

interface ExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  addExam: (title: string, subjectId: string, date: string) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

export const ExamModal: React.FC<ExamModalProps> = ({ isOpen, onClose, subjects, addExam }) => {
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id || "");

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Add New Exam"
    >
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        addExam(
          formData.get('title') as string, 
          subjectId, 
          formData.get('date') as string
        );
        onClose();
      }} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <GraduationCap size={12} /> Exam Title
          </Label>
          <Input 
            name="title"
            required
            autoFocus
            placeholder="e.g. Final Exam"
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
              <CalendarIcon size={12} /> Date
            </Label>
            <Input 
              name="date"
              type="date"
              required
              className="h-11 rounded-xl"
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg gap-2 shadow-xl mt-4">
          <Check size={20} /> Create Exam
        </Button>
      </form>
    </Modal>
  );
};
