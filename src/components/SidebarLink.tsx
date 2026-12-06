import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface SidebarLinkProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  onClick: () => void;
  badge?: number | string;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const SidebarLink = ({ icon: Icon, label, active = false, onClick, badge }: SidebarLinkProps) => {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "group flex items-center gap-3 px-4 py-3 rounded-2xl cursor-pointer transition-all duration-200 relative mb-1",
        active 
          ? "text-primary-foreground font-bold" 
          : "text-muted-foreground hover:bg-muted/80 hover:text-foreground font-medium"
      )}
    >
      {active && (
        <motion.div
          layoutId="sidebarActiveBackground"
          className="absolute inset-0 bg-primary rounded-2xl shadow-md z-0"
          initial={false}
          transition={{ type: "spring", stiffness: 350, damping: 30 }}
        />
      )}
      
      <div className="relative z-10 flex items-center gap-3 w-full">
        <Icon size={18} className={cn("transition-transform group-hover:scale-110", active && "scale-110")} />
        <span className="text-sm tracking-tight grow">{label}</span>
        {badge !== undefined && (
          <span className={cn(
            "px-2 py-0.5 rounded-lg text-[10px] font-black min-w-[20px] text-center shadow-sm",
            active ? "bg-background text-foreground" : "bg-primary text-primary-foreground"
          )}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
};

export default React.memo(SidebarLink);
