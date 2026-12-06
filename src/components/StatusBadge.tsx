import React from 'react';
import { TaskStatus } from '../types';

interface StatusBadgeProps {
  status: TaskStatus;
  onClick?: () => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const StatusBadge = ({ status, onClick, theme = 'dark', accentColor = 'green' }: StatusBadgeProps) => {
  const styles = {
    'Not started': 'text-foreground bg-card',
    'In progress': 'text-foreground bg-card',
    'Urgent': 'text-foreground bg-card',
    'Completed': 'text-foreground bg-card',
  };
  
  return (
    <span 
      onClick={onClick}
      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border cursor-pointer hover:opacity-80 transition-opacity ${styles[status]}`}
    >
      {status}
    </span>
  );
};

export default React.memo(StatusBadge);
