import React, { useState } from 'react';
import { Check, BookOpen, ClipboardList, Target, Percent } from 'lucide-react';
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

interface GradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  addGrade: (grade: { subjectId: string; name: string; score: number; maxScore: number; weight: number }) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

export const GradeModal: React.FC<GradeModalProps> = ({ isOpen, onClose, subjects, addGrade }) => {
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id || "");

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Add New Grade"
    >
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        addGrade({
          subjectId,
          name: formData.get('name') as string,
          score: Number(formData.get('score')),
          maxScore: Number(formData.get('maxScore')),
          weight: Number(formData.get('weight'))
        });
        onClose();
      }} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <BookOpen size={12} /> Subject
          </Label>
          <Select value={subjectId} onValueChange={setSubjectId}>
            <SelectTrigger className="h-11 rounded-xl">
              <SelectValue placeholder="Select subject" />
            </SelectTrigger>
            <SelectContent>
              {subjects.map(s => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <ClipboardList size={12} /> Assessment Name
          </Label>
          <Input 
            name="name"
            required
            placeholder="e.g. Midterm Exam"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Target size={12} /> Score
            </Label>
            <Input 
              name="score"
              type="number"
              required
              placeholder="85"
              className="h-11 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Target size={12} /> Max Score
            </Label>
            <Input 
              name="maxScore"
              type="number"
              required
              placeholder="100"
              className="h-11 rounded-xl"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Percent size={12} /> Weight (%)
          </Label>
          <Input 
            name="weight"
            type="number"
            required
            placeholder="20"
            className="h-11 rounded-xl"
          />
        </div>
        <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg gap-2 shadow-xl mt-4">
          <Check size={20} /> Save Grade
        </Button>
      </form>
    </Modal>
  );
};
