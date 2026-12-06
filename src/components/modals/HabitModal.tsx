import React, { useState, useEffect } from 'react';
import Modal from '../Modal';
import { Habit } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Target, Flame, Palette } from 'lucide-react';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (title: string, goal: number, icon: string, color: string) => void;
  onEdit: (id: string, title: string, goal: number, icon: string, color: string) => void;
  editingHabit: Habit | null;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

export const HabitModal: React.FC<HabitModalProps> = ({
  isOpen,
  onClose,
  onAdd,
  onEdit,
  editingHabit,
}) => {
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState(1);
  const [icon, setIcon] = useState('🔥');
  const [color, setColor] = useState('#22c55e');

  useEffect(() => {
    if (editingHabit) {
      setTitle(editingHabit.title);
      setGoal(editingHabit.goal);
      setIcon(editingHabit.icon);
      setColor(editingHabit.color);
    } else {
      setTitle('');
      setGoal(1);
      setIcon('🔥');
      setColor('#22c55e');
    }
  }, [editingHabit, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingHabit) {
      onEdit(editingHabit.id, title, goal, icon, color);
    } else {
      onAdd(title, goal, icon, color);
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingHabit ? "Edit Habit" : "Add New Habit"}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Target size={12} /> Habit Name
          </Label>
          <Input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Read for 30 mins"
            className="h-11 rounded-xl"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Target size={12} /> Daily Goal
            </Label>
            <Input
              type="number"
              min="1"
              value={goal}
              onChange={(e) => setGoal(parseInt(e.target.value))}
              className="h-11 rounded-xl"
              required
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Flame size={12} /> Icon
            </Label>
            <Input
              type="text"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="e.g., 🔥"
              className="h-11 rounded-xl"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Palette size={12} /> Color
          </Label>
          <div className="flex items-center gap-4">
            <Input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-12 w-20 p-1 rounded-xl cursor-pointer"
            />
            <Input 
              type="text"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-12 flex-1 rounded-xl font-mono"
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-12 rounded-xl font-bold text-lg gap-2 shadow-xl mt-4"
        >
          {editingHabit ? "Save Changes" : "Create Habit"}
        </Button>
      </form>
    </Modal>
  );
};
