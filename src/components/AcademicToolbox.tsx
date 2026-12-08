import React, { useState, useRef } from 'react';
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
  Brain,
  Calculator,
  Mic,
  MicOff,
  Loader2,
  CheckCircle2,
  XCircle,
  Trophy
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import SyllabusAnalyzer from './SyllabusAnalyzer';
import {
  generatePracticeQuiz,
  PracticeQuestion,
  evaluateFeynmanExplanation,
  FeynmanEvaluation,
  polishAcademicWriting,
  WritingPolishResult,
  generateDeepResearchBrief,
  DeepResearchBrief
} from '../services/geminiService';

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
  onAddNote,
  onAddTask,
  subjects 
}: { 
  onAddAssignment: (a: any) => void;
  onAddExam: (title: string, subjectId: string, date: string) => void;
  onAddNote?: (note: any) => void;
  onAddTask?: (title: string, status: any, priority: any, dueDate?: string, estimatedDuration?: number, subtasks?: any[], category?: string, subCategory?: string) => void;
  subjects: any[];
}) {
  // Active Recall States
  const [cardIndex, setCardIndex] = useState(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // AI Quiz Simulator States
  const [quizTopic, setQuizTopic] = useState('Data Structures & Algorithms');
  const [quizDifficulty, setQuizDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<PracticeQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Feynman Concept Coach States
  const [feynmanConcept, setFeynmanConcept] = useState('Dynamic Programming');
  const [feynmanExplanation, setFeynmanExplanation] = useState('');
  const [isEvaluatingFeynman, setIsEvaluatingFeynman] = useState(false);
  const [feynmanResult, setFeynmanResult] = useState<FeynmanEvaluation | null>(null);
  const [isDictatingFeynman, setIsDictatingFeynman] = useState(false);
  const feynmanRecognitionRef = useRef<any>(null);

  // Final Grade What-If Calculator States
  const [currentGrade, setCurrentGrade] = useState('84');
  const [targetGrade, setTargetGrade] = useState('90');
  const [finalWeight, setFinalWeight] = useState('30');

  // Glossary / Dictionary States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Grammar & Writing States
  const [grammarText, setGrammarText] = useState('');
  const [grammarIssues, setGrammarIssues] = useState<{ original: string; suggested: string; reason: string }[]>([]);
  const [isPolishingWriting, setIsPolishingWriting] = useState(false);
  const [polishResult, setPolishResult] = useState<WritingPolishResult | null>(null);

  // Citation Formatter States
  const [citationAuthor, setCitationAuthor] = useState('');
  const [citationTitle, setCitationTitle] = useState('');
  const [citationSource, setCitationSource] = useState('');
  const [citationYear, setCitationYear] = useState('2026');
  const [citationStyle, setCitationStyle] = useState<'APA' | 'MLA' | 'IEEE' | 'Chicago'>('APA');

  // AI Deep Research Synthesizer States
  const [researchTopic, setResearchTopic] = useState('Transformer Attention Mechanisms vs. State Space Models');
  const [researchMode, setResearchMode] = useState<
    'Exam Concept Deep-Dive' | 'Literature Review & Citations' | 'Thesis & Project Blueprint'
  >('Literature Review & Citations');
  const [isResearching, setIsResearching] = useState(false);
  const [researchBrief, setResearchBrief] = useState<DeepResearchBrief | null>(null);

  const handleRunDeepResearch = async (topicOverride?: string) => {
    const topicToUse = (topicOverride || researchTopic).trim();
    if (!topicToUse) {
      toast.error('Enter a research topic, thesis question, or concept first.');
      return;
    }
    setIsResearching(true);
    try {
      const brief = await generateDeepResearchBrief(topicToUse, researchMode);
      setResearchBrief(brief);
      toast.success(`Deep Research Brief synthesized for "${topicToUse}"!`);
    } catch {
      toast.error('Failed to synthesize research brief.');
    } finally {
      setIsResearching(false);
    }
  };

  const handleSaveResearchToNotes = () => {
    if (!researchBrief || !onAddNote) return;
    const md = `## Executive Thesis\n${researchBrief.executiveThesis}\n\n## Core Theoretical Pillars\n${researchBrief.theoreticalPillars
      .map((p) => `### ${p.concept}\n${p.mechanism}`)
      .join('\n\n')}\n\n## Comparative Analysis\n${researchBrief.comparativeAnalysis
      .map((c) => `- **${c.dimension}:** ${c.insight}`)
      .join('\n')}\n\n## Academic Citations\n${researchBrief.citations
      .map((cit) => `- ${cit}`)
      .join('\n')}`;

    onAddNote({
      title: `Deep Research: ${researchBrief.title}`,
      content: md,
      date: new Date().toISOString(),
      tags: ['DeepResearch', 'LiteratureReview']
    });
    toast.success('Saved Deep Research Brief to Lecture Notes!');
  };

  const handleSaveResearchTasks = () => {
    if (!researchBrief || !onAddTask) return;
    const subtasks = researchBrief.nextActionSteps.map((step, idx) => ({
      id: `dr_sub_${Date.now()}_${idx}`,
      title: step,
      completed: false
    }));
    onAddTask(
      `[Deep Research] ${researchBrief.title}`,
      'Not started',
      'High',
      undefined,
      45,
      subtasks,
      'Academic',
      'Research'
    );
    toast.success('Created Deep Research task with milestones in your To-Do List!');
  };

  const currentRecallCard = ACTIVE_RECALL_DECKS[cardIndex % ACTIVE_RECALL_DECKS.length];

  const handleRecallRating = (isCorrect: boolean) => {
    setReviewedCount(prev => prev + 1);
    if (isCorrect) setCorrectCount(prev => prev + 1);
    setIsAnswerRevealed(false);
    setCardIndex(prev => (prev + 1) % ACTIVE_RECALL_DECKS.length);
    toast.success(isCorrect ? 'Great recall! +10 XP' : "Reviewed. You'll master this soon!");
  };

  const handleGenerateQuiz = async (topicOverride?: string) => {
    const topicToUse = (topicOverride || quizTopic).trim();
    if (!topicToUse) {
      toast.error('Please enter a subject or topic for your quiz.');
      return;
    }
    setIsGeneratingQuiz(true);
    setQuizSubmitted(false);
    setSelectedAnswers({});
    try {
      const questions = await generatePracticeQuiz(topicToUse, quizDifficulty);
      setQuizQuestions(questions);
      toast.success(`Generated 5-question ${quizDifficulty} exam on ${topicToUse}!`);
    } catch {
      toast.error('Could not generate quiz. Please try again.');
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(selectedAnswers).length < quizQuestions.length) {
      toast.info('Please answer all 5 questions before submitting!');
      return;
    }
    setQuizSubmitted(true);
    const score = quizQuestions.filter(q => selectedAnswers[q.id] === q.correctIndex).length;
    toast.success(`Exam Scored: ${score}/${quizQuestions.length} (${Math.round((score / quizQuestions.length) * 100)}%)! +${score * 30} XP`);
  };

  const toggleFeynmanVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.info('Voice dictation is not supported in this browser. Type your explanation below!');
      return;
    }
    if (isDictatingFeynman && feynmanRecognitionRef.current) {
      feynmanRecognitionRef.current.stop();
      setIsDictatingFeynman(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setFeynmanExplanation(prev => (prev ? `${prev} ${transcript}` : transcript));
      }
      setIsDictatingFeynman(false);
    };
    recognition.onerror = () => setIsDictatingFeynman(false);
    recognition.onend = () => setIsDictatingFeynman(false);
    feynmanRecognitionRef.current = recognition;
    recognition.start();
    setIsDictatingFeynman(true);
    toast.info('Speak your explanation out loud as if teaching a classmate...');
  };

  const handleEvaluateFeynman = async () => {
    if (!feynmanConcept.trim() || !feynmanExplanation.trim()) {
      toast.error('Enter both the concept name and your plain-language explanation.');
      return;
    }
    setIsEvaluatingFeynman(true);
    try {
      const res = await evaluateFeynmanExplanation(feynmanConcept, feynmanExplanation);
      setFeynmanResult(res);
      toast.success(`Feynman Mastery Evaluated: ${res.score}/100!`);
    } catch {
      toast.error('Evaluation failed. Please try again.');
    } finally {
      setIsEvaluatingFeynman(false);
    }
  };

  const calculateRequiredFinalScore = () => {
    const curr = parseFloat(currentGrade) || 0;
    const target = parseFloat(targetGrade) || 0;
    const weight = (parseFloat(finalWeight) || 0) / 100;
    if (weight <= 0 || weight >= 1) return null;
    const required = (target - curr * (1 - weight)) / weight;
    return Number(required.toFixed(1));
  };

  const requiredFinal = calculateRequiredFinalScore();

  const filteredGlossary = GLOSSARY_ITEMS.filter(item => {
    const matchesSearch = item.term.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const checkGrammar = () => {
    const issues: { original: string; suggested: string; reason: string }[] = [];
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
      toast.success('Writing analysis complete: No common mistakes detected!');
    }
  };

  const handleAIPolishWriting = async () => {
    if (!grammarText.trim() || grammarText.trim().length < 15) {
      toast.error('Please enter at least a sentence or paragraph to polish.');
      return;
    }
    setIsPolishingWriting(true);
    try {
      const res = await polishAcademicWriting(grammarText);
      setPolishResult(res);
      toast.success(`Academic Polish Complete! Clarity Score: ${res.clarityScore}/100`);
    } catch {
      toast.error('Failed to polish writing.');
    } finally {
      setIsPolishingWriting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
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
        <p className="text-muted-foreground font-medium">
          AI Mock Exam Simulator, Feynman Mastery Coach, Final Grade Calculator, Syllabus Parser, and Reference Suite.
        </p>
      </div>

      <Tabs defaultValue="deep-research" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 rounded-2xl bg-muted/40 p-1.5 h-auto gap-1">
          <TabsTrigger value="deep-research" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Sparkles size={14} className="mr-1.5 text-emerald-500" />
            Deep Research
          </TabsTrigger>
          <TabsTrigger value="quiz" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Trophy size={14} className="mr-1.5 text-amber-500" />
            AI Exam Quiz
          </TabsTrigger>
          <TabsTrigger value="feynman" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Brain size={14} className="mr-1.5 text-rose-500" />
            Feynman Coach
          </TabsTrigger>
          <TabsTrigger value="grade-calc" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Calculator size={14} className="mr-1.5 text-cyan-500" />
            Grade Target
          </TabsTrigger>
          <TabsTrigger value="recall" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Zap size={14} className="mr-1.5 text-orange-500" />
            Active Recall
          </TabsTrigger>
          <TabsTrigger value="syllabus" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <FileSearch size={14} className="mr-1.5 text-pink-500" />
            Syllabus AI
          </TabsTrigger>
          <TabsTrigger value="grammar" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <CheckCheck size={14} className="mr-1.5 text-emerald-500" />
            AI Writing
          </TabsTrigger>
          <TabsTrigger value="glossary" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Book size={14} className="mr-1.5 text-blue-500" />
            Glossary
          </TabsTrigger>
          <TabsTrigger value="citation" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Quote size={14} className="mr-1.5 text-purple-500" />
            Citation
          </TabsTrigger>
          <TabsTrigger value="coding" className="rounded-xl font-bold py-2.5 text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm">
            <Code size={14} className="mr-1.5 text-indigo-500" />
            Code Cheats
          </TabsTrigger>
        </TabsList>

        {/* NEW 0. AI DEEP RESEARCH & LITERATURE SYNTHESIZER */}
        <TabsContent value="deep-research" className="mt-6 space-y-6">
          <Card className="border-border/60 bg-card/60 backdrop-blur-md shadow-xl rounded-3xl p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border/40">
              <div>
                <Badge variant="outline" className="text-xs font-bold text-emerald-500 border-emerald-500/30 mb-2">
                  Gemini 4 Hydrogen Academic Research Engine
                </Badge>
                <CardTitle className="text-2xl font-black tracking-tight">
                  AI Deep Research & Literature Synthesizer
                </CardTitle>
                <CardDescription>
                  Synthesize first-principles theoretical pillars, comparative trade-offs, and formatted academic citations for any thesis, paper, or exam topic.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    'Exam Concept Deep-Dive',
                    'Literature Review & Citations',
                    'Thesis & Project Blueprint'
                  ] as const
                ).map((mode) => (
                  <Button
                    key={mode}
                    variant={researchMode === mode ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setResearchMode(mode)}
                    className="rounded-xl text-xs font-bold"
                  >
                    {mode}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  value={researchTopic}
                  onChange={(e) => setResearchTopic(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRunDeepResearch();
                  }}
                  placeholder="Enter any research topic, theorem, or thesis question..."
                  className="h-12 rounded-xl text-sm font-medium bg-background/60 flex-1"
                />
                <Button
                  onClick={() => handleRunDeepResearch()}
                  disabled={isResearching}
                  className="h-12 px-6 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                >
                  {isResearching ? (
                    <>
                      <Loader2 size={16} className="mr-2 animate-spin" /> Synthesizing Research...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} className="mr-2" /> Run Deep Research
                    </>
                  )}
                </Button>
              </div>

              {/* Quick Research Presets */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-muted-foreground">Popular Research Topics:</span>
                {[
                  'Transformer Attention vs. State Space Models',
                  'CRISPR-Cas9 Off-Target Gene Editing',
                  'Quantum Error Correction & Decoherence',
                  'Zero-Knowledge Proofs in Distributed Systems'
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setResearchTopic(preset);
                      handleRunDeepResearch(preset);
                    }}
                    className="text-xs font-semibold px-3 py-1 rounded-lg bg-background border border-border/60 hover:border-emerald-500/50 text-muted-foreground hover:text-foreground transition-all"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {researchBrief && (
              <div className="mt-8 space-y-6 pt-6 border-t border-border/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                      Synthesized Research Dossier · {researchMode}
                    </span>
                    <h3 className="text-xl font-black text-foreground mt-0.5">{researchBrief.title}</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {onAddNote && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSaveResearchToNotes}
                        className="rounded-xl text-xs font-bold"
                      >
                        <BookOpen size={14} className="mr-1.5 text-emerald-500" />
                        Save to Lecture Notes
                      </Button>
                    )}
                    {onAddTask && (
                      <Button
                        size="sm"
                        onClick={handleSaveResearchTasks}
                        className="rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <CheckCircle2 size={14} className="mr-1.5" />
                        Export Research Milestones
                      </Button>
                    )}
                  </div>
                </div>

                {/* Executive Thesis */}
                <div className="p-5 rounded-2xl bg-emerald-500/[0.04] border border-emerald-500/25">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-500 mb-1.5">
                    Executive Thesis & First-Principles Overview
                  </h4>
                  <p className="text-sm text-foreground leading-relaxed font-medium">
                    {researchBrief.executiveThesis}
                  </p>
                </div>

                {/* Theoretical Pillars */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                    Core Theoretical Pillars & Governing Mechanisms
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {researchBrief.theoreticalPillars.map((pillar, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-background/70 border border-border/60 space-y-2"
                      >
                        <h5 className="text-sm font-extrabold text-foreground">{pillar.concept}</h5>
                        <p className="text-xs text-muted-foreground leading-relaxed">{pillar.mechanism}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Comparative Trade-Offs & Citations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-background/70 border border-border/60 space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-amber-500">
                      Comparative Analysis & Boundary Conditions
                    </h4>
                    <div className="space-y-2.5">
                      {researchBrief.comparativeAnalysis.map((item, idx) => (
                        <div key={idx} className="text-xs leading-relaxed">
                          <strong className="text-foreground">{item.dimension}:</strong>{' '}
                          <span className="text-muted-foreground">{item.insight}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-background/70 border border-border/60 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black uppercase tracking-wider text-purple-500">
                        Academic Bibliography & Citations
                      </h4>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(researchBrief.citations.join('\n'))}
                        className="text-xs font-bold text-purple-500 hover:underline flex items-center gap-1"
                      >
                        <Copy size={12} /> Copy All
                      </button>
                    </div>
                    <div className="space-y-2">
                      {researchBrief.citations.map((cit, idx) => (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl bg-card border border-border/50 text-xs font-mono text-muted-foreground"
                        >
                          {cit}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* NEW 1. AI MOCK EXAM & PRACTICE QUIZ SIMULATOR */}
        <TabsContent value="quiz" className="mt-6 space-y-6">
          <Card className="border-border/60 bg-card/60 backdrop-blur-md shadow-xl rounded-3xl p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border/40">
              <div>
                <Badge variant="outline" className="text-xs font-bold text-amber-500 border-amber-500/30 mb-2">
                  Gemini 4 Hydrogen Exam Engine
                </Badge>
                <CardTitle className="text-2xl font-black tracking-tight">AI Practice Exam & Quiz Simulator</CardTitle>
                <CardDescription>
                  Generate custom 5-question multiple-choice practice exams for any university course or topic with instant grading.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {(['Easy', 'Medium', 'Hard'] as const).map(level => (
                  <Button
                    key={level}
                    variant={quizDifficulty === level ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setQuizDifficulty(level)}
                    className="rounded-xl text-xs font-bold"
                  >
                    {level}
                  </Button>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <Input
                  value={quizTopic}
                  onChange={(e) => setQuizTopic(e.target.value)}
                  placeholder="Enter any topic (e.g., Calculus Derivatives, Operating Systems, Organic Chemistry)..."
                  className="rounded-2xl h-12 text-sm flex-1 bg-background/60"
                />
                <Button
                  onClick={() => handleGenerateQuiz()}
                  disabled={isGeneratingQuiz}
                  className="rounded-2xl h-12 px-6 font-black bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
                >
                  {isGeneratingQuiz ? (
                    <>
                      <Loader2 size={16} className="mr-2 animate-spin" /> Generating Exam...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} className="mr-2" /> Generate 5-Question Quiz
                    </>
                  )}
                </Button>
              </div>

              {/* Quick Topic Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-muted-foreground mr-1">Quick Topics:</span>
                {[
                  'Data Structures & Algorithms',
                  'Calculus & Integration',
                  'Thermodynamics & Physics',
                  'Molecular Biology & Genetics',
                  'Database Systems & SQL',
                  ...(subjects || []).map((s: any) => s.name)
                ]
                  .slice(0, 6)
                  .map((t, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setQuizTopic(t);
                        handleGenerateQuiz(t);
                      }}
                      className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-muted/60 hover:bg-primary/15 hover:text-primary border border-border/50 transition-all"
                    >
                      {t}
                    </button>
                  ))}
              </div>
            </div>

            {quizQuestions.length > 0 && (
              <div className="mt-8 space-y-6">
                {quizSubmitted && (
                  <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-emerald-500 text-white">
                        <Award size={24} />
                      </div>
                      <div>
                        <h4 className="text-lg font-black">
                          Final Score: {quizQuestions.filter(q => selectedAnswers[q.id] === q.correctIndex).length} / {quizQuestions.length} (
                          {Math.round(
                            (quizQuestions.filter(q => selectedAnswers[q.id] === q.correctIndex).length / quizQuestions.length) * 100
                          )}
                          %)
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Review the detailed explanations below to lock in any missed concepts.
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => handleGenerateQuiz()}
                      className="rounded-xl font-bold text-xs"
                    >
                      <RotateCw size={14} className="mr-1.5" /> New Practice Set
                    </Button>
                  </div>
                )}

                <div className="space-y-5">
                  {quizQuestions.map((q, qIdx) => {
                    const userChoice = selectedAnswers[q.id];
                    const isCorrect = userChoice === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="p-5 rounded-2xl bg-background/70 border border-border/60 space-y-4 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="font-bold text-base leading-snug">
                            <span className="text-primary font-black mr-2">Q{qIdx + 1}.</span>
                            {q.question}
                          </h4>
                          {quizSubmitted && (
                            <Badge
                              variant={isCorrect ? 'default' : 'destructive'}
                              className={isCorrect ? 'bg-emerald-600 text-white shrink-0' : 'shrink-0'}
                            >
                              {isCorrect ? 'Correct' : 'Missed'}
                            </Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = userChoice === optIdx;
                            const isRightOption = q.correctIndex === optIdx;

                            let optionStyle = 'bg-muted/30 border-border/50 hover:border-primary/40';
                            if (!quizSubmitted && isSelected) {
                              optionStyle = 'bg-primary/15 border-primary text-primary font-bold';
                            } else if (quizSubmitted) {
                              if (isRightOption) {
                                optionStyle = 'bg-emerald-500/15 border-emerald-500 text-emerald-500 font-bold';
                              } else if (isSelected && !isRightOption) {
                                optionStyle = 'bg-rose-500/15 border-rose-500 text-rose-500 font-bold';
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={quizSubmitted}
                                onClick={() => setSelectedAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                                className={`p-3.5 rounded-xl border text-left text-sm transition-all flex items-center justify-between gap-2 ${optionStyle}`}
                              >
                                <span>
                                  <strong className="mr-2">{String.fromCharCode(65 + optIdx)}.</strong>
                                  {opt}
                                </span>
                                {quizSubmitted && isRightOption && <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />}
                                {quizSubmitted && isSelected && !isRightOption && <XCircle size={16} className="text-rose-500 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>

                        {quizSubmitted && (
                          <div className="p-3.5 rounded-xl bg-muted/40 border border-border/40 text-xs leading-relaxed text-muted-foreground">
                            <strong className="text-foreground">Professor Explanation: </strong>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {!quizSubmitted && (
                  <div className="flex justify-end">
                    <Button
                      onClick={handleSubmitQuiz}
                      className="rounded-2xl h-12 px-8 font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg"
                    >
                      <Check size={16} className="mr-2" /> Grade Practice Exam
                    </Button>
                  </div>
                )}
              </div>
            )}
          </Card>
        </TabsContent>

        {/* NEW 2. FEYNMAN CONCEPT MASTERY COACH */}
        <TabsContent value="feynman" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <Card className="lg:col-span-3 border-border/60 bg-card/60 backdrop-blur-md shadow-xl rounded-3xl p-6 md:p-8 space-y-5">
              <div>
                <Badge variant="outline" className="text-xs font-bold text-rose-500 border-rose-500/30 mb-2">
                  Cognitive Science Active Learning
                </Badge>
                <CardTitle className="text-2xl font-black tracking-tight">Feynman Technique Mastery Coach</CardTitle>
                <CardDescription>
                  "If you can't explain it simply, you don't understand it well enough." Type or speak your explanation of a concept, and AI will detect your blind spots.
                </CardDescription>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    1. Concept You Are Studying
                  </label>
                  <Input
                    value={feynmanConcept}
                    onChange={(e) => setFeynmanConcept(e.target.value)}
                    placeholder="e.g., Backpropagation, Second Law of Thermodynamics, Mitosis..."
                    className="rounded-2xl h-11 bg-background/60"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      2. Explain It in Plain Words (As if teaching a beginner)
                    </label>
                    <Button
                      type="button"
                      variant={isDictatingFeynman ? 'destructive' : 'outline'}
                      size="sm"
                      onClick={toggleFeynmanVoice}
                      className="rounded-xl text-xs font-bold h-8"
                    >
                      {isDictatingFeynman ? (
                        <>
                          <MicOff size={13} className="mr-1.5 animate-pulse" /> Stop Voice
                        </>
                      ) : (
                        <>
                          <Mic size={13} className="mr-1.5" /> Dictate by Voice
                        </>
                      )}
                    </Button>
                  </div>
                  <textarea
                    value={feynmanExplanation}
                    onChange={(e) => setFeynmanExplanation(e.target.value)}
                    placeholder="Explain how it works from scratch without copying textbook definitions. Include why it happens and a simple example..."
                    className="w-full h-40 p-4 rounded-2xl bg-background/60 border border-border/60 focus:border-primary/50 outline-none resize-none text-sm leading-relaxed"
                  />
                </div>

                <Button
                  onClick={handleEvaluateFeynman}
                  disabled={isEvaluatingFeynman}
                  className="w-full rounded-2xl h-12 font-black bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
                >
                  {isEvaluatingFeynman ? (
                    <>
                      <Loader2 size={16} className="mr-2 animate-spin" /> Evaluating Conceptual Depth...
                    </>
                  ) : (
                    <>
                      <Brain size={16} className="mr-2" /> Evaluate My Understanding
                    </>
                  )}
                </Button>
              </div>
            </Card>

            <Card className="lg:col-span-2 border-border/60 bg-card/60 backdrop-blur-md shadow-xl rounded-3xl p-6 md:p-8 flex flex-col justify-between">
              {feynmanResult ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-border/40 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Mastery Score</p>
                      <h4 className="text-lg font-black text-foreground">{feynmanResult.verdict}</h4>
                    </div>
                    <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/30 flex items-center justify-center text-2xl font-black text-primary">
                      {feynmanResult.score}%
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-black uppercase tracking-wider text-emerald-500">What You Nailed</p>
                    <ul className="space-y-1.5">
                      {feynmanResult.strengths.map((s, i) => (
                        <li key={i} className="text-xs leading-relaxed flex items-start gap-2">
                          <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-black uppercase tracking-wider text-amber-500">Blind Spots to Clarify</p>
                    <ul className="space-y-1.5">
                      {feynmanResult.gaps.map((g, i) => (
                        <li key={i} className="text-xs leading-relaxed flex items-start gap-2">
                          <Sparkles size={14} className="text-amber-500 shrink-0 mt-0.5" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-muted/40 border border-border/50 space-y-1.5">
                    <p className="text-[11px] font-black uppercase tracking-wider text-primary">
                      Crystal-Clear Analogy & Synthesis
                    </p>
                    <p className="text-xs leading-relaxed text-foreground">{feynmanResult.refinedExplanation}</p>
                  </div>
                </div>
              ) : (
                <div className="my-auto text-center space-y-3 py-12 text-muted-foreground">
                  <Brain size={42} className="mx-auto text-primary/40" />
                  <h4 className="font-bold text-foreground text-base">Ready to Test Your Intuition</h4>
                  <p className="text-xs leading-relaxed max-w-xs mx-auto">
                    Submit your explanation on the left to receive a 0–100% Mastery Score, blind-spot detection, and a refined analogy.
                  </p>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        {/* NEW 3. WHAT-IF FINAL GRADE & TARGET CALCULATOR */}
        <TabsContent value="grade-calc" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-border/60 bg-card/60 backdrop-blur-md shadow-xl rounded-3xl p-6 md:p-8 space-y-6">
              <div>
                <Badge variant="outline" className="text-xs font-bold text-cyan-500 border-cyan-500/30 mb-2">
                  Exam Target Forecaster
                </Badge>
                <CardTitle className="text-2xl font-black tracking-tight">What-If Final Exam Grade Calculator</CardTitle>
                <CardDescription>
                  Find out the exact score you need on your final exam to lock in your target course grade.
                </CardDescription>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Current Grade (%)
                  </label>
                  <Input
                    type="number"
                    value={currentGrade}
                    onChange={(e) => setCurrentGrade(e.target.value)}
                    className="rounded-2xl h-12 text-lg font-black"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Target Course Grade (%)
                  </label>
                  <Input
                    type="number"
                    value={targetGrade}
                    onChange={(e) => setTargetGrade(e.target.value)}
                    className="rounded-2xl h-12 text-lg font-black"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Final Exam Weight (%)
                  </label>
                  <Input
                    type="number"
                    value={finalWeight}
                    onChange={(e) => setFinalWeight(e.target.value)}
                    className="rounded-2xl h-12 text-lg font-black"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Target A (93%)', val: '93' },
                  { label: 'Target A- (90%)', val: '90' },
                  { label: 'Target B+ (87%)', val: '87' },
                  { label: 'Target B (83%)', val: '83' },
                  { label: 'Target C (73%)', val: '73' }
                ].map(preset => (
                  <Button
                    key={preset.val}
                    variant={targetGrade === preset.val ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTargetGrade(preset.val)}
                    className="rounded-xl text-xs font-bold"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            </Card>

            <Card className="border-border/60 bg-card/60 backdrop-blur-md shadow-xl rounded-3xl p-6 md:p-8 flex flex-col justify-center items-center text-center">
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2">
                Required Final Exam Score
              </p>
              <div className="text-5xl font-black text-primary my-2">
                {requiredFinal !== null ? `${requiredFinal}%` : '—'}
              </div>
              {requiredFinal !== null && (
                <Badge
                  variant="outline"
                  className={
                    requiredFinal > 100
                      ? 'text-rose-500 border-rose-500/30 mt-2'
                      : requiredFinal <= 75
                      ? 'text-emerald-500 border-emerald-500/30 mt-2'
                      : 'text-amber-500 border-amber-500/30 mt-2'
                  }
                >
                  {requiredFinal > 100
                    ? 'Requires Extra Credit (>100%)'
                    : requiredFinal <= 0
                    ? 'Target Already Secured!'
                    : requiredFinal <= 80
                    ? 'Highly Achievable Target'
                    : 'High-Focus Sprint Required'}
                </Badge>
              )}
              <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
                Formula: (Target − Current × (1 − Weight)) ÷ Weight
              </p>
            </Card>
          </div>
        </TabsContent>

        {/* 4. ACTIVE RECALL ENGINE */}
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

        {/* 5. SYLLABUS ANALYZER */}
        <TabsContent value="syllabus" className="mt-6">
          <SyllabusAnalyzer 
            onAddAssignment={onAddAssignment}
            onAddExam={onAddExam}
            subjects={subjects}
          />
        </TabsContent>

        {/* 6. ESSAY PROOFREADER & AI WRITING POLISH */}
        <TabsContent value="grammar" className="mt-6">
          <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-md">
            <CardHeader className="p-0 pb-6">
              <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
                <Type size={20} className="text-emerald-500" /> AI Academic Writing Editor & Proofreader
              </CardTitle>
              <CardDescription>
                Scan essays for grammatical slips or use Gemini AI to elevate your thesis clarity and academic tone.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
              <textarea
                className="w-full h-[200px] p-4 rounded-2xl bg-muted/20 border border-border/50 focus:border-primary/50 outline-none resize-none text-sm leading-relaxed"
                placeholder="Paste your essay paragraph, thesis statement, or lab report abstract here..."
                value={grammarText}
                onChange={(e) => setGrammarText(e.target.value)}
              />
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex gap-4 text-xs font-bold text-muted-foreground">
                  <span>{grammarText.trim() ? grammarText.trim().split(/\s+/).length : 0} Words</span>
                  <span>{grammarText.length} Characters</span>
                  <span>~{Math.max(1, Math.ceil((grammarText.trim().split(/\s+/).length || 1) / 200))} min read</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={checkGrammar} className="rounded-2xl px-5 font-bold">
                    Quick Grammar Scan
                  </Button>
                  <Button
                    onClick={handleAIPolishWriting}
                    disabled={isPolishingWriting}
                    className="rounded-2xl px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                  >
                    {isPolishingWriting ? (
                      <>
                        <Loader2 size={15} className="mr-2 animate-spin" /> Polishing...
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} className="mr-2" /> AI Academic Polish
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {polishResult && (
                <div className="mt-4 p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-600 text-white font-bold">
                        Clarity Score: {polishResult.clarityScore}/100
                      </Badge>
                      <span className="text-xs font-bold text-muted-foreground">AI Elevated Rewrite</span>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setGrammarText(polishResult.polishedText);
                        toast.success('Applied polished rewrite!');
                      }}
                      className="rounded-xl text-xs font-bold"
                    >
                      Replace With Polished Text
                    </Button>
                  </div>
                  <p className="p-4 rounded-xl bg-background/80 border border-border/50 text-sm leading-relaxed">
                    {polishResult.polishedText}
                  </p>
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Key Editorial Enhancements:</p>
                    <ul className="space-y-1">
                      {polishResult.improvements.map((imp, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground flex items-center gap-2">
                          <Check size={13} className="text-emerald-500" /> {imp}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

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

        {/* 7. ACADEMIC GLOSSARY */}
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

        {/* 8. CITATION GENERATOR */}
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

        {/* 9. CODE CHEAT SHEETS */}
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
      </Tabs>
    </div>
  );
}
