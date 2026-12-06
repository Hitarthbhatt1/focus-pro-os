import React, { useState } from 'react';
import { Plus, FolderGit2, ExternalLink, Github, Trash2, Edit2, Play, CheckCircle2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Project } from '../types';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';

interface ProjectTrackerProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const ProjectTracker = ({ projects, setProjects, theme = 'dark', accentColor = 'green' }: ProjectTrackerProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'Planning' | 'In Progress' | 'Completed'>('Planning');
  const [githubLink, setGithubLink] = useState('');
  const [liveLink, setLiveLink] = useState('');
  const [tags, setTags] = useState('');
  const [progress, setProgress] = useState(0);

  const accentColors = {
    green: 'bg-emerald-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-rose-500',
    orange: 'bg-amber-500'
  };

  const openModal = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setTitle(project.title);
      setDescription(project.description);
      setStatus(project.status);
      setGithubLink(project.githubLink || '');
      setLiveLink(project.liveLink || '');
      setTags(project.tags.join(', '));
      setProgress(project.progress);
    } else {
      setEditingProject(null);
      setTitle('');
      setDescription('');
      setStatus('Planning');
      setGithubLink('');
      setLiveLink('');
      setTags('');
      setProgress(0);
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!title.trim()) return;

    const newProject: Project = {
      id: editingProject ? editingProject.id : Date.now().toString(),
      title,
      description,
      status,
      githubLink,
      liveLink,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      progress
    };

    if (editingProject) {
      setProjects(projects.map(p => p.id === newProject.id ? newProject : p));
    } else {
      setProjects([...projects, newProject]);
    }
    setIsModalOpen(false);
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  const statusConfig = {
    'Planning': { icon: Clock, color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
    'In Progress': { icon: Play, color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    'Completed': { icon: CheckCircle2, color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-3xl font-black text-foreground tracking-tight flex items-center gap-3">
            Project Portfolio <FolderGit2 className="text-blue-500" size={28} />
          </h3>
          <p className="text-muted-foreground text-sm font-medium">
            Manage your personal projects, side-hustles, and hackathons.
          </p>
        </div>
        <Button 
          onClick={() => openModal()}
          className={`w-full sm:w-auto font-bold rounded-2xl ${accentColors[accentColor as keyof typeof accentColors]} hover:opacity-90 text-white`}
        >
          <Plus size={18} className="mr-2" /> New Project
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AnimatePresence>
          {projects.map(project => {
            const StatusIcon = statusConfig[project.status].icon;
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-3xl h-full flex flex-col hover:border-primary/40 transition-all shadow-sm group">
                  <CardHeader className="pb-4 border-b border-border/40">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <CardTitle className="text-xl font-black tracking-tight mb-1">{project.title}</CardTitle>
                        <Badge variant="outline" className={`text-[10px] font-black uppercase tracking-wider border \${statusConfig[project.status].color}`}>
                          <StatusIcon size={10} className="mr-1" /> {project.status}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => openModal(project)} className="p-2 text-muted-foreground hover:text-primary transition-colors bg-muted/40 hover:bg-muted/80 rounded-xl">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => deleteProject(project.id)} className="p-2 text-muted-foreground hover:text-rose-500 transition-colors bg-muted/40 hover:bg-rose-500/10 rounded-xl">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 flex-1 flex flex-col">
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      {project.description || 'No description provided.'}
                    </p>
                    
                    {project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {project.tags.map((tag, i) => (
                          <Badge key={i} variant="secondary" className="text-[10px] font-bold uppercase rounded-lg bg-muted">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="mt-6 space-y-2">
                      <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 \${accentColors[accentColor as keyof typeof accentColors]}`} 
                          style={{ width: `\${project.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 mt-6 pt-4 border-t border-border/40">
                      {project.githubLink && (
                        <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors bg-muted/40 px-3 py-1.5 rounded-xl">
                          <Github size={14} /> Repository
                        </a>
                      )}
                      {project.liveLink && (
                        <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors bg-blue-500/10 px-3 py-1.5 rounded-xl">
                          <ExternalLink size={14} /> Live Demo
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {projects.length === 0 && (
          <div className="lg:col-span-2 text-center py-16 bg-card/40 border border-dashed border-border/60 rounded-3xl">
            <FolderGit2 size={42} className="mx-auto text-muted-foreground mb-3 opacity-30" />
            <p className="text-muted-foreground font-bold text-sm">No projects added yet.</p>
            <Button onClick={() => openModal()} variant="outline" className="mt-4 rounded-xl font-bold text-xs">
              <Plus size={14} className="mr-1.5" /> Add Your First Project
            </Button>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border/60 p-6 rounded-3xl w-full max-w-lg shadow-2xl relative"
          >
            <h3 className="text-xl font-black mb-6">{editingProject ? 'Edit Project' : 'New Project'}</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Project Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-muted/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                  placeholder="e.g., Personal Portfolio"
                />
              </div>
              
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Description</label>
                <textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-muted/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary resize-none h-24"
                  placeholder="What is this project about?"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Status</label>
                  <select 
                    value={status} 
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-muted/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary appearance-none"
                  >
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Progress (%)</label>
                  <input 
                    type="number" 
                    min="0" max="100"
                    value={progress} 
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full bg-muted/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">GitHub URL</label>
                  <input 
                    type="text" 
                    value={githubLink} 
                    onChange={(e) => setGithubLink(e.target.value)}
                    className="w-full bg-muted/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Live URL</label>
                  <input 
                    type="text" 
                    value={liveLink} 
                    onChange={(e) => setLiveLink(e.target.value)}
                    className="w-full bg-muted/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Tags (comma separated)</label>
                <input 
                  type="text" 
                  value={tags} 
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full bg-muted/30 border border-border/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary"
                  placeholder="React, TypeScript, Tailwind..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl font-bold">Cancel</Button>
              <Button onClick={handleSave} className={`rounded-xl font-bold \${accentColors[accentColor as keyof typeof accentColors]} text-white hover:opacity-90`}>
                Save Project
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default React.memo(ProjectTracker);
