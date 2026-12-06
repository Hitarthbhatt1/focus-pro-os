import React, { useState } from 'react';
import { Upload, FileText, Loader2, CheckCircle2, AlertTriangle, Calendar, Plus, BookOpen, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { analyzeSyllabus } from '../services/geminiService';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

interface SyllabusResult {
  assignments: { title: string, dueDate: string, weight?: number }[];
  exams: { title: string, date: string, weight?: number }[];
  schedule: { week: string, topic: string }[];
}

export default function SyllabusAnalyzer({ 
  onAddAssignment, 
  onAddExam, 
  subjects 
}: { 
  onAddAssignment: (a: any) => void, 
  onAddExam: (title: string, subjectId: string, date: string) => void,
  subjects: any[]
}) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<SyllabusResult | null>(null);
  const [text, setText] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');

  const handleAnalyze = async () => {
    if (!text.trim()) return toast.error("Please paste syllabus text or upload an image.");
    if (!selectedSubjectId) return toast.error("Please select a subject first.");

    setIsAnalyzing(true);
    try {
      const data = await analyzeSyllabus({ text });
      if (data) {
        setResult(data);
        toast.success("Syllabus analyzed successfully!");
      }
    } catch (e) {
      toast.error("Failed to analyze syllabus.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImport = () => {
    if (!result) return;
    
    result.assignments.forEach(a => {
      onAddAssignment({
        title: a.title,
        subjectId: selectedSubjectId,
        dueDate: a.dueDate,
        type: 'Homework',
        status: 'Not started',
        priority: 'Medium'
      });
    });

    result.exams.forEach(e => {
      onAddExam(e.title, selectedSubjectId, e.date);
    });

    toast.success(`Imported ${result.assignments.length} assignments and ${result.exams.length} exams!`);
    setResult(null);
    setText('');
  };

  return (
    <Card className="border-2 border-primary/20 shadow-xl overflow-hidden bg-background/50 backdrop-blur-xl">
      <CardHeader className="bg-primary/5">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-lg text-primary-foreground">
            <BookOpen size={20} />
          </div>
          <div>
            <CardTitle>Syllabus Intelligence</CardTitle>
            <CardDescription>Extract deadlines and topics automatically from syllabus text</CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">1. Select Subject</label>
            <select 
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full bg-muted/50 border border-border p-2.5 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
            >
              <option value="">Choose a subject...</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">2. Paste Syllabus Content</label>
            <textarea 
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste text from your syllabus (deadlines, exam dates, etc.)..."
              className="w-full h-40 bg-muted/50 border border-border p-3 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none transition-all resize-none font-mono"
            />
          </div>

          <Button 
            onClick={handleAnalyze} 
            disabled={isAnalyzing || !selectedSubjectId} 
            className="w-full h-12 rounded-xl text-sm font-bold shadow-lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing with AI...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Analyze Syllabus
              </>
            )}
          </Button>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              className="mt-8 space-y-6 pt-6 border-t border-border"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10">
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 mb-4 flex items-center gap-2">
                    <CheckCircle2 size={14} />
                    Assignments Found ({result.assignments.length})
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {result.assignments.map((a, i) => (
                      <div key={i} className="text-xs p-2.5 rounded-lg bg-background/50 border border-border flex justify-between items-center group hover:border-indigo-500/30 transition-all">
                        <span className="font-bold truncate mr-2">{a.title}</span>
                        <span className="text-[10px] font-mono text-muted-foreground whitespace-nowrap bg-muted px-1.5 py-0.5 rounded">{a.dueDate}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10">
                  <h4 className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-4 flex items-center gap-2">
                    <Calendar size={14} />
                    Exams Found ({result.exams.length})
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {result.exams.map((e, i) => (
                      <div key={i} className="text-xs p-2.5 rounded-lg bg-background/50 border border-border flex justify-between items-center group hover:border-amber-500/30 transition-all">
                        <span className="font-bold truncate mr-2">{e.title}</span>
                        <span className="text-[10px] font-mono text-primary whitespace-nowrap bg-primary/10 px-1.5 py-0.5 rounded">{e.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                 <h4 className="text-xs font-black uppercase tracking-[0.2em] text-emerald-500 mb-4 flex items-center gap-2">
                    <Plus size={14} />
                    Schedule Preview
                  </h4>
                  <div className="space-y-2">
                    {result.schedule.slice(0, 3).map((s, i) => (
                      <div key={i} className="text-xs p-2 rounded-lg bg-background/50 border border-border flex gap-3">
                        <span className="font-black text-emerald-500 min-w-[3rem]">{s.week}</span>
                        <span className="text-muted-foreground">{s.topic}</span>
                      </div>
                    ))}
                    {result.schedule.length > 3 && (
                      <p className="text-[10px] text-center text-muted-foreground italic">+{result.schedule.length - 3} more weeks extracted</p>
                    )}
                  </div>
              </div>

              <Button onClick={handleImport} variant="default" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-black h-12 shadow-xl shadow-primary/20">
                IMPORT ALL INTO ACADEMIC PLANNER
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

