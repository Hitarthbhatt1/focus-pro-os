import React, { useState, useRef } from 'react';
import {
  Plus,
  Trash2,
  X,
  Search,
  Tag,
  Clock,
  ChevronLeft,
  Save,
  Eye,
  Edit3,
  Sparkles,
  Loader2,
  BookOpen,
  ListTodo,
  Download,
  Mic,
  MicOff,
  FileText
} from 'lucide-react';
import { Note, FlashcardDeck, TaskPriority } from '../types';
import Markdown from 'react-markdown';
import { summarizeNote, extractTasksFromText, generatePracticeQuiz } from '../services/geminiService';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface NotesProps {
  notes: Note[];
  onAddNote: (note: Omit<Note, 'id'>) => void;
  onDeleteNote: (id: string) => void;
  onUpdateNote: (note: Note) => void;
  onAddTask?: (
    title: string,
    status: any,
    priority: TaskPriority,
    dueDate?: string,
    estimatedDuration?: number,
    subtasks?: any[],
    category?: string,
    subCategory?: string
  ) => void;
  onAddDeck?: (deck: Omit<FlashcardDeck, 'id'>) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const ACADEMIC_TEMPLATES: { id: string; label: string; title: string; tags: string[]; content: string }[] = [
  {
    id: 'cornell',
    label: 'Cornell Notes',
    title: 'Cornell Lecture Notes — [Topic]',
    tags: ['Cornell', 'Lecture'],
    content: `## 🎯 Core Lecture Objective
- **Course / Module:** 
- **Key Question:** What is the fundamental mechanism or theorem covered today?

---

### 🔑 Cues & Recall Questions (Left Column)
1. *Why does this property hold under boundary conditions?*
2. *How does Concept A differ from Concept B?*
3. *What is the time/space complexity or governing equation?*

---

### 📝 Detailed Lecture Notes (Right Column)
- **Main Principle:** 
- **Derivation / Steps:**
  1. Step one...
  2. Step two...
- **Concrete Example:** 

---

### 💡 2-Sentence Bottom Summary (In My Own Words)
> Summarize the entire lecture in two plain-language sentences for exam revision.`
  },
  {
    id: 'lab',
    label: 'Lab Report',
    title: 'Lab Experiment & Analysis — [Course]',
    tags: ['Lab', 'Experiment'],
    content: `## 🔬 Experiment Hypothesis & Setup
- **Objective:** 
- **Independent / Dependent Variables:** 

### 📊 Observations & Raw Data
| Trial | Input Parameter | Measured Output | Error % |
| :--- | :--- | :--- | :--- |
| 1 | 0.50 | 1.02 | 2.0% |
| 2 | 1.00 | 2.01 | 0.5% |

### 🧠 Error Analysis & Conclusion
- **Primary source of experimental variance:** 
- **Action items before lab submission:**
  - Verify error propagation formula
  - Plot residual graph`
  },
  {
    id: 'cheatsheet',
    label: 'Exam Formula Sheet',
    title: 'High-Yield Exam Formula & Invariant Sheet',
    tags: ['ExamPrep', 'Formulas'],
    content: `## ⚡ High-Yield Formulas & Invariants

### 1. Core Equations
- **Formula 1:** \`F = m * a\` — Use when mass is constant.
- **Formula 2:** \`E = h * f\` — Photon energy relation.

### 2. Common Exam Traps & Edge Cases
- ⚠️ **Watch out for:** Sign conventions and unit conversions (convert cm to m before substituting).
- ⚠️ **Boundary check:** Always test \`x = 0\` and \`x -> ∞\`.

### 3. Must-Practice Problems
- Complete Problem Set #4 Q3 and Q7 before Thursday.`
  }
];

const Notes: React.FC<NotesProps> = ({
  notes,
  onAddNote,
  onDeleteNote,
  onUpdateNote,
  onAddTask,
  onAddDeck,
  accentColor = 'green'
}) => {
  const [selectedNote, setSelectedNote] = useState<Note | null>(notes[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | 'All'>('All');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isExtractingTasks, setIsExtractingTasks] = useState(false);
  const [isGeneratingDeck, setIsGeneratingDeck] = useState(false);
  const [localContent, setLocalContent] = useState(notes[0]?.content || '');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagText, setNewTagText] = useState('');
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<any>(null);
  const prevNotesLengthRef = useRef(notes.length);

  // Auto-select newly created note
  React.useEffect(() => {
    if (notes.length > prevNotesLengthRef.current && notes[0]) {
      setSelectedNote(notes[0]);
      setLocalContent(notes[0].content);
    }
    prevNotesLengthRef.current = notes.length;
  }, [notes]);

  // Sync localContent when selectedNote ID changes
  React.useEffect(() => {
    if (selectedNote) {
      setLocalContent(selectedNote.content);
    } else {
      setLocalContent('');
    }
  }, [selectedNote?.id]);

  // Autosave every 2.5 seconds when content changes
  React.useEffect(() => {
    if (!selectedNote || localContent === selectedNote.content) return;

    const timeout = setTimeout(() => {
      const updated = { ...selectedNote, content: localContent, date: new Date().toISOString() };
      onUpdateNote(updated);
      setSelectedNote(updated);
    }, 2500);

    return () => clearTimeout(timeout);
  }, [localContent, selectedNote, onUpdateNote]);

  const folders = React.useMemo(() => {
    const uniqueFolders = Array.from(new Set(notes.map((n) => n.folderId).filter(Boolean))) as string[];
    return ['All', ...uniqueFolders];
  }, [notes]);

  const accentColors = {
    green: 'bg-green-500',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500'
  };

  const accentTextColors = {
    green: 'text-green-500',
    blue: 'text-blue-500',
    purple: 'text-purple-500',
    red: 'text-red-500',
    orange: 'text-orange-500'
  };

  const accentBorderColors = {
    green: 'border-green-500/20',
    blue: 'border-blue-500/20',
    purple: 'border-purple-500/20',
    red: 'border-red-500/20',
    orange: 'border-orange-500/20'
  };

  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFolder = selectedFolder === 'All' || note.folderId === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  const handleAddNote = () => {
    const newNote: Omit<Note, 'id'> = {
      title: 'New Lecture Note',
      content: '',
      date: new Date().toISOString(),
      tags: ['Lecture']
    };
    onAddNote(newNote);
  };

  const handleApplyTemplate = (tpl: (typeof ACADEMIC_TEMPLATES)[number]) => {
    if (!selectedNote) {
      onAddNote({
        title: tpl.title,
        content: tpl.content,
        date: new Date().toISOString(),
        tags: tpl.tags
      });
      toast.success(`Created new ${tpl.label} note!`);
      return;
    }

    const combinedContent = localContent.trim()
      ? `${localContent}\n\n---\n\n${tpl.content}`
      : tpl.content;
    const mergedTags = Array.from(new Set([...selectedNote.tags, ...tpl.tags]));
    setLocalContent(combinedContent);
    handleUpdateNote({
      title: selectedNote.title === 'New Lecture Note' ? tpl.title : selectedNote.title,
      content: combinedContent,
      tags: mergedTags
    });
    toast.success(`Inserted ${tpl.label} structure!`);
  };

  const handleUpdateNote = (updates: Partial<Note>) => {
    if (selectedNote) {
      const updatedNote = {
        ...selectedNote,
        content: localContent,
        ...updates,
        date: new Date().toISOString()
      };
      if (updates.content !== undefined) {
        setLocalContent(updates.content);
      }
      onUpdateNote(updatedNote);
      setSelectedNote(updatedNote);
    }
  };

  const handleManualSave = () => {
    if (!selectedNote) return;
    handleUpdateNote({ content: localContent });
    toast.success('Lecture note saved!');
  };

  const handleSummarize = async () => {
    const activeText = localContent.trim();
    if (!selectedNote || !activeText) {
      toast.error('Add some content before summarizing.');
      return;
    }

    setIsSummarizing(true);
    try {
      const summary = await summarizeNote(activeText);
      if (summary) {
        const newContent = `${activeText}\n\n---\n### ✨ AI Cornell Study Summary\n${summary}`;
        handleUpdateNote({ content: newContent });
        toast.success('AI Summary generated and appended to your note!');
      } else {
        toast.error('Failed to generate summary.');
      }
    } catch {
      toast.error('AI summarization is currently unavailable.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleExtractTasksFromNote = async () => {
    const activeText = localContent.trim();
    if (!selectedNote || !activeText) {
      toast.error('Write some note content first to extract tasks.');
      return;
    }
    if (!onAddTask) {
      toast.info('Task creation handler unavailable.');
      return;
    }

    setIsExtractingTasks(true);
    try {
      const extracted = await extractTasksFromText(activeText);
      const tasksToCreate = extracted.slice(0, 4);
      if (tasksToCreate.length === 0) {
        toast.info('No actionable tasks found in this note.');
        return;
      }
      tasksToCreate.forEach((t) => {
        onAddTask(
          t.title,
          'Not started',
          t.priority,
          undefined,
          t.estimatedDuration,
          [],
          'Academic',
          selectedNote.tags[0] || 'Lecture'
        );
      });
      toast.success(`Extracted ${tasksToCreate.length} action tasks to your To-Do List!`);
    } catch {
      toast.error('Could not extract tasks from note.');
    } finally {
      setIsExtractingTasks(false);
    }
  };

  const handleGenerateFlashcardsFromNote = async () => {
    const activeText = localContent.trim();
    if (!selectedNote || !activeText) {
      toast.error('Write some lecture notes first to generate flashcards.');
      return;
    }
    if (!onAddDeck) {
      toast.info('Flashcard deck handler unavailable.');
      return;
    }

    setIsGeneratingDeck(true);
    try {
      const topic = `${selectedNote.title}: ${activeText.slice(0, 280)}`;
      const questions = await generatePracticeQuiz(topic, 'Medium');
      const cards = questions.map((q, idx) => ({
        id: `fc_${Date.now()}_${idx}`,
        front: q.question,
        back: `${q.options[q.correctIndex]}\n\nWhy: ${q.explanation}`,
        level: 0,
        nextReview: Date.now()
      }));

      onAddDeck({
        name: `${selectedNote.title} (Note Deck)`,
        color: 'emerald',
        cards
      });
      toast.success(`Created Flashcard Deck "${selectedNote.title}" with ${cards.length} active-recall cards!`);
    } catch {
      toast.error('Failed to generate flashcards from note.');
    } finally {
      setIsGeneratingDeck(false);
    }
  };

  const handleExportMarkdown = () => {
    if (!selectedNote) return;
    const blob = new Blob([`# ${selectedNote.title}\n\n${localContent}`], {
      type: 'text/markdown;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(selectedNote.title || 'lecture-note').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported note as Markdown (.md)');
  };

  const toggleVoiceDictation = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.info('Voice dictation is not supported in this browser.');
      return;
    }
    if (isDictating && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsDictating(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setLocalContent((prev) => (prev ? `${prev}\n${transcript}` : transcript));
      }
      setIsDictating(false);
    };
    recognition.onerror = () => setIsDictating(false);
    recognition.onend = () => setIsDictating(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsDictating(true);
    toast.info('Listening... dictate into your lecture note.');
  };

  const getWordCount = (text: string) => {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  };

  const getReadingTime = (text: string) => {
    const words = getWordCount(text);
    return Math.max(1, Math.ceil(words / 200));
  };

  return (
    <div className="p-6 h-full flex flex-col relative z-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight font-serif italic mb-1">
            Lecture Notes Studio
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Cornell templates, AI study summaries, and 1-click flashcard & task extraction
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {ACADEMIC_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => handleApplyTemplate(tpl)}
              className="px-3 py-2 rounded-xl bg-card border border-border/60 hover:border-primary/40 text-xs font-bold text-muted-foreground hover:text-foreground transition-all flex items-center gap-1.5"
              title={`Insert ${tpl.label} template`}
            >
              <FileText size={13} className="text-primary" />
              + {tpl.label}
            </button>
          ))}
          <button
            onClick={handleAddNote}
            className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm"
          >
            <Plus size={16} />
            New Note
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Sidebar */}
        <div className={`w-full lg:w-80 flex flex-col gap-4 ${selectedNote ? 'hidden lg:flex' : 'flex'}`}>
          {/* Folders */}
          <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
            {folders.map((folder) => (
              <button
                key={folder}
                onClick={() => setSelectedFolder(folder)}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                  selectedFolder === folder
                    ? `${accentColors[accentColor as keyof typeof accentColors]} text-white border-transparent`
                    : 'bg-card border-border/50 text-muted-foreground'
                }`}
              >
                {folder}
              </button>
            ))}
          </div>

          <div className="relative bg-card border-border/50 border rounded-2xl overflow-hidden">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <input
              type="text"
              placeholder="Search notes or #tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-transparent border-none text-sm text-foreground focus:ring-0 outline-none transition-all placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
            {filteredNotes.map((note) => (
              <button
                key={note.id}
                onClick={() => setSelectedNote(note)}
                className={cn(
                  'w-full text-left p-4 rounded-2xl border transition-all relative overflow-hidden group bg-card',
                  selectedNote?.id === note.id
                    ? 'border-primary/50 shadow-sm'
                    : 'border-border/50 hover:border-border'
                )}
              >
                {selectedNote?.id === note.id && (
                  <div
                    className={`absolute left-0 top-0 bottom-0 w-1 ${
                      accentColors[accentColor as keyof typeof accentColors]
                    }`}
                  />
                )}
                <h3
                  className={`font-bold text-sm text-foreground truncate mb-1 group-hover:${
                    accentTextColors[accentColor as keyof typeof accentTextColors]
                  } transition-colors`}
                >
                  {note.title || 'Untitled Note'}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
                  {note.content || 'No content yet...'}
                </p>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground font-semibold">
                  <span>{note.tags.length > 0 ? `#${note.tags.slice(0, 2).join(' · #')}` : 'Untagged'}</span>
                  <span>{new Date(note.date).toLocaleDateString()}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div
          className={`flex-1 bg-card border-border/50 rounded-2xl border flex flex-col overflow-hidden ${
            !selectedNote ? 'hidden lg:flex items-center justify-center' : 'flex'
          }`}
        >
          {selectedNote ? (
            <>
              <div className="p-3.5 border-b bg-card border-border/50 flex flex-wrap justify-between items-center gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedNote(null)}
                    className="lg:hidden p-2 bg-card border-border/50 rounded-full text-muted-foreground transition-colors"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <div className="text-[11px] font-medium text-muted-foreground flex items-center gap-2">
                    <Clock size={12} />
                    <span>Saved {new Date(selectedNote.date).toLocaleTimeString()}</span>
                    <span>·</span>
                    <span>{getWordCount(localContent)} words</span>
                    <span>·</span>
                    <span>{getReadingTime(localContent)} min read</span>
                  </div>
                </div>

                {/* Studio Toolbar Actions */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSummarize}
                    disabled={isSummarizing}
                    className="px-2.5 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl transition-all border border-emerald-500/25 flex items-center gap-1.5 disabled:opacity-50"
                    title="Generate AI Cornell Summary"
                  >
                    {isSummarizing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    AI Summary
                  </button>

                  {onAddDeck && (
                    <button
                      type="button"
                      onClick={handleGenerateFlashcardsFromNote}
                      disabled={isGeneratingDeck}
                      className="px-2.5 py-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 rounded-xl transition-all border border-indigo-500/25 flex items-center gap-1.5 disabled:opacity-50"
                      title="Convert this note into an Active-Recall Flashcard Deck"
                    >
                      {isGeneratingDeck ? <Loader2 size={14} className="animate-spin" /> : <BookOpen size={14} />}
                      Make Flashcards
                    </button>
                  )}

                  {onAddTask && (
                    <button
                      type="button"
                      onClick={handleExtractTasksFromNote}
                      disabled={isExtractingTasks}
                      className="px-2.5 py-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 rounded-xl transition-all border border-amber-500/25 flex items-center gap-1.5 disabled:opacity-50"
                      title="Extract actionable study tasks from this note"
                    >
                      {isExtractingTasks ? <Loader2 size={14} className="animate-spin" /> : <ListTodo size={14} />}
                      Extract Tasks
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={toggleVoiceDictation}
                    className={cn(
                      'p-2 rounded-xl border transition-all',
                      isDictating
                        ? 'bg-rose-500/20 text-rose-500 border-rose-500/40 animate-pulse'
                        : 'text-muted-foreground hover:text-foreground border-border/50'
                    )}
                    title="Voice Dictate into Note"
                  >
                    {isDictating ? <MicOff size={15} /> : <Mic size={15} />}
                  </button>

                  <button
                    type="button"
                    onClick={handleManualSave}
                    className="p-2 text-muted-foreground hover:text-foreground rounded-xl border border-border/50 transition-all"
                    title="Save Now"
                  >
                    <Save size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    className="p-2 text-muted-foreground hover:text-foreground rounded-xl border border-border/50 transition-all"
                    title="Export Note as Markdown (.md)"
                  >
                    <Download size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPreviewMode(!isPreviewMode)}
                    className={cn(
                      'p-2 rounded-xl border transition-all',
                      isPreviewMode
                        ? 'text-blue-500 bg-blue-500/10 border-blue-500/30'
                        : 'text-muted-foreground hover:text-blue-500 border-border/50'
                    )}
                    title={isPreviewMode ? 'Edit Note' : 'Preview Markdown'}
                  >
                    {isPreviewMode ? <Edit3 size={15} /> : <Eye size={15} />}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteNote(selectedNote.id)}
                    className="p-2 text-muted-foreground hover:text-rose-500 rounded-xl border border-border/50 transition-all"
                    title="Delete Note"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6 custom-scrollbar">
                <input
                  type="text"
                  value={selectedNote.title}
                  onChange={(e) => handleUpdateNote({ title: e.target.value })}
                  className="w-full text-2xl md:text-3xl font-bold text-foreground outline-none bg-transparent tracking-tight"
                  placeholder="Note Title"
                />

                {/* PDF and Folder Support */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border bg-background/40 border-border/50 space-y-1.5">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      Course Folder Path
                    </p>
                    <input
                      type="text"
                      value={selectedNote.folderId || ''}
                      onChange={(e) => handleUpdateNote({ folderId: e.target.value })}
                      className="w-full text-xs p-2 rounded-lg outline-none bg-card border border-border/50 text-foreground"
                      placeholder="/Semester 4/Algorithms..."
                    />
                  </div>

                  <div className="p-3 rounded-xl border bg-background/40 border-border/50 space-y-1.5">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      Linked Lecture PDF (Optional)
                    </p>
                    <input
                      type="url"
                      value={selectedNote.pdfUrl || ''}
                      onChange={(e) => handleUpdateNote({ pdfUrl: e.target.value })}
                      className="w-full text-xs p-2 rounded-lg outline-none bg-card border border-border/50 text-foreground"
                      placeholder="Paste PDF URL..."
                    />
                  </div>
                </div>

                {selectedNote.pdfUrl && (
                  <div className="h-[420px] w-full rounded-2xl overflow-hidden border border-border/50 shadow-lg">
                    <object data={selectedNote.pdfUrl} type="application/pdf" className="w-full h-full">
                      <p className="p-4 text-xs">
                        Unable to embed PDF directly.{' '}
                        <a href={selectedNote.pdfUrl} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline">
                          Download the PDF file.
                        </a>
                      </p>
                    </object>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 items-center">
                  <div className="w-7 h-7 rounded-lg bg-card border border-border/50 flex items-center justify-center text-muted-foreground">
                    <Tag size={14} />
                  </div>
                  {selectedNote.tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1.5 px-2.5 py-1 bg-background/60 border-border/60 text-muted-foreground rounded-lg text-xs font-bold border"
                    >
                      #{tag}
                      <button
                        onClick={() =>
                          handleUpdateNote({ tags: selectedNote.tags.filter((t) => t !== tag) })
                        }
                        className="text-muted-foreground hover:text-rose-400 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  {isAddingTag ? (
                    <div className="flex items-center gap-1 bg-card border border-border/70 rounded-lg px-2 py-1 shadow-sm">
                      <input
                        type="text"
                        value={newTagText}
                        onChange={(e) => setNewTagText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const trimmed = newTagText.trim();
                            if (trimmed && !selectedNote.tags.includes(trimmed)) {
                              handleUpdateNote({ tags: [...selectedNote.tags, trimmed] });
                            }
                            setNewTagText('');
                            setIsAddingTag(false);
                          } else if (e.key === 'Escape') {
                            setIsAddingTag(false);
                          }
                        }}
                        placeholder="Tag name..."
                        className="w-24 bg-transparent text-xs outline-none text-foreground placeholder:text-muted-foreground"
                        autoFocus
                      />
                      <button
                        onClick={() => {
                          const trimmed = newTagText.trim();
                          if (trimmed && !selectedNote.tags.includes(trimmed)) {
                            handleUpdateNote({ tags: [...selectedNote.tags, trimmed] });
                          }
                          setNewTagText('');
                          setIsAddingTag(false);
                        }}
                        className="text-xs text-primary font-bold px-1 hover:underline"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => setIsAddingTag(false)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsAddingTag(true)}
                      className={`w-7 h-7 rounded-lg border text-foreground bg-card flex items-center justify-center text-muted-foreground hover:${
                        accentTextColors[accentColor as keyof typeof accentTextColors]
                      } hover:${
                        accentBorderColors[accentColor as keyof typeof accentBorderColors]
                      } transition-all`}
                      title="Add tag"
                    >
                      <Plus size={15} />
                    </button>
                  )}
                </div>

                {isPreviewMode ? (
                  <div className="w-full flex-1 text-foreground leading-relaxed min-h-[420px]">
                    <div className="markdown-body prose dark:prose-invert max-w-none">
                      <Markdown>{localContent || '*No content yet...*'}</Markdown>
                    </div>
                  </div>
                ) : (
                  <textarea
                    value={localContent}
                    onChange={(e) => setLocalContent(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                        e.preventDefault();
                        handleManualSave();
                      }
                    }}
                    className="w-full flex-1 text-foreground leading-relaxed outline-none bg-transparent resize-none min-h-[420px] font-mono text-sm"
                    placeholder="Start typing your lecture notes here... (Markdown supported, or click a template above)"
                  />
                )}
              </div>
            </>
          ) : (
            <div className="text-center p-12">
              <div className="w-20 h-20 bg-card border-border/50 rounded-full flex items-center justify-center mx-auto mb-6 border shadow-lg">
                <Plus size={32} className="text-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2 tracking-tight">Select a note to view</h3>
              <p className="text-muted-foreground max-w-xs mx-auto text-xs font-medium">
                Choose a note from the sidebar or start from a Cornell or Lab template above.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(Notes);
