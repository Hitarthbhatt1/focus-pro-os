import React from 'react';
import { Check } from 'lucide-react';
import Modal from '../Modal';
import { Subject } from '../../types';

interface EditSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingSubject: Subject | null;
  updateSubject: (id: string, name: string, resourceLink: string, certificate?: string) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

export const EditSubjectModal: React.FC<EditSubjectModalProps> = ({ isOpen, onClose, editingSubject, updateSubject, theme = 'dark', accentColor = 'green' }) => {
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
      title="Edit Course"
      theme={theme}
    >
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        if (editingSubject) {
          updateSubject(editingSubject.id, formData.get('name') as string, formData.get('resourceLink') as string, formData.get('certificate') as string);
        }
        onClose();
      }} className="flex flex-col gap-4">
        
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Course Name</label>
          <input 
            name="name"
            required
            autoFocus
            defaultValue={editingSubject?.name}
            className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground ${accentFocusBorderColors[accentColor as keyof typeof accentFocusBorderColors]}` : `bg-background border-border/50 text-foreground ${accentFocusBorderColorsLight[accentColor as keyof typeof accentFocusBorderColorsLight]}`} border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all`}
          />
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Resource Link (Optional)</label>
          <input 
            name="resourceLink"
            type="url"
            defaultValue={editingSubject?.resourceLink}
            placeholder="https://drive.google.com/..."
            className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground ${accentFocusBorderColors[accentColor as keyof typeof accentFocusBorderColors]}` : `bg-background border-border/50 text-foreground ${accentFocusBorderColorsLight[accentColor as keyof typeof accentFocusBorderColorsLight]}`} border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all`}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Certificate URL (Optional)</label>
          <input 
            name="certificate"
            type="url"
            defaultValue={editingSubject?.certificate}
            placeholder="https://credential.net/..."
            className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground ${accentFocusBorderColors[accentColor as keyof typeof accentFocusBorderColors]}` : `bg-background border-border/50 text-foreground ${accentFocusBorderColorsLight[accentColor as keyof typeof accentFocusBorderColorsLight]}`} border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all`}
          />
        </div>
        
        <button type="submit" className={`mt-4 ${accentColors[accentColor as keyof typeof accentColors]} text-white font-bold py-3 rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2`}>
          <Check size={18} /> Update Course
        </button>
      </form>
    </Modal>
  );
};
