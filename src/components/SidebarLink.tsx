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
        "group flex items-center gap-2.5 px-3 py-2 rounded-xl cursor-pointer transition-all duration-150 relative mb-0.5",
        active
          ? "text-primary-foreground font-semibold"
          : "text-foreground/75 hover:bg-muted hover:text-foreground font-medium"
      )}
    >
      {active && (
        <motion.div
          layoutId="sidebarActiveBackground"
          className="absolute inset-0 bg-primary rounded-xl shadow-sm z-0"
          initial={false}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        />
      )}

      <div className="relative z-10 flex items-center gap-2.5 w-full min-w-0">
        <Icon size={16} className="shrink-0" />
        <span className="text-[13px] tracking-tight truncate flex-1">{label}</span>
        {badge !== undefined && (
          <span className={cn(
            "px-1.5 py-0.5 rounded-md text-[10px] font-bold min-w-[20px] text-center shrink-0 tabular-nums",
            active ? "bg-background/90 text-foreground" : "bg-muted text-foreground border border-border"
          )}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
};

export default React.memo(SidebarLink);
