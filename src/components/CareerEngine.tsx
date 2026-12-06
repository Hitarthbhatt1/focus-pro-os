import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Briefcase, 
  Target, 
  Award, 
  Cpu, 
  TrendingUp, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  BookOpen,
  Code
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { CareerEngineService } from '../services/CareerEngineService';
import { StudySession, Task } from '../types';

interface CareerEngineProps {
  studySessions: StudySession[];
  tasks: Task[];
}

export default function CareerEngine({ studySessions, tasks }: CareerEngineProps) {
  const suggestedPaths = useMemo(() => CareerEngineService.suggestPaths(studySessions, tasks), [studySessions, tasks]);
  const opportunities = useMemo(() => CareerEngineService.findOpportunities(studySessions), [studySessions]);

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col gap-2">
         <h2 className="text-4xl font-black tracking-tighter flex items-center gap-3">
           Placement Engine <Briefcase className="text-primary" size={32} />
         </h2>
         <p className="text-muted-foreground font-medium italic">Mapping your academic intensity to market-ready careers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Suggested Paths */}
        <div className="lg:col-span-2 space-y-12">
           <div className="space-y-6">
              <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
                <Target size={24} className="text-primary" /> Career Path Matching
              </h3>
              {suggestedPaths.map((path, idx) => (
                <motion.div
                  key={path.id}
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ delay: idx * 0.1, type: "spring", stiffness: 450, damping: 25 }}
                >
                  <Card className="border-none bg-card/40 backdrop-blur-md overflow-hidden relative group hover:bg-card/60 transition-all">
                     <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                       <TrendingUp size={80} />
                     </div>
                     
                     <CardHeader className="pb-2">
                       <div className="flex justify-between items-start">
                          <Badge className="bg-primary/20 text-primary border-none text-[10px] uppercase font-black tracking-widest px-3">
                            {path.matchPercentage}% Skill Match
                          </Badge>
                          <div className="text-right">
                            <p className="text-[10px] font-black uppercase text-muted-foreground">Est. Salary</p>
                            <p className="text-sm font-bold text-emerald-500">{path.salaryRange}</p>
                          </div>
                       </div>
                       <CardTitle className="text-2xl font-black tracking-tight mt-2">{path.name}</CardTitle>
                       <CardDescription className="max-w-lg">{path.description}</CardDescription>
                     </CardHeader>

                     <CardContent className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-2">
                              <p className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1">
                                <Code size={12} /> Tech Stack Gaps
                              </p>
                              <div className="flex flex-wrap gap-2">
                                 {path.requiredSkills.map(skill => (
                                   <Badge key={skill} variant="secondary" className="bg-muted/50 rounded-lg text-[9px] font-bold">
                                     {skill}
                                   </Badge>
                                 ))}
                              </div>
                           </div>
                           <div className="space-y-2">
                              <p className="text-[10px] font-black uppercase text-muted-foreground flex items-center gap-1">
                                <Award size={12} /> Milestones
                              </p>
                              <ul className="space-y-1">
                                 {path.milestones.slice(0, 2).map(m => (
                                   <li key={m.id} className="flex items-center gap-2 text-xs">
                                      <div className={`w-2 h-2 rounded-full ${m.isCompleted ? 'bg-emerald-500' : 'bg-muted'}`} />
                                      <span className={m.isCompleted ? 'text-emerald-300' : 'text-muted-foreground'}>{m.title}</span>
                                   </li>
                                 ))}
                              </ul>
                           </div>
                        </div>

                        <div className="flex gap-4">
                           <Button className="flex-1 rounded-xl font-black uppercase tracking-widest text-[10px] h-11">
                             Review Roadmap
                           </Button>
                           <Button variant="outline" className="rounded-xl font-black uppercase tracking-widest text-[10px] h-11 px-6">
                             <ExternalLink size={16} />
                           </Button>
                        </div>
                     </CardContent>
                  </Card>
                </motion.div>
              ))}
           </div>

           {/* Opportunities Section */}
           <div className="space-y-6">
              <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
                <Sparkles size={24} className="text-primary" /> Active Opportunities
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {opportunities.map((opp, idx) => (
                   <Card key={opp.id} className="border-none bg-indigo-500/5 group hover:bg-indigo-500/10 transition-all border-l-4 border-l-indigo-400">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <Badge variant="secondary" className="text-[8px] font-black uppercase">{opp.type}</Badge>
                          <span className="text-[9px] font-black text-indigo-400 uppercase tracking-tighter italic">Deadline: {opp.deadline}</span>
                        </div>
                        <h4 className="font-black text-lg tracking-tight mb-1">{opp.title}</h4>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase mb-4">{opp.organization}</p>
                        
                        <div className="flex items-center justify-between mt-6">
                           <div className="text-emerald-500 font-bold text-xs">{opp.reward}</div>
                           <Button size="sm" className="bg-indigo-600 rounded-xl text-[9px] font-black px-4">Apply Now</Button>
                        </div>
                      </CardContent>
                   </Card>
                 ))}
              </div>
           </div>
        </div>

        {/* Career Stats Sidebar */}
        <div className="space-y-6">
           <Card className="border-none bg-primary/5 border-l-4 border-l-primary">
              <CardHeader>
                <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
                  <Cpu size={20} className="text-primary" /> Skill Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                 {[
                   { label: 'Problem Solving', val: 78, color: 'bg-emerald-500' },
                   { label: 'Technical Depth', val: 56, color: 'bg-indigo-500' },
                   { label: 'Architecture', val: 32, color: 'bg-amber-500' },
                   { label: 'Domain Knowledge', val: 88, color: 'bg-rose-500' },
                 ].map(skill => (
                   <div key={skill.label} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                         <span>{skill.label}</span>
                         <span>{skill.val}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted/30 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${skill.val}%` }}
                          className={`h-full ${skill.color}`} 
                        />
                      </div>
                   </div>
                 ))}
              </CardContent>
           </Card>

           <Card className="border-none bg-card border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles size={48} className="text-primary" />
              </div>
              <CardHeader>
                 <CardTitle className="text-sm font-black uppercase tracking-widest text-primary">Resume Strength</CardTitle>
              </CardHeader>
              <CardContent className="text-center py-6">
                 <div className="text-5xl font-black italic tracking-tighter mb-2">B+</div>
                 <p className="text-[10px] font-bold text-muted-foreground uppercase mb-6">Ready for Tier-2 firms</p>
                 <Button variant="outline" className="w-full text-[9px] font-black uppercase tracking-widest rounded-xl border-border/50 hover:bg-accent">
                   Optimize resume with AI
                 </Button>
              </CardContent>
           </Card>

           <Card className="border-none bg-muted/10">
              <CardHeader className="pb-2">
                 <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Market Pulse</CardTitle>
              </CardHeader>
              <CardContent>
                 <p className="text-xs italic leading-relaxed">
                   Demand for <span className="text-primary font-bold">Data Engineers</span> increased by 14% this month in your location. Consistent review of SQL is recommended.
                 </p>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
