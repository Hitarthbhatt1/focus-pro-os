import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Briefcase, Plus, Search, Calendar, Link as LinkIcon, 
  Trash2, ChevronRight, Building2, CheckCircle2, XCircle, 
  Clock, AlertCircle, MapPin, Tag
} from 'lucide-react';
import { PlacementApplication, ApplicationStatus } from '../types';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface PlacementTrackerProps {
  applications: PlacementApplication[];
  onAddApplication: (app: Omit<PlacementApplication, 'id'>) => void;
  onDeleteApplication: (id: string) => void;
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const statusColors: Record<ApplicationStatus, string> = {
  'Interested': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Applied': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  'Interviewing': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'Offer': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  'Rejected': 'bg-red-500/10 text-red-500 border-red-500/20',
  'Accepted': 'bg-green-500 text-white border-green-600',
};

const PlacementTracker = ({ 
  applications, 
  onAddApplication,
  onDeleteApplication,
  onUpdateStatus,
  theme = 'dark', 
  accentColor = 'blue' 
}: PlacementTrackerProps) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'All'>('All');
  
  const [newApp, setNewApp] = useState<Omit<PlacementApplication, 'id'>>({
    company: '',
    role: '',
    status: 'Interested',
    notes: '',
  });

  const handleAddApplication = () => {
    if (!newApp.company || !newApp.role) {
      toast.error("Please fill in company and role");
      return;
    }
    onAddApplication(newApp);
    setNewApp({ company: '', role: '', status: 'Interested', notes: '' });
    setIsAddOpen(false);
    toast.success("Application added!");
  };

  const deleteApp = (id: string) => {
    onDeleteApplication(id);
    toast.info("Application removed");
  };

  const updateStatus = (id: string, status: ApplicationStatus) => {
    onUpdateStatus(id, status);
    toast.success(`Status updated to ${status}`);
  };

  const filteredApps = applications.filter(app => {
    const matchesSearch = app.company.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         app.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'All' || app.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className={cn("p-3 rounded-2xl", "bg-secondary text-blue-500 shadow-sm")}>
              <Briefcase size={32} />
            </div>
            <h2 className="text-4xl font-black tracking-tighter uppercase italic">Placements</h2>
          </div>
          <p className="text-muted-foreground font-medium text-sm tracking-tight ml-1">
            Track your internship and job applications in one place.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search companies..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className={cn(
                "h-11 pl-10 pr-4 rounded-xl border-border/40 bg-card/40 backdrop-blur-md outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm font-medium w-64",
              )}
            />
          </div>
          <button 
            onClick={() => setIsAddOpen(true)}
            className="h-11 flex items-center gap-2 bg-primary text-primary-foreground px-6 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:scale-105 transition-transform"
          >
            <Plus size={16} /> Add New
          </button>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 mb-4">
        {['All', 'Interested', 'Applied', 'Interviewing', 'Offer', 'Rejected', 'Accepted'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s as any)}
            className={cn(
              "px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border",
              filterStatus === s 
                ? "bg-primary text-primary-foreground border-primary" 
                : "bg-secondary/50 text-muted-foreground border-border/50 hover:bg-secondary"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredApps.map((app) => (
            <motion.div
              layout
              key={app.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={cn(
                "group p-6 rounded-[2rem] border transition-all hover:shadow-2xl relative overflow-hidden",
                "bg-card/40 border-border/40 shadow-sm"
              )}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-primary/10 transition-colors" />
              
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={cn(
                  "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border",
                  statusColors[app.status]
                )}>
                  {app.status}
                </div>
                <button onClick={() => deleteApp(app.id)} className="text-muted-foreground hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-1 mb-6 relative z-10">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest leading-none">{app.company}</span>
                </div>
                <h3 className="text-xl font-black tracking-tight">{app.role}</h3>
              </div>

              <div className="space-y-3 relative z-10">
                {app.deadline && (
                  <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
                      <Clock size={14} />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-widest text-red-500/60 leading-none mb-0.5">Deadline</p>
                      <p>{new Date(app.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>
                )}
                
                {app.link && (
                  <a href={app.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-xs text-muted-foreground font-medium hover:text-primary transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <LinkIcon size={14} />
                    </div>
                    <span>View Posting</span>
                  </a>
                )}

                <div className="pt-4 mt-4 border-t border-border/20">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Update Status</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['Interviewing', 'Offer', 'Rejected', 'Accepted'].map((s) => (
                      <button
                        key={s}
                        onClick={() => updateStatus(app.id, s as ApplicationStatus)}
                        className={cn(
                          "py-2 rounded-lg text-[8px] font-black uppercase tracking-tighter transition-all border",
                          app.status === s 
                            ? "bg-primary text-primary-foreground border-primary" 
                            : "bg-muted/30 border-transparent hover:border-muted-foreground/30"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add Modal Placeholder (integrated logic) */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background/80 sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={cn("w-full max-w-lg p-8 rounded-[3rem] border shadow-2xl relative overflow-hidden", "bg-card border-border/50")}
            >
              <button 
                onClick={() => setIsAddOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-muted transition-colors opacity-50"
              >
                <XCircle size={24} />
              </button>

              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Briefcase size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black tracking-tighter uppercase italic">Track Opportunity</h3>
                  <p className="text-xs text-muted-foreground font-bold tracking-widest uppercase">Add new application details</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Company Name</label>
                  <input 
                    type="text" 
                    value={newApp.company}
                    onChange={e => setNewApp({ ...newApp, company: e.target.value })}
                    className="w-full h-14 rounded-2xl bg-muted/50 border border-transparent px-5 text-sm font-bold focus:border-primary/50 outline-none transition-all placeholder:opacity-50"
                    placeholder="e.g. Google, Stripe, etc."
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Position / Role</label>
                  <input 
                    type="text" 
                    value={newApp.role}
                    onChange={e => setNewApp({ ...newApp, role: e.target.value })}
                    className="w-full h-14 rounded-2xl bg-muted/50 border border-transparent px-5 text-sm font-bold focus:border-primary/50 outline-none transition-all placeholder:opacity-50"
                    placeholder="e.g. Software Engineer Intern"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Deadline</label>
                    <input 
                      type="date" 
                      value={newApp.deadline}
                      onChange={e => setNewApp({ ...newApp, deadline: e.target.value })}
                      className="w-full h-14 rounded-2xl bg-muted/50 border border-transparent px-5 text-sm font-bold focus:border-primary/50 outline-none transition-all block"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Initial Status</label>
                    <select 
                      value={newApp.status}
                      onChange={e => setNewApp({ ...newApp, status: e.target.value as ApplicationStatus })}
                      className="w-full h-14 rounded-2xl bg-muted/50 border border-transparent px-5 text-sm font-bold focus:border-primary/50 outline-none transition-all appearance-none cursor-pointer"
                    >
                      <option value="Interested">Interested</option>
                      <option value="Applied">Applied</option>
                      <option value="Interviewing">Interviewing</option>
                    </select>
                  </div>
                </div>

                <Button 
                  onClick={handleAddApplication}
                  className="w-full h-14 rounded-2xl bg-primary text-primary-foreground font-black uppercase tracking-widest italic"
                >
                  Save Opportunity
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Button = ({ className, children, ...props }: any) => (
  <button 
    className={cn(
      "h-12 rounded-xl px-6 font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]",
      className
    )}
    {...props}
  >
    {children}
  </button>
);

export default PlacementTracker;
