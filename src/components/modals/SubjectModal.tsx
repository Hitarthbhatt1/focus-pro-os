import React from 'react';
import { Check, BookOpen, Link as LinkIcon } from 'lucide-react';
import Modal from '../Modal';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  addSubject: (name: string, resourceLink: string) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

export const SubjectModal: React.FC<SubjectModalProps> = ({ isOpen, onClose, addSubject }) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Add New Subject"
    >
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        addSubject(formData.get('name') as string, formData.get('resourceLink') as string);
        onClose();
      }} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <BookOpen size={12} /> Subject Name
          </Label>
          <Input 
            name="name"
            required
            autoFocus
            placeholder="e.g. Physics"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <LinkIcon size={12} /> Resource Link (Optional)
          </Label>
          <Input 
            name="resourceLink"
            type="url"
            placeholder="https://drive.google.com/..."
            className="h-11 rounded-xl"
          />
        </div>
        <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg gap-2 shadow-xl mt-4">
          <Check size={20} /> Add Subject
        </Button>
      </form>
    </Modal>
  );
};
