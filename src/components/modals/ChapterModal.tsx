import React from 'react';
import { Check } from 'lucide-react';
import Modal from '../Modal';

interface ChapterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSubjectId: string | null;
  addChapter: (subjectId: string, name: string) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

export const ChapterModal: React.FC<ChapterModalProps> = ({ isOpen, onClose, selectedSubjectId, addChapter, theme = 'dark', accentColor = 'green' }) => {
  const accentColors = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500'
  };

  const accentFocusBorderColors = {
    green: 'focus:border-green-500/50',
    blue: 'focus:border-blue-500/50',
    purple: 'focus:border-purple-500/50',
    red: 'focus:border-red-500/50',
    orange: 'focus:border-orange-500/50'
  };

  const accentFocusBorderColorsLight = {
    green: 'focus:border-green-500',
    blue: 'focus:border-blue-500',
    purple: 'focus:border-purple-500',
    red: 'focus:border-red-500',
    orange: 'focus:border-orange-500'
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Add New Chapter"
      theme={theme}
    >
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        if (selectedSubjectId) {
          addChapter(selectedSubjectId, formData.get('name') as string);
        }
        onClose();
      }} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Chapter Name</label>
          <input 
            name="name"
            required
            autoFocus
            placeholder="e.g. Quantum Mechanics"
            className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground ${accentFocusBorderColors[accentColor as keyof typeof accentFocusBorderColors]}` : `bg-background border-border/50 text-foreground ${accentFocusBorderColorsLight[accentColor as keyof typeof accentFocusBorderColorsLight]}`} border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all`}
          />
        </div>
        <button type="submit" className={`mt-4 ${accentColors[accentColor as keyof typeof accentColors]} text-white font-bold py-3 rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2`}>
          <Check size={18} /> Add Chapter
        </button>
      </form>
    </Modal>
  );
};
