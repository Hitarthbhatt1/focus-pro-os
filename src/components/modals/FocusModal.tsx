import React from 'react';
import { Check, Target } from 'lucide-react';
import Modal from '../Modal';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface FocusModalProps {
  isOpen: boolean;
  onClose: () => void;
  addFocusItem: (title: string) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

export const FocusModal: React.FC<FocusModalProps> = ({ isOpen, onClose, addFocusItem }) => {
  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Add Focus Item"
    >
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        addFocusItem(formData.get('title') as string);
        onClose();
      }} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Target size={12} /> Focus Goal
          </Label>
          <Input 
            name="title"
            required
            autoFocus
            placeholder="e.g. Read 2 chapters"
            className="h-11 rounded-xl"
          />
        </div>
        <Button type="submit" className="w-full h-12 rounded-xl font-bold text-lg gap-2 shadow-xl mt-4">
          <Check size={20} /> Add to Focus
        </Button>
      </form>
    </Modal>
  );
};
