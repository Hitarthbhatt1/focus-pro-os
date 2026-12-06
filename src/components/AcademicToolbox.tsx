import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Book, 
  Code, 
  CheckCheck, 
  Search, 
  Copy, 
  Terminal, 
  Type, 
  HelpCircle, 
  Zap, 
  FileSearch,
  Quote,
  RotateCw,
  Check,
  Award,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Bookmark
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import SyllabusAnalyzer from './SyllabusAnalyzer';

const SNIPPETS = [
  { lang: 'Python', title: 'File Handling & Context', code: 'with open("data.txt", "r", encoding="utf-8") as f:\n    lines = [line.strip() for line in f if line.strip()]' },
  { lang: 'Python', title: 'Binary Search Implementation', code: 'def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target: return mid\n        elif arr[mid] < target: low = mid + 1\n        else: high = mid - 1\n    return -1' },
  { lang: 'C++', title: 'Vector Iteration & Lambda', code: '#include <vector>\n#include <algorithm>\n\nstd::vector<int> nums = {5, 2, 8, 1, 9};\nstd::sort(nums.begin(), nums.end(), [](int a, int b) { return a < b; });' },
  { lang: 'Java', title: 'HashMap & Frequency Count', code: 'Map<String, Integer> freq = new HashMap<>();\nfor (String word : words) {\n    freq.put(word, freq.getOrDefault(word, 0) + 1);\n}' },
  { lang: 'JavaScript', title: 'Debounce Utility', code: 'const debounce = (fn, delay = 300) => {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n};' },
  { lang: 'SQL', title: 'Window Function Ranking', code: 'SELECT student_name, subject, score,\n       DENSE_RANK() OVER (PARTITION BY subject ORDER BY score DESC) AS rank\nFROM exam_results;' }
];

const GLOSSARY_ITEMS: { term: string; category: string; definition: string; formula?: string }[] = [
  { term: 'Algorithm', category: 'CS', definition: 'A step-by-step procedure or set of rules to solve a specific problem or perform a computation.' },
  { term: 'Big O Notation', category: 'CS', definition: 'Mathematical representation used to describe the asymptotic upper bound of time or space complexity of an algorithm.' },
  { term: 'Recursion', category: 'CS', definition: 'A problem-solving technique where a function calls itself directly or indirectly to solve a smaller instance of the same problem.' },
  { term: 'Polymorphism', category: 'CS', definition: 'The provision of a single interface to entities of different types, allowing methods to take on multiple implementations.' },
  { term: 'Derivative', category: 'Math', definition: 'The instantaneous rate of change of a function with respect to one of its variables.', formula: "f'(x) = lim(h->0) [f(x+h) - f(x)] / h" },
  { term: 'Integral', category: 'Math', definition: 'A mathematical object representing the accumulation of quantities, such as areas under a curve or total displacement.' },
  { term: 'Euler\'s Formula', category: 'Math', definition: 'Establishes the fundamental relationship between trigonometric functions and exponential functions.', formula: 'e^(i*pi) + 1 = 0' },
  { term: 'Entropy', category: 'Physics', definition: 'A measure of the thermal energy per unit temperature that is unavailable for doing useful work, representing molecular disorder.' },
  { term: 'Heisenberg Uncertainty', category: 'Physics', definition: 'Principle stating that the position and momentum of a particle cannot be simultaneously measured with arbitrary precision.', formula: 'Δx * Δp >= h / (4*pi)' },
  { term: 'Mitochondria', category: 'Biology', definition: 'Membrane-bound cell organelles that generate most of the chemical energy (ATP) needed to power biochemical reactions.' },
  { term: 'Central Dogma', category: 'Biology', definition: 'The framework in molecular biology explaining the flow of genetic information: DNA is transcribed into RNA, which is translated into protein.' },
  { term: 'Ohm\'s Law', category: 'Physics', definition: 'The current through a conductor between two points is directly proportional to the voltage across the two points.', formula: 'V = I * R' },
  { term: 'Bayes\' Theorem', category: 'Math', definition: 'Describes the probability of an event based on prior knowledge of conditions that might be related to the event.', formula: 'P(A|B) = [P(B|A) * P(A)] / P(B)' }
];

const ACTIVE_RECALL_DECKS = [
  { id: 1, subject: 'Computer Science', question: 'What is the average and worst-case time complexity of Quick Sort?', answer: 'Average: O(n log n). Worst-case: O(n²) when the pivot chosen is consistently the smallest or largest element.' },
  { id: 2, subject: 'Mathematics', question: 'What is the derivative of sin(x) and ln(x)?', answer: 'd/dx [sin(x)] = cos(x) and d/dx [ln(x)] = 1/x for x > 0.' },
  { id: 3, subject: 'Physics', question: 'State Newton\'s Second Law of Motion in equation form.', answer: 'F_net = m * a (Force equals mass times acceleration), or F = dp/dt (rate of change of momentum).' },
  { id: 4, subject: 'Operating Systems', question: 'What are the 4 conditions required for a deadlock to occur?', answer: '1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait (Coffman conditions).' },
  { id: 5, subject: 'Databases', question: 'What does ACID stand for in transaction management?', answer: 'Atomicity, Consistency, Isolation, and Durability.' },
  { id: 6, subject: 'Biology', question: 'What is the primary function of Ribosomes?', answer: 'Ribosomes synthesize proteins by translating messenger RNA (mRNA) genetic codes into polypeptide chains.' }
];

export default function AcademicToolbox({ 
  onAddAssignment, 
  onAddExam, 
  subjects 
}: { 
  onAddAssignment: (a: any) => void, 
  onAddExam: (title: string, subjectId: string, date: string) => void,
  subjects: any[]
}) {
  // Active Recall States
  const [cardIndex, setCardIndex] = useState(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Glossary / Dictionary States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Grammar & Writing States
  const [grammarText, setGrammarText] = useState('');
  const [grammarIssues, setGrammarIssues] = useState<{ original: string, suggested: string, reason: string }[]>([]);

  // Citation Formatter States
  const [citationAuthor, setCitationAuthor] = useState('');
  const [citationTitle, setCitationTitle] = useState('');
  const [citationSource, setCitationSource] = useState('');
  const [citationYear, setCitationYear] = useState('2026');
  const [citationStyle, setCitationStyle] = useState<'APA' | 'MLA' | 'IEEE' | 'Chicago'>('APA');

  const currentRecallCard = ACTIVE_RECALL_DECKS[cardIndex % ACTIVE_RECALL_DECKS.length];

  const handleRecallRating = (isCorrect: boolean) => {
    setReviewedCount(prev => prev + 1);
    if (isCorrect) setCorrectCount(prev => prev + 1);
    setIsAnswerRevealed(false);
    setCardIndex(prev => (prev + 1) % ACTIVE_RECALL_DECKS.length);
    toast.success(isCorrect ? "Great recall! +10 XP" : "Reviewed. You'll master this soon!");
  };

  const filteredGlossary = GLOSSARY_ITEMS.filter(item => {
    const matchesSearch = item.term.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const checkGrammar = () => {
    const issues: { original: string, suggested: string, reason: string }[] = [];
    const text = grammarText;

    if (/\b(i)\b/.test(text)) {
      issues.push({ original: 'i', suggested: 'I', reason: 'Capitalize standalone first-person pronoun.' });
    }
    if (/\balot\b/i.test(text)) {
      issues.push({ original: 'alot', suggested: 'a lot', reason: '"A lot" is written as two separate words.' });
    }
    if (/\bthier\b/i.test(text)) {
      issues.push({ original: 'thier', suggested: 'their', reason: 'Common spelling mistake for "their".' });
    }
    if (/\bdefinately\b/i.test(text)) {
      issues.push({ original: 'definately', suggested: 'definitely', reason: 'Correct spelling is "definitely".' });
    }
    if (/\bcould of\b/i.test(text)) {
      issues.push({ original: 'could of', suggested: 'could have', reason: 'Use "could have" instead of "could of".' });
    }
    if (/\bseperate\b/i.test(text)) {
      issues.push({ original: 'seperate', suggested: 'separate', reason: 'Spelled with an "a": "separate".' });
    }

    setGrammarIssues(issues);
    if (issues.length === 0 && text.trim().length > 10) {
      toast.success("Writing analysis complete: No common mistakes detected!");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const generateCitation = () => {
    const author = citationAuthor.trim() || 'Author, A.';
    const title = citationTitle.trim() || 'Title of the Work';
    const source = citationSource.trim() || 'Publisher or Journal';
    const year = citationYear.trim() || '2026';

    switch (citationStyle) {
      case 'APA':
        return `${author} (${year}). ${title}. ${source}.`;
      case 'MLA':
        return `${author}. "${title}." ${source}, ${year}.`;
      case 'IEEE':
        return `[1] ${author}, "${title}," ${source}, ${year}.`;
      case 'Chicago':
        return `${author}. ${year}. "${title}." ${source}.`;
      default:
        return `${author} (${year}). ${title}. ${source}.`;
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
          Academic Toolbox <BookOpen className="text-primary" size={28} />
        </h2>
        <p className="text-muted-foreground font-medium italic">
          Offline study aids, active recall engines, citation generators, and quick reference tools.
        </p>
      </div>

      <Tabs defaultValue="recall" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-6 rounded-2xl bg-muted/40 p-1.5 h-auto gap-1">
          <TabsTrigger value="recall" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Zap size={14} className="mr-1.5 text-amber-500" />
            Active Recall
          </TabsTrigger>
          <TabsTrigger value="glossary" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Book size={14} className="mr-1.5 text-blue-500" />
            Glossary
          </TabsTrigger>
          <TabsTrigger value="citation" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Quote size={14} className="mr-1.5 text-purple-500" />
            Citation
          </TabsTrigger>
          <TabsTrigger value="grammar" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <CheckCheck size={14} className="mr-1.5 text-emerald-500" />
            Proofreader
          </TabsTrigger>
          <TabsTrigger value="coding" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Code size={14} className="mr-1.5 text-indigo-500" />
            Code Cheats
          </TabsTrigger>
          <TabsTrigger value="syllabus" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <FileSearch size={14} className="mr-1.5 text-pink-500" />
            Syllabus
          </TabsTrigger>
        </TabsList>

        {/* 1. ACTIVE RECALL ENGINE */}
        <TabsContent value="recall" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="border-border/60 bg-card/60 backdrop-blur-md shadow-xl rounded-3xl overflow-hidden">
                <CardHeader className="border-b border-border/40 pb-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <Badge variant="outline" className="text-xs font-bold text-primary mb-1">
                        {currentRecallCard.subject}
                      </Badge>
                      <CardTitle className="text-lg font-black tracking-tight">Active Recall Drill</CardTitle>
                    </div>
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                      Card {cardIndex + 1} of {ACTIVE_RECALL_DECKS.length}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-8 flex flex-col items-center justify-center min-h-[340px] text-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentRecallCard.id + (isAnswerRevealed ? '-ans' : '-q')}
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => setIsAnswerRevealed(!isAnswerRevealed)}
                      className="w-full max-w-xl p-8 rounded-3xl bg-muted/20 border-2 border-primary/20 hover:border-primary/40 transition-all cursor-pointer shadow-inner relative group"
                    >
                      <div className="flex items-center justify-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">
                        <Sparkles size={14} className="text-amber-500" />
                        {isAnswerRevealed ? 'Revealed Answer' : 'Question Prompt'}
                      </div>
                      <p className="text-xl md:text-2xl font-black tracking-tight text-foreground leading-snug whitespace-pre-line">
                        {isAnswerRevealed ? currentRecallCard.answer : currentRecallCard.question}
                      </p>
                      <p className="mt-8 text-xs font-bold text-primary underline underline-offset-4">
                        {isAnswerRevealed ? 'Click to show question again' : 'Click card to flip and verify answer'}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="mt-8 flex flex-wrap gap-4 justify-center items-center w-full">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setIsAnswerRevealed(false);
                        setCardIndex(prev => (prev - 1 + ACTIVE_RECALL_DECKS.length) % ACTIVE_RECALL_DECKS.length);
                      }}
                      className="rounded-2xl h-11 px-5 font-bold"
                    >
                      <ArrowLeft size={16} className="mr-2" /> Prev
                    </Button>
                    <Button 
                      variant="default"
                      onClick={() => handleRecallRating(true)}
                      className="rounded-2xl h-11 px-8 font-black uppercase tracking-wider text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20"
                    >
                      <Check size={16} className="mr-2" /> Knew It (+10 XP)
                    </Button>
                    <Button 
                      variant="destructive"
                      onClick={() => handleRecallRating(false)}
                      className="rounded-2xl h-11 px-8 font-black uppercase tracking-wider text-xs"
                    >
                      <RotateCw size={16} className="mr-2" /> Review Again
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setIsAnswerRevealed(false);
                        setCardIndex(prev => (prev + 1) % ACTIVE_RECALL_DECKS.length);
                      }}
                      className="rounded-2xl h-11 px-5 font-bold"
                    >
                      Next <ArrowRight size={16} className="ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-border/60 bg-card/60 rounded-3xl p-6 shadow-md">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Recall Statistics</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 rounded-2xl bg-muted/30 border border-border/40">
                    <span className="text-sm font-bold">Cards Reviewed</span>
                    <span className="text-xl font-black">{reviewedCount}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-2xl bg-muted/30 border border-border/40">
                    <span className="text-sm font-bold">Recall Accuracy</span>
                    <span className="text-xl font-black text-emerald-500">
                      {reviewedCount > 0 ? Math.round((correctCount / reviewedCount) * 100) : 100}%
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
                  Testing yourself before you feel ready strengthens neural pathways and prevents the forgetting curve.
                </p>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* 2. ACADEMIC GLOSSARY */}
        <TabsContent value="glossary" className="mt-6 space-y-6">
          <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-3xl p-6 shadow-md">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
              <div className="relative w-full sm:w-96">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input 
                  placeholder="Search concepts, formulas, keywords..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 rounded-2xl h-11 bg-background/50"
                />
              </div>
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                {['All', 'CS', 'Math', 'Physics', 'Biology'].map(cat => (
                  <Button
                    key={cat}
                    variant={selectedCategory === cat ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(cat)}
                    className="rounded-xl text-xs font-bold"
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGlossary.map((item, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-background/60 border border-border/50 hover:border-primary/30 transition-all space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="text-lg font-black tracking-tight text-foreground">{item.term}</h4>
                    <Badge variant="secondary" className="text-[10px] font-black uppercase">
                      {item.category}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.definition}
                  </p>
                  {item.formula && (
                    <div className="mt-2 p-2 rounded-xl bg-muted/40 font-mono text-xs text-primary font-bold">
                      {item.formula}
                    </div>
                  )}
                </div>
              ))}
              {filteredGlossary.length === 0 && (
                <div className="col-span-2 text-center py-12 text-muted-foreground">
                  <HelpCircle size={36} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm font-medium">No concepts found matching "{searchTerm}".</p>
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* 3. CITATION GENERATOR */}
        <TabsContent value="citation" className="mt-6">
          <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-md">
            <CardHeader className="p-0 pb-6">
              <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
                <Quote size={20} className="text-purple-500" /> Academic Citation Builder
              </CardTitle>
              <CardDescription>Instant bibliography formatting for essays, research papers, and assignments.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="flex flex-wrap gap-2">
                {(['APA', 'MLA', 'IEEE', 'Chicago'] as const).map(style => (
                  <Button
                    key={style}
                    variant={citationStyle === style ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCitationStyle(style)}
                    className="rounded-xl font-bold px-4"
                  >
                    {style} Format
                  </Button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Author(s)</label>
                  <Input 
                    placeholder="e.g. Bhatt, Hitarth or Turing, Alan" 
                    value={citationAuthor}
                    onChange={(e) => setCitationAuthor(e.target.value)}
                    className="rounded-2xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Title of Book / Article</label>
                  <Input 
                    placeholder="e.g. Focus Pro: Cognitive Operating Systems" 
                    value={citationTitle}
                    onChange={(e) => setCitationTitle(e.target.value)}
                    className="rounded-2xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Publisher / Journal / Website</label>
                  <Input 
                    placeholder="e.g. Cambridge University Press or Nature" 
                    value={citationSource}
                    onChange={(e) => setCitationSource(e.target.value)}
                    className="rounded-2xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Publication Year</label>
                  <Input 
                    placeholder="2026" 
                    value={citationYear}
                    onChange={(e) => setCitationYear(e.target.value)}
                    className="rounded-2xl"
                  />
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-muted/30 border border-border/50 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{citationStyle} Citation Output</span>
                  <Button size="sm" variant="secondary" onClick={() => copyToClipboard(generateCitation())} className="rounded-xl text-xs font-bold">
                    <Copy size={12} className="mr-1.5" /> Copy Citation
                  </Button>
                </div>
                <p className="font-mono text-sm text-foreground bg-background/80 p-4 rounded-xl border border-border/40 select-all">
                  {generateCitation()}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 4. ESSAY PROOFREADER */}
        <TabsContent value="grammar" className="mt-6">
          <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-md">
            <CardHeader className="p-0 pb-6">
              <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
                <Type size={20} className="text-emerald-500" /> Essay & Assignment Proofreader
              </CardTitle>
              <CardDescription>Scan essays for common grammatical slips, capitalization, and spelling mistakes.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              <textarea
                className="w-full h-[220px] p-4 rounded-2xl bg-muted/20 border border-border/50 focus:border-primary/50 outline-none resize-none text-sm leading-relaxed"
                placeholder="Paste your essay, report, or notes paragraph here..."
                value={grammarText}
                onChange={(e) => setGrammarText(e.target.value)}
              />
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex gap-4 text-xs font-bold text-muted-foreground">
                  <span>{grammarText.trim() ? grammarText.trim().split(/\s+/).length : 0} Words</span>
                  <span>{grammarText.length} Characters</span>
                  <span>~{Math.max(1, Math.ceil((grammarText.trim().split(/\s+/).length || 1) / 200))} min read</span>
                </div>
                <Button onClick={checkGrammar} className="rounded-2xl px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                  Analyze Text
                </Button>
              </div>

              {grammarIssues.length > 0 && (
                <div className="mt-4 p-5 rounded-2xl border border-rose-500/20 bg-rose-500/5 space-y-3">
                  <p className="text-xs font-bold text-rose-500 uppercase flex items-center gap-1.5">
                    Found {grammarIssues.length} Suggested Improvements:
                  </p>
                  <ul className="space-y-2">
                    {grammarIssues.map((issue, i) => (
                      <li key={i} className="text-sm p-3 rounded-xl bg-background/60 border border-rose-500/10 flex items-center justify-between">
                        <div>
                          <p className="font-bold">
                            Replace <code className="text-rose-500 bg-rose-500/10 px-1.5 py-0.5 rounded">"{issue.original}"</code> with <code className="text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">"{issue.suggested}"</code>
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">{issue.reason}</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setGrammarText(prev => prev.replace(new RegExp(`\\b${issue.original}\\b`, 'g'), issue.suggested))}
                          className="rounded-xl text-xs font-bold"
                        >
                          Auto Fix
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 5. CODE CHEAT SHEETS */}
        <TabsContent value="coding" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SNIPPETS.map((snippet, i) => (
              <Card key={i} className="border-border/50 bg-card/60 backdrop-blur-md rounded-2xl overflow-hidden shadow-sm hover:border-primary/40 transition-all">
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <Terminal size={14} className="text-primary" />
                      {snippet.title}
                    </CardTitle>
                    <Badge variant="outline" className="text-[10px] font-black uppercase mt-1">
                      {snippet.lang}
                    </Badge>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl" onClick={() => copyToClipboard(snippet.code)} title="Copy Code">
                    <Copy size={14} />
                  </Button>
                </CardHeader>
                <CardContent>
                  <pre className="p-3.5 rounded-xl bg-black/80 text-[11px] font-mono text-emerald-400 overflow-x-auto border border-white/5">
                    <code>{snippet.code}</code>
                  </pre>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 6. SYLLABUS ANALYZER */}
        <TabsContent value="syllabus" className="mt-6">
          <SyllabusAnalyzer 
            onAddAssignment={onAddAssignment}
            onAddExam={onAddExam}
            subjects={subjects}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
