import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Trash2,
  ChevronLeft,
  RotateCcw,
  Brain,
  BookOpen,
  Edit2,
  CheckCircle2,
  Sparkles,
  Loader2,
  Volume2,
  Zap,
  Trophy,
  HelpCircle,
  Check,
  X
} from 'lucide-react';
import { FlashcardDeck, Flashcard } from '../types';
import Modal from './Modal';
import { generatePracticeQuiz, speakText } from '../services/geminiService';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface FlashcardsProps {
  decks: FlashcardDeck[];
  onAddDeck: (deck: Omit<FlashcardDeck, 'id'>) => void;
  onDeleteDeck: (id: string) => void;
  onUpdateDeck: (deck: FlashcardDeck) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const Flashcards: React.FC<FlashcardsProps> = ({
  decks,
  onAddDeck,
  onDeleteDeck,
  onUpdateDeck,
  theme = 'dark',
  accentColor = 'green'
}) => {
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | null>(null);
  const [isStudyMode, setIsStudyMode] = useState(false);
  const [studyFormat, setStudyFormat] = useState<'flip' | 'quiz'>('flip');
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAddDeckModalOpen, setIsAddDeckModalOpen] = useState(false);
  const [isAiDeckModalOpen, setIsAiDeckModalOpen] = useState(false);
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // AI Deck Generation State
  const [aiTopic, setAiTopic] = useState('');
  const [aiDifficulty, setAiDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [aiColor, setAiColor] = useState('#10b981');
  const [isGeneratingAiDeck, setIsGeneratingAiDeck] = useState(false);

  // Interactive Quiz Mode State
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const accentColors = {
    green: 'bg-emerald-600',
    blue: 'bg-blue-600',
    purple: 'bg-purple-600',
    red: 'bg-rose-600',
    orange: 'bg-amber-600'
  };

  const accentTextColors = {
    green: 'text-emerald-500',
    blue: 'text-blue-500',
    purple: 'text-purple-500',
    red: 'text-rose-500',
    orange: 'text-amber-500'
  };

  const accentBgColors = {
    green: 'bg-emerald-500/10',
    blue: 'bg-blue-500/10',
    purple: 'bg-purple-500/10',
    red: 'bg-rose-500/10',
    orange: 'bg-amber-500/10'
  };

  const [newDeck, setNewDeck] = useState({ name: '', color: '#10b981' });
  const [newCard, setNewCard] = useState({ front: '', back: '' });
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);

  // Review mode state
  const [reviewCards, setReviewCards] = useState<Flashcard[]>([]);
  const [isReviewComplete, setIsReviewComplete] = useState(false);

  const handleAddDeck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeck.name.trim()) return;
    onAddDeck({ name: newDeck.name.trim(), color: newDeck.color, cards: [] });
    setIsAddDeckModalOpen(false);
    setNewDeck({ name: '', color: '#10b981' });
    toast.success(`Created deck "${newDeck.name.trim()}"`);
  };

  const handleGenerateAiDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    const topic = aiTopic.trim();
    if (!topic) {
      toast.error('Enter a subject or exam topic first.');
      return;
    }

    setIsGeneratingAiDeck(true);
    try {
      const questions = await generatePracticeQuiz(topic, aiDifficulty);
      const generatedCards: Flashcard[] = questions.map((q, idx) => ({
        id: `ai_fc_${Date.now()}_${idx}`,
        front: q.question,
        back: `${q.options[q.correctIndex]}\n\nKey Principle: ${q.explanation}`,
        difficulty: aiDifficulty,
        level: 0,
        nextReview: Date.now()
      }));

      onAddDeck({
        name: `${topic} (${aiDifficulty})`,
        color: aiColor,
        cards: generatedCards
      });

      toast.success(`AI generated ${generatedCards.length} flashcards for "${topic}"!`);
      setIsAiDeckModalOpen(false);
      setAiTopic('');
    } catch {
      toast.error('Could not generate AI deck right now.');
    } finally {
      setIsGeneratingAiDeck(false);
    }
  };

  const handleShuffle = () => {
    if (selectedDeck) {
      const shuffledCards = [...reviewCards].sort(() => Math.random() - 0.5);
      setReviewCards(shuffledCards);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setSelectedQuizAnswer(null);
      toast.info('Cards shuffled!');
    }
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDeck && newCard.front.trim() && newCard.back.trim()) {
      const cardObj: Flashcard = {
        id: Date.now().toString(),
        front: newCard.front.trim(),
        back: newCard.back.trim(),
        level: 0,
        nextReview: Date.now()
      };
      const updatedDeck = {
        ...selectedDeck,
        cards: [...selectedDeck.cards, cardObj]
      };
      onUpdateDeck(updatedDeck);
      setSelectedDeck(updatedDeck);
      setIsAddCardModalOpen(false);
      setNewCard({ front: '', back: '' });
      toast.success('Added card to deck!');
    }
  };

  const handleNextCard = () => {
    if (selectedDeck && reviewCards.length > 0) {
      setIsFlipped(false);
      setSelectedQuizAnswer(null);
      setTimeout(() => {
        if (currentCardIndex < reviewCards.length - 1) {
          setCurrentCardIndex((prev) => prev + 1);
        } else {
          setIsReviewComplete(true);
        }
      }, 150);
    }
  };

  const handleScoreCard = (quality: 'hard' | 'good' | 'easy') => {
    if (!selectedDeck) return;
    const currentCard = reviewCards[currentCardIndex];
    if (!currentCard) return;

    let newLevel = currentCard.level || 0;
    let daysToAdd = 1;

    switch (quality) {
      case 'hard':
        newLevel = Math.max(0, newLevel - 1);
        daysToAdd = 1;
        break;
      case 'good':
        newLevel += 1;
        daysToAdd = Math.pow(2, newLevel);
        break;
      case 'easy':
        newLevel += 2;
        daysToAdd = Math.pow(2, newLevel) + 2;
        break;
    }

    const nextReviewTime = Date.now() + daysToAdd * 24 * 60 * 60 * 1000;
    const updatedCard = {
      ...currentCard,
      lastReviewed: Date.now(),
      nextReview: nextReviewTime,
      level: newLevel
    };

    const updatedDeckCards = selectedDeck.cards.map((c) => (c.id === updatedCard.id ? updatedCard : c));
    const updatedDeck = { ...selectedDeck, cards: updatedDeckCards };

    onUpdateDeck(updatedDeck);
    setSelectedDeck(updatedDeck);

    handleNextCard();
  };

  const handleDeleteCard = (cardId: string) => {
    if (!selectedDeck) return;
    const updatedDeck = {
      ...selectedDeck,
      cards: selectedDeck.cards.filter((c) => c.id !== cardId)
    };
    onUpdateDeck(updatedDeck);
    setSelectedDeck(updatedDeck);
    const remaining = reviewCards.filter((c) => c.id !== cardId);
    setReviewCards(remaining);
    if (currentCardIndex >= remaining.length) {
      setCurrentCardIndex(Math.max(0, remaining.length - 1));
    }
    toast.success('Flashcard removed.');
  };

  const startStudy = (deck: FlashcardDeck, format: 'flip' | 'quiz' = 'flip') => {
    setSelectedDeck(deck);
    setStudyFormat(format);
    setQuizScore(0);
    setSelectedQuizAnswer(null);
    const now = Date.now();
    const sorted = [...deck.cards].sort((a, b) => {
      const aDue = (a.nextReview || 0) <= now;
      const bDue = (b.nextReview || 0) <= now;
      if (aDue && !bDue) return -1;
      if (!aDue && bDue) return 1;
      return (a.nextReview || 0) - (b.nextReview || 0);
    });
    setReviewCards(sorted);
    setCurrentCardIndex(0);
    setIsStudyMode(true);
    setIsFlipped(false);
    setIsReviewComplete(false);
  };

  // Keyboard shortcuts during study mode
  useEffect(() => {
    if (!isStudyMode || isReviewComplete || studyFormat !== 'flip' || editingCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (isFlipped && e.key === '1') {
        handleScoreCard('hard');
      } else if (isFlipped && e.key === '2') {
        handleScoreCard('good');
      } else if (isFlipped && e.key === '3') {
        handleScoreCard('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isStudyMode, isReviewComplete, studyFormat, isFlipped, currentCardIndex, editingCard]);

  // Generate 4 multiple-choice options for Quiz Mode
  const currentQuizOptions = useMemo(() => {
    if (!selectedDeck || reviewCards.length === 0) return [];
    const current = reviewCards[currentCardIndex];
    if (!current) return [];
    const correctAnswer = current.back.split('\n')[0].trim();
    const otherAnswers = selectedDeck.cards
      .filter((c) => c.id !== current.id)
      .map((c) => c.back.split('\n')[0].trim())
      .filter((ans) => ans && ans !== correctAnswer);

    const distractors = [...otherAnswers].sort(() => Math.random() - 0.5).slice(0, 3);
    while (distractors.length < 3) {
      distractors.push(
        [
          'None of the listed conditions apply under standard assumptions',
          'Depends on external boundary constants not conserved here',
          'Inverse proportional relationship to the primary variable'
        ][distractors.length]
      );
    }
    return [correctAnswer, ...distractors].sort(() => Math.random() - 0.5);
  }, [selectedDeck, reviewCards, currentCardIndex]);

  // Overall Flashcard Stats
  const globalStats = useMemo(() => {
    const now = Date.now();
    let totalCards = 0;
    let dueToday = 0;
    let mastered = 0;
    decks.forEach((d) => {
      d.cards.forEach((c) => {
        totalCards++;
        if ((c.nextReview || 0) <= now) dueToday++;
        if ((c.level || 0) >= 2) mastered++;
      });
    });
    return { totalCards, dueToday, mastered };
  }, [decks]);

  const filteredDecks = useMemo(() => {
    if (!searchQuery.trim()) return decks;
    const q = searchQuery.toLowerCase();
    return decks.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.cards.some((c) => c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q))
    );
  }, [decks, searchQuery]);

  if (isStudyMode && selectedDeck) {
    if (reviewCards.length === 0) {
      return (
        <div className="p-6 flex flex-col items-center justify-center h-full">
          <BookOpen size={48} className="text-muted-foreground mb-4 opacity-50" />
          <h2 className="text-2xl font-bold text-foreground mb-2">No cards in this deck yet.</h2>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setIsAddCardModalOpen(true)}
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-sm"
            >
              + Add First Card
            </button>
            <button
              onClick={() => setIsStudyMode(false)}
              className="px-6 py-2.5 bg-card border border-border rounded-xl font-bold text-sm"
            >
              Go Back
            </button>
          </div>
        </div>
      );
    }

    if (isReviewComplete) {
      return (
        <div className="p-6 flex flex-col items-center justify-center h-full text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-5">
            <Trophy size={36} />
          </div>
          <h2 className="text-3xl font-black text-foreground mb-2">Session Complete!</h2>
          {studyFormat === 'quiz' ? (
            <p className="text-muted-foreground mb-6 max-w-md text-sm">
              You scored <strong className="text-foreground">{quizScore} / {reviewCards.length}</strong> (
              {Math.round((quizScore / reviewCards.length) * 100)}%) in Active Recall Quiz Mode!
            </p>
          ) : (
            <p className="text-muted-foreground mb-6 max-w-md text-sm">
              You reviewed all {reviewCards.length} cards in <strong className="text-foreground">{selectedDeck.name}</strong>. Spaced repetition intervals have been updated.
            </p>
          )}
          <div className="flex items-center gap-3">
            <button
              onClick={() => startStudy(selectedDeck, studyFormat)}
              className="px-5 py-2.5 rounded-xl bg-card border border-border text-foreground font-bold text-xs hover:bg-muted transition-colors"
            >
              Practice Again
            </button>
            <button
              onClick={() => setIsStudyMode(false)}
              className={`px-6 py-2.5 ${
                accentColors[accentColor as keyof typeof accentColors]
              } text-white rounded-xl font-bold text-xs transition-transform hover:scale-105`}
            >
              Return to Decks
            </button>
          </div>
        </div>
      );
    }

    const currentCard = reviewCards[currentCardIndex];
    const correctAnswerLine = currentCard?.back.split('\n')[0].trim() || '';

    return (
      <div className="p-6 h-full flex flex-col relative z-10 max-w-4xl mx-auto w-full">
        {/* Top Study Header */}
        <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
          <button
            onClick={() => {
              setIsStudyMode(false);
              setIsFlipped(false);
              setCurrentCardIndex(0);
            }}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-bold uppercase tracking-widest text-xs"
          >
            <ChevronLeft size={16} />
            Back to Decks
          </button>

          {/* Format Switcher: 3D Flip vs Quiz Test */}
          <div className="flex items-center gap-1 p-1 bg-card border border-border/60 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setStudyFormat('flip');
                setIsFlipped(false);
              }}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors',
                studyFormat === 'flip'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              3D Flip Cards
            </button>
            <button
              type="button"
              onClick={() => {
                setStudyFormat('quiz');
                setSelectedQuizAnswer(null);
              }}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-bold transition-colors',
                studyFormat === 'quiz'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Multiple-Choice Quiz
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => speakText(isFlipped ? currentCard.back : currentCard.front)}
              className="p-2 bg-card border-border/50 text-muted-foreground hover:text-foreground border rounded-xl transition-colors"
              title="Read card aloud"
            >
              <Volume2 size={16} />
            </button>
            <button
              onClick={handleShuffle}
              className="p-2 bg-card border-border/50 text-muted-foreground hover:text-foreground border rounded-xl transition-colors"
              title="Shuffle Deck"
            >
              <RotateCcw size={16} />
            </button>
            <span className="text-xs font-mono font-bold text-muted-foreground px-2">
              {currentCardIndex + 1} / {reviewCards.length}
            </span>
            <button
              onClick={() => setEditingCard(currentCard)}
              className="p-2 text-muted-foreground hover:text-blue-500 border border-border/50 rounded-xl"
              title="Edit card"
            >
              <Edit2 size={15} />
            </button>
            <button
              onClick={() => handleDeleteCard(currentCard.id)}
              className="p-2 text-muted-foreground hover:text-rose-500 border border-border/50 rounded-xl"
              title="Delete card"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${((currentCardIndex + 1) / reviewCards.length) * 100}%` }}
          />
        </div>

        {studyFormat === 'flip' ? (
          <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full">
            <div
              className="relative w-full aspect-[16/10] cursor-pointer perspective-1000"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.55, type: 'spring', stiffness: 260, damping: 22 }}
                className="w-full h-full relative preserve-3d"
              >
                {/* Front */}
                <div className="absolute inset-0 backface-hidden bg-card border-border/60 rounded-3xl flex flex-col items-center justify-center p-6 md:p-10 text-center border shadow-lg overflow-hidden">
                  <div className="absolute top-5 left-6 right-6 flex items-center justify-between text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                    <span>Question · {selectedDeck.name}</span>
                    <span>Mastery Lv. {currentCard?.level || 0}</span>
                  </div>
                  <div className="text-xl md:text-2xl font-bold text-foreground tracking-tight whitespace-pre-wrap overflow-auto max-h-[75%] w-full custom-scrollbar leading-relaxed px-4">
                    {currentCard?.front}
                  </div>
                  {!isFlipped && (
                    <p className="absolute bottom-5 text-[11px] text-muted-foreground font-semibold">
                      Click card or press <kbd className="px-1.5 py-0.5 rounded bg-muted text-foreground">Space</kbd> to flip
                    </p>
                  )}
                </div>

                {/* Back */}
                <div
                  className="absolute inset-0 backface-hidden bg-card border-border/60 rounded-3xl flex flex-col items-center justify-center p-6 md:p-10 text-center border shadow-lg overflow-hidden"
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  <div
                    className={`absolute inset-0 ${
                      accentBgColors[accentColor as keyof typeof accentBgColors]
                    } pointer-events-none`}
                  />
                  <p
                    className={`absolute top-5 left-6 text-[11px] font-bold ${
                      accentTextColors[accentColor as keyof typeof accentTextColors]
                    } uppercase tracking-widest`}
                  >
                    Verified Answer
                  </p>
                  <div className="text-lg md:text-xl font-bold text-foreground tracking-tight whitespace-pre-wrap overflow-auto max-h-[75%] w-full custom-scrollbar leading-relaxed px-4 z-10">
                    {currentCard?.back}
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="h-28 mt-6 flex flex-col items-center justify-center w-full">
              <AnimatePresence mode="wait">
                {!isFlipped ? (
                  <motion.button
                    key="flip-btn"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    onClick={() => setIsFlipped(true)}
                    className={`px-8 py-3.5 ${
                      accentColors[accentColor as keyof typeof accentColors]
                    } text-white rounded-xl font-bold text-sm shadow-lg hover:opacity-95 transition-all`}
                  >
                    Reveal Answer (Space)
                  </motion.button>
                ) : (
                  <motion.div
                    key="score-btns"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-3 w-full justify-center max-w-lg"
                  >
                    <button
                      onClick={() => handleScoreCard('hard')}
                      className="flex-1 py-3 px-4 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/25 hover:bg-rose-500 hover:text-white font-bold text-sm transition-colors"
                    >
                      1 · Hard
                      <span className="block text-[10px] opacity-75 mt-0.5">Review in 1d</span>
                    </button>
                    <button
                      onClick={() => handleScoreCard('good')}
                      className="flex-1 py-3 px-4 rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/25 hover:bg-blue-500 hover:text-white font-bold text-sm transition-colors"
                    >
                      2 · Good
                      <span className="block text-[10px] opacity-75 mt-0.5">Standard interval</span>
                    </button>
                    <button
                      onClick={() => handleScoreCard('easy')}
                      className="flex-1 py-3 px-4 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/25 hover:bg-emerald-500 hover:text-white font-bold text-sm transition-colors"
                    >
                      3 · Easy
                      <span className="block text-[10px] opacity-75 mt-0.5">Mastered boost</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          /* Interactive Multiple-Choice Quiz Mode */
          <div className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full space-y-5">
            <div className="p-6 rounded-2xl bg-card border border-border/70 shadow-sm space-y-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground font-bold uppercase tracking-wider">
                <span className="flex items-center gap-1.5 text-emerald-500">
                  <HelpCircle size={14} /> Active Recall Quiz
                </span>
                <span>Score: {quizScore} / {reviewCards.length}</span>
              </div>
              <h3 className="text-lg md:text-xl font-bold text-foreground leading-snug">
                {currentCard?.front}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {currentQuizOptions.map((opt, idx) => {
                const isSelected = selectedQuizAnswer === opt;
                const isCorrect = opt === correctAnswerLine;
                const showResult = selectedQuizAnswer !== null;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={showResult}
                    onClick={() => {
                      setSelectedQuizAnswer(opt);
                      if (opt === correctAnswerLine) {
                        setQuizScore((s) => s + 1);
                      }
                    }}
                    className={cn(
                      'p-4 rounded-xl border text-left text-sm font-semibold transition-all flex items-center justify-between gap-3',
                      !showResult && 'bg-card border-border/60 hover:border-primary/50 hover:bg-muted/30',
                      showResult && isCorrect && 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400',
                      showResult && isSelected && !isCorrect && 'bg-rose-500/15 border-rose-500 text-rose-500',
                      showResult && !isSelected && !isCorrect && 'bg-card/50 border-border/40 opacity-60'
                    )}
                  >
                    <span>{opt}</span>
                    {showResult && isCorrect && <Check size={16} className="text-emerald-500 shrink-0" />}
                    {showResult && isSelected && !isCorrect && <X size={16} className="text-rose-500 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {selectedQuizAnswer !== null && (
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/40 border border-border/60">
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {currentCard?.back}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleScoreCard(selectedQuizAnswer === correctAnswerLine ? 'easy' : 'hard')
                  }
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0 ml-3"
                >
                  Next Question →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 relative z-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight mb-1">
            Spaced-Repetition Flashcards
          </h1>
          <p className="text-muted-foreground text-sm">
            Generate decks on any topic with AI, practice with 3D Flip or Quiz mode, and track retention
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setIsAiDeckModalOpen(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm"
          >
            <Sparkles size={15} />
            AI Generate Deck
          </button>
          <button
            onClick={() => setIsAddDeckModalOpen(true)}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 ${
              accentColors[accentColor as keyof typeof accentColors]
            } text-white px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm`}
          >
            <Plus size={16} />
            New Deck
          </button>
        </div>
      </div>

      {/* Retention Summary Bar & Search */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border/60 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-semibold">Total Flashcards</p>
            <p className="text-2xl font-black mt-0.5 tabular-nums">{globalStats.totalCards}</p>
          </div>
          <BookOpen size={22} className="text-muted-foreground opacity-50" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/60 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-semibold">Due for Review Today</p>
            <p className="text-2xl font-black text-amber-500 mt-0.5 tabular-nums">{globalStats.dueToday}</p>
          </div>
          <Zap size={22} className="text-amber-500 opacity-70" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/60 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-semibold">Mastered Cards</p>
            <p className="text-2xl font-black text-emerald-500 mt-0.5 tabular-nums">{globalStats.mastered}</p>
          </div>
          <Trophy size={22} className="text-emerald-500 opacity-70" />
        </div>
        <div className="p-4 rounded-2xl bg-card border border-border/60 flex flex-col justify-center">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search decks or cards..."
            className="w-full text-xs bg-background border border-border/60 rounded-xl px-3 py-2 focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDecks.map((deck) => {
          const now = Date.now();
          const dueCount = deck.cards.filter((c) => (c.nextReview || 0) <= now).length;
          const masteredCount = deck.cards.filter((c) => (c.level || 0) >= 2).length;
          const masteryPercent =
            deck.cards.length > 0 ? Math.round((masteredCount / deck.cards.length) * 100) : 0;

          return (
            <motion.div
              key={deck.id}
              layoutId={deck.id}
              className="bg-card border-border/60 rounded-2xl p-6 border transition-all group relative overflow-hidden flex flex-col justify-between gap-5 shadow-sm hover:border-primary/40"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md"
                    style={{ backgroundColor: deck.color || '#10b981' }}
                  >
                    <Brain size={24} />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setSelectedDeck(deck);
                        setIsAddCardModalOpen(true);
                      }}
                      className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
                      title="Add card to deck"
                    >
                      <Plus size={16} />
                    </button>
                    <button
                      onClick={() => onDeleteDeck(deck.id)}
                      className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-rose-500 rounded-lg transition-all"
                      title="Delete deck"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-foreground mb-1">{deck.name}</h3>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{deck.cards.length} cards</span>
                  <span>·</span>
                  <span className={dueCount > 0 ? 'text-amber-500 font-semibold' : ''}>
                    {dueCount} due now
                  </span>
                  <span>·</span>
                  <span>{masteryPercent}% mastered</span>
                </div>

                {/* Mastery Progress Bar */}
                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mt-3">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${masteryPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                <button
                  onClick={() => startStudy(deck, 'flip')}
                  disabled={deck.cards.length === 0}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-primary-foreground py-2.5 px-3 rounded-xl font-bold text-xs transition-all disabled:opacity-40"
                >
                  <BookOpen size={14} />
                  3D Study
                </button>
                <button
                  onClick={() => startStudy(deck, 'quiz')}
                  disabled={deck.cards.length === 0}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-background hover:bg-muted text-foreground border border-border/70 py-2.5 px-3 rounded-xl font-bold text-xs transition-all disabled:opacity-40"
                >
                  <Zap size={14} className="text-amber-500" />
                  Quiz Mode
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* AI Generate Deck Modal */}
      <Modal
        isOpen={isAiDeckModalOpen}
        onClose={() => setIsAiDeckModalOpen(false)}
        title="AI Flashcard Deck Generator"
        theme={theme}
      >
        <form onSubmit={handleGenerateAiDeck} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              Course Topic or Concept
            </label>
            <input
              type="text"
              required
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              className="w-full bg-background border border-border/70 text-foreground px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
              placeholder="e.g. Data Structures & Graph Algorithms, Calculus Derivatives, Cell Biology..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              Difficulty Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Easy', 'Medium', 'Hard'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setAiDifficulty(level)}
                  className={cn(
                    'py-2 rounded-xl text-xs font-bold border transition-all',
                    aiDifficulty === level
                      ? 'bg-amber-500 text-white border-amber-500'
                      : 'bg-background text-muted-foreground border-border/60'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              Deck Color
            </label>
            <div className="flex gap-2.5">
              {['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b'].map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAiColor(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    aiColor === color ? 'border-foreground scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isGeneratingAiDeck}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white py-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isGeneratingAiDeck ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Generating Active-Recall Cards...
              </>
            ) : (
              <>
                <Sparkles size={16} /> Generate AI Flashcard Deck
              </>
            )}
          </button>
        </form>
      </Modal>

      {/* Manual New Deck Modal */}
      <Modal
        isOpen={isAddDeckModalOpen}
        onClose={() => setIsAddDeckModalOpen(false)}
        title="New Flashcard Deck"
        theme={theme}
      >
        <form onSubmit={handleAddDeck} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              Deck Name
            </label>
            <input
              type="text"
              required
              value={newDeck.name}
              onChange={(e) => setNewDeck({ ...newDeck, name: e.target.value })}
              className="w-full bg-background border border-border/70 text-foreground px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary"
              placeholder="e.g. Biology Midterm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              Color Theme
            </label>
            <div className="flex gap-2.5">
              {['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b'].map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewDeck({ ...newDeck, color })}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    newDeck.color === color ? 'border-foreground scale-110' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className={`w-full ${
              accentColors[accentColor as keyof typeof accentColors]
            } text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-md`}
          >
            Create Deck
          </button>
        </form>
      </Modal>

      {/* Add Card Modal */}
      <Modal
        isOpen={isAddCardModalOpen}
        onClose={() => setIsAddCardModalOpen(false)}
        title={`Add Card to ${selectedDeck?.name || 'Deck'}`}
        theme={theme}
      >
        <form onSubmit={handleAddCard} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              Front (Question / Prompt)
            </label>
            <textarea
              required
              value={newCard.front}
              onChange={(e) => setNewCard({ ...newCard, front: e.target.value })}
              className="w-full bg-background border border-border/70 text-foreground px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary resize-none"
              rows={3}
              placeholder="Enter the question..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              Back (Answer / Explanation)
            </label>
            <textarea
              required
              value={newCard.back}
              onChange={(e) => setNewCard({ ...newCard, back: e.target.value })}
              className="w-full bg-background border border-border/70 text-foreground px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary resize-none"
              rows={3}
              placeholder="Enter the answer..."
            />
          </div>

          <button
            type="submit"
            className={`w-full ${
              accentColors[accentColor as keyof typeof accentColors]
            } text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-md`}
          >
            Add Card
          </button>
        </form>
      </Modal>

      {/* Edit Card Modal */}
      <Modal
        isOpen={!!editingCard}
        onClose={() => setEditingCard(null)}
        title="Edit Flashcard"
        theme={theme}
      >
        {editingCard && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedDeck) return;
              const updatedDeck = {
                ...selectedDeck,
                cards: selectedDeck.cards.map((c) => (c.id === editingCard.id ? editingCard : c))
              };
              onUpdateDeck(updatedDeck);
              setSelectedDeck(updatedDeck);
              setReviewCards((prev) => prev.map((c) => (c.id === editingCard.id ? editingCard : c)));
              setEditingCard(null);
              toast.success('Card updated!');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Front (Question)
              </label>
              <textarea
                required
                value={editingCard.front}
                onChange={(e) => setEditingCard({ ...editingCard, front: e.target.value })}
                className="w-full bg-background border border-border/70 text-foreground px-3.5 py-2.5 rounded-xl text-sm focus:outline-none resize-none"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                Back (Answer)
              </label>
              <textarea
                required
                value={editingCard.back}
                onChange={(e) => setEditingCard({ ...editingCard, back: e.target.value })}
                className="w-full bg-background border border-border/70 text-foreground px-3.5 py-2.5 rounded-xl text-sm focus:outline-none resize-none"
                rows={3}
              />
            </div>
            <button
              type="submit"
              className={`w-full ${
                accentColors[accentColor as keyof typeof accentColors]
              } text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-md`}
            >
              Save Changes
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default React.memo(Flashcards);
