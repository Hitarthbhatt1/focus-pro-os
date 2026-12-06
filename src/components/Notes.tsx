import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, X, Search, Tag, Clock, ChevronLeft, Save, Eye, Edit3 } from 'lucide-react';
import { Note } from '../types';
import Markdown from 'react-markdown';
import { summarizeNote } from '../services/geminiService';
import { toast } from 'sonner';
import { Sparkles, Loader2 } from 'lucide-react';

interface NotesProps {
  notes: Note[];
  onAddNote: (note: Omit<Note, 'id'>) => void;
  onDeleteNote: (id: string) => void;
  onUpdateNote: (note: Note) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const Notes: React.FC<NotesProps> = ({ 
  notes, 
  onAddNote, 
  onDeleteNote, 
  onUpdateNote,
  theme = 'dark',
  accentColor = 'green'
}) => {
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | 'All'>('All');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [localContent, setLocalContent] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagText, setNewTagText] = useState('');
  const prevNotesLengthRef = React.useRef(notes.length);

  // Auto-select newly created note
  React.useEffect(() => {
    if (notes.length > prevNotesLengthRef.current && notes[0]) {
      setSelectedNote(notes[0]);
    }
    prevNotesLengthRef.current = notes.length;
  }, [notes]);

  // Sync localContent when selectedNote changes
  React.useEffect(() => {
    if (selectedNote) {
      setLocalContent(selectedNote.content);
    } else {
      setLocalContent('');
    }
  }, [selectedNote?.id]);

  // Autosave every 5 seconds
  React.useEffect(() => {
    if (!selectedNote || localContent === selectedNote.content) return;
    
    const interval = setInterval(() => {
      onUpdateNote({ ...selectedNote, content: localContent, date: new Date().toISOString() });
      setSelectedNote(prev => prev ? { ...prev, content: localContent, date: new Date().toISOString() } : prev);
    }, 5000);

    return () => clearInterval(interval);
  }, [localContent, selectedNote]);

  const folders = React.useMemo(() => {
    const uniqueFolders = Array.from(new Set(notes.map(n => n.folderId).filter(Boolean)));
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

  const accentBgColors = {
    green: 'bg-green-500/10',
    blue: 'bg-blue-500/10',
    purple: 'bg-purple-500/10',
    red: 'bg-red-500/10',
    orange: 'bg-orange-500/10'
  };

  const accentBorderColors = {
    green: 'border-green-500/20',
    blue: 'border-blue-500/20',
    purple: 'border-purple-500/20',
    red: 'border-red-500/20',
    orange: 'border-orange-500/20'
  };

  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFolder = selectedFolder === 'All' || note.folderId === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  const handleAddNote = () => {
    const newNote: Omit<Note, 'id'> = {
      title: 'New Lecture Note',
      content: '',
      date: new Date().toISOString(),
      tags: []
    };
    onAddNote(newNote);
  };

  const handleUpdateNote = (updates: Partial<Note>) => {
    if (selectedNote) {
      const updatedNote = { ...selectedNote, ...updates, date: new Date().toISOString() };
      onUpdateNote(updatedNote);
      setSelectedNote(updatedNote);
    }
  };

  const handleSummarize = async () => {
    if (!selectedNote || !selectedNote.content.trim()) {
      toast.error("Add some content before summarizing.");
      return;
    }

    setIsSummarizing(true);
    try {
      const summary = await summarizeNote(selectedNote.content);
      if (summary) {
        const newContent = `${selectedNote.content}\n\n---\n### AI Summary\n${summary}`;
        handleUpdateNote({ content: newContent });
        toast.success("Summary generated and added to note!");
      } else {
        toast.error("Failed to generate summary.");
      }
    } catch (e) {
      toast.error("AI summarization is currently unavailable.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const getWordCount = (text: string) => {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  };

  const getReadingTime = (text: string) => {
    const words = getWordCount(text);
    const minutes = Math.ceil(words / 200);
    return minutes;
  };

  return (
    <div className="p-6 h-full flex flex-col relative z-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className={`text-3xl md:text-4xl font-bold text-foreground tracking-tight font-serif italic mb-1`}>Lecture Notes</h1>
          <p className="text-muted-foreground text-sm font-medium">Capture and organize your academic insights</p>
        </div>
        <button
          onClick={handleAddNote}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 bg-card border-border/50 px-6 py-3 rounded-2xl font-bold transition-all shadow-xl`}
        >
          <Plus size={20} />
          New Note
        </button>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Sidebar */}
        <div className={`w-full lg:w-80 flex flex-col gap-4 ${selectedNote ? 'hidden lg:flex' : 'flex'}`}>
          {/* Folders */}
          <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
            {folders.map(folder => (
              <button
                key={folder}
                onClick={() => setSelectedFolder(folder)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                  selectedFolder === folder
                    ? `${accentColors[accentColor as keyof typeof accentColors]} text-white border-transparent`
                    : `bg-card border-border/50 text-muted-foreground`
                }`}
              >
                {folder}
              </button>
            ))}
          </div>

          <div className={`relative bg-card border-border/50 border rounded-2xl overflow-hidden md`}>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className={`w-full pl-12 pr-4 py-3 bg-transparent border-none text-foreground focus:ring-0 outline-none transition-all placeholder:text-muted-foreground`}
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
            {filteredNotes.map(note => (
              <button
                key={note.id}
                onClick={() => setSelectedNote(note)}
                className={`w-full text-left p-5 rounded-3xl border transition-all relative overflow-hidden group ${
                  selectedNote?.id === note.id 
                    ? `bg-card border-border/50` 
                    : `bg-card border-border/50`
                }`}
              >
                {selectedNote?.id === note.id && (
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${accentColors[accentColor as keyof typeof accentColors]}`} />
                )}
                <h3 className={`font-bold text-foreground truncate mb-1 group-hover:${accentTextColors[accentColor as keyof typeof accentTextColors]} transition-colors`}>{note.title || 'Untitled Note'}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed">{note.content || 'No content yet...'}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {note.tags.slice(0, 2).map(tag => (
                      <span key={tag} className={`px-2 py-0.5 bg-card border-border/50 text-muted-foreground rounded-lg text-[10px] font-bold uppercase tracking-wider border`}>
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    {new Date(note.date).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className={`flex-1 bg-card border-border/50 md rounded-3xl border flex flex-col overflow-hidden ${!selectedNote ? 'hidden lg:flex items-center justify-center' : 'flex'}`}>
          {selectedNote ? (
            <>
              <div className={`p-4 border-b bg-card border-border/50 flex justify-between items-center`}>
                <button
                  onClick={() => setSelectedNote(null)}
                  className={`lg:hidden p-2 bg-card border-border/50 rounded-full text-muted-foreground transition-colors`}
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="flex items-center gap-6 w-full justify-between lg:justify-end">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-start lg:items-end w-full">
                      <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        <Clock size={12} />
                        <span>Last saved {new Date(selectedNote.date).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">
                        {getWordCount(selectedNote.content)} words • {getReadingTime(selectedNote.content)} min read
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSummarize}
                      disabled={isSummarizing}
                      className={`p-2.5 text-muted-foreground hover:text-emerald-500 ${'text-foreground bg-card'} rounded-xl transition-all border border-transparent hover:border-emerald-500/20 disabled:opacity-50`}
                      title="AI Summarize"
                    >
                      {isSummarizing ? <Loader2 size={20} className="animate-spin" /> : <Sparkles size={20} />}
                    </button>
                    <button
                      onClick={() => setIsPreviewMode(!isPreviewMode)}
                      className={`p-2.5 text-muted-foreground ${isPreviewMode ? 'text-blue-500 bg-blue-500/10' : ''} hover:text-blue-500 ${'text-foreground bg-card'} rounded-xl transition-all border border-transparent hover:border-blue-500/20`}
                      title={isPreviewMode ? "Edit Note" : "Preview Markdown"}
                    >
                      {isPreviewMode ? <Edit3 size={20} /> : <Eye size={20} />}
                    </button>
                    <button
                      onClick={() => onDeleteNote(selectedNote.id)}
                      className={`p-2.5 text-muted-foreground hover:text-red-500 ${'text-foreground bg-card'} rounded-xl transition-all border border-transparent hover:border-red-500/20`}
                      title="Delete Note"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex-1 p-10 overflow-y-auto space-y-8 custom-scrollbar">
                <input
                  type="text"
                  value={selectedNote.title}
                  onChange={e => handleUpdateNote({ title: e.target.value })}
                  className={`w-full text-4xl font-bold text-foreground outline-none bg-transparent tracking-tight`}
                  placeholder="Note Title"
                />
                
                {/* PDF and Folder Support */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`p-4 rounded-2xl border bg-card border-border/50 space-y-3`}>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Folder Path</p>
                    <input
                      type="text"
                      value={selectedNote.folderId || ''}
                      onChange={e => handleUpdateNote({ folderId: e.target.value })}
                      className={`w-full text-sm p-3 rounded-xl border-none outline-none bg-card border-border/50 text-muted-foreground`}
                      placeholder="/University/Semester 4/Math..."
                    />
                  </div>
                  
                  <div className={`p-4 rounded-2xl border bg-card border-border/50 space-y-3`}>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Linked PDF (Optional)</p>
                    <input
                      type="url"
                      value={selectedNote.pdfUrl || ''}
                      onChange={e => handleUpdateNote({ pdfUrl: e.target.value })}
                      className={`w-full text-sm p-3 rounded-xl border-none outline-none bg-card border-border/50 text-muted-foreground`}
                      placeholder="Paste PDF URL..."
                    />
                  </div>
                </div>

                {selectedNote.pdfUrl && (
                  <div className="h-[500px] w-full rounded-2xl overflow-hidden border border-border/50 shadow-2xl">
                    <object data={selectedNote.pdfUrl} type="application/pdf" className="w-full h-full">
                      <p className="p-4">It appears you don't have a PDF plugin for this browser. You can <a href={selectedNote.pdfUrl} target="_blank" className="text-blue-500 hover:underline">click here to download the PDF file.</a></p>
                    </object>
                  </div>
                )}

                <div className="flex flex-wrap gap-3 items-center">
                  <div className={`w-8 h-8 rounded-lg bg-card border-border/50 flex items-center justify-center text-muted-foreground`}>
                    <Tag size={16} />
                  </div>
                  {selectedNote.tags.map(tag => (
                    <span key={tag} className={`flex items-center gap-2 px-3 py-1.5 bg-card border-border/50 text-muted-foreground rounded-xl text-xs font-bold border`}>
                      #{tag}
                      <button 
                        onClick={() => handleUpdateNote({ tags: selectedNote.tags.filter(t => t !== tag) })}
                        className="text-muted-foreground hover:text-red-400 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                  {isAddingTag ? (
                    <div className="flex items-center gap-1 bg-card border border-border/70 rounded-xl px-2 py-1 shadow-sm">
                      <input
                        type="text"
                        value={newTagText}
                        onChange={e => setNewTagText(e.target.value)}
                        onKeyDown={e => {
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
                      <button onClick={() => setIsAddingTag(false)} className="text-muted-foreground hover:text-foreground">
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsAddingTag(true)}
                      className={`w-8 h-8 rounded-lg border text-foreground bg-card flex items-center justify-center text-muted-foreground hover:${accentTextColors[accentColor as keyof typeof accentTextColors]} hover:${accentBorderColors[accentColor as keyof typeof accentBorderColors]} transition-all`}
                      title="Add tag"
                    >
                      <Plus size={18} />
                    </button>
                  )}
                </div>
                {isPreviewMode ? (
                  <div className={`w-full flex-1 text-foreground leading-relaxed min-h-[500px] text-lg`}>
                    <div className="markdown-body prose dark:prose-invert max-w-none">
                      <Markdown>{localContent || '*No content yet...*'}</Markdown>
                    </div>
                  </div>
                ) : (
                  <textarea
                    value={localContent}
                    onChange={e => setLocalContent(e.target.value)}
                    className={`w-full flex-1 text-foreground leading-relaxed outline-none bg-transparent resize-none min-h-[500px] text-lg font-mono text-sm md:text-base`}
                    placeholder="Start typing your lecture notes here... (Markdown supported)"
                  />
                )}
              </div>
            </>
          ) : (
            <div className="text-center p-12">
              <div className={`w-24 h-24 bg-card border-border/50 rounded-full flex items-center justify-center mx-auto mb-8 border shadow-xl`}>
                <Plus size={40} className={'text-foreground'} />
              </div>
              <h3 className={`text-2xl font-bold text-foreground mb-3 tracking-tight`}>Select a note to view</h3>
              <p className="text-muted-foreground max-w-xs mx-auto text-sm font-medium">Choose a note from the sidebar or create a new one to get started with your study session.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(Notes);
