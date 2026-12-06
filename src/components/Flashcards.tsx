import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, X, ChevronLeft, ChevronRight, RotateCcw, Brain, BookOpen, Edit2, CheckCircle2, AlertTriangle, Coffee } from 'lucide-react';
import { FlashcardDeck, Flashcard } from '../types';
import Modal from './Modal';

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
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAddDeckModalOpen, setIsAddDeckModalOpen] = useState(false);
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState(false);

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

  const accentFocusBorderColors = {
    green: 'focus:border-green-500/50',
    blue: 'focus:border-blue-500/50',
    purple: 'focus:border-purple-500/50',
    red: 'focus:border-red-500/50',
    orange: 'focus:border-orange-500/50'
  };

  const accentFocusBorderColorsLight = {
    green: 'focus:border-green-500',
    blue: 'focus:border-blue-500',
    purple: 'focus:border-purple-500',
    red: 'focus:border-red-500',
    orange: 'focus:border-orange-500'
  };

  const accentBorderColors = {
    green: 'border-green-500/20',
    blue: 'border-blue-500/20',
    purple: 'border-purple-500/20',
    red: 'border-red-500/20',
    orange: 'border-orange-500/20'
  };

  const [newDeck, setNewDeck] = useState({ name: '', color: '#22c55e' });
  const [newCard, setNewCard] = useState({ front: '', back: '' });
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);

  // Review mode state
  const [reviewCards, setReviewCards] = useState<Flashcard[]>([]);
  const [isReviewComplete, setIsReviewComplete] = useState(false);

  const handleAddDeck = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDeck({ ...newDeck, cards: [] });
    setIsAddDeckModalOpen(false);
    setNewDeck({ name: '', color: '#22c55e' });
  };

  const handleShuffle = () => {
    if (selectedDeck) {
      const shuffledCards = [...selectedDeck.cards].sort(() => Math.random() - 0.5);
      setSelectedDeck({ ...selectedDeck, cards: shuffledCards });
      setCurrentCardIndex(0);
      setIsFlipped(false);
    }
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDeck) {
      const updatedDeck = {
        ...selectedDeck,
        cards: [...selectedDeck.cards, { id: Date.now().toString(), ...newCard }]
      };
      onUpdateDeck(updatedDeck);
      setSelectedDeck(updatedDeck);
      setIsAddCardModalOpen(false);
      setNewCard({ front: '', back: '' });
    }
  };

  const handleNextCard = () => {
    if (selectedDeck && reviewCards.length > 0) {
      setIsFlipped(false);
      setTimeout(() => {
        if (currentCardIndex < reviewCards.length - 1) {
           setCurrentCardIndex(prev => prev + 1);
        } else {
           setIsReviewComplete(true);
        }
      }, 150);
    }
  };

  const handleScoreCard = (quality: 'hard' | 'good' | 'easy') => {
    if (!selectedDeck) return;
    const currentCard = reviewCards[currentCardIndex];
    
    // Simple spaced repetition logic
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
    const updatedCard = { ...currentCard, lastReviewed: Date.now(), nextReview: nextReviewTime, level: newLevel };
    
    const updatedDeckCards = selectedDeck.cards.map(c => c.id === updatedCard.id ? updatedCard : c);
    const updatedDeck = { ...selectedDeck, cards: updatedDeckCards };
    
    onUpdateDeck(updatedDeck);
    setSelectedDeck(updatedDeck);
    
    handleNextCard();
  };

  const handleDeleteCard = (cardId: string) => {
    if (selectedDeck && confirm("Are you sure you want to delete this card?")) {
      const updatedDeck = {
        ...selectedDeck,
        cards: selectedDeck.cards.filter(c => c.id !== cardId)
      };
      onUpdateDeck(updatedDeck);
      setSelectedDeck(updatedDeck);
      setReviewCards(prev => prev.filter(c => c.id !== cardId));
    }
  };

  const startStudy = (deck: FlashcardDeck) => {
    setSelectedDeck(deck);
    // Sort cards: due cards first, then unreviewed cards, then by nextReview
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

  if (isStudyMode && selectedDeck) {
    if (reviewCards.length === 0) {
       return (
         <div className="p-6 flex flex-col items-center justify-center h-full">
           <BookOpen size={48} className="text-muted-foreground mb-4 opacity-50" />
           <h2 className={`text-2xl font-bold text-foreground mb-2`}>No cards in this deck.</h2>
           <button onClick={() => setIsStudyMode(false)} className="px-6 py-2 bg-primary text-primary-foreground rounded-xl font-bold mt-4">Go Back</button>
         </div>
       )
    }

    if (isReviewComplete) {
       return (
         <div className="p-6 flex flex-col items-center justify-center h-full text-center">
            <CheckCircle2 size={64} className="text-green-500 mb-6" />
            <h2 className={`text-3xl font-bold text-foreground mb-2`}>Review Complete!</h2>
            <p className="text-muted-foreground mb-8 max-w-sm">Great job! You've reviewed all cards for now. Come back later for spaced repetition.</p>
            <button onClick={() => setIsStudyMode(false)} className={`px-8 py-3 ${accentColors[accentColor as keyof typeof accentColors]} text-white rounded-2xl font-bold transition-transform hover:scale-105`}>Return to Decks</button>
         </div>
       )
    }

    const currentCard = reviewCards[currentCardIndex];
    return (
      <div className="p-6 h-full flex flex-col relative z-10">
        <div className="flex justify-between items-center mb-8">
          <button
            onClick={() => {
              setIsStudyMode(false);
              setIsFlipped(false);
              setCurrentCardIndex(0);
            }}
            className={`flex items-center gap-2 text-muted-foreground transition-colors font-bold uppercase tracking-widest text-[10px]`}
          >
            <ChevronLeft size={16} />
            Back to Decks
          </button>
          <div className="flex items-center gap-4">
            <button
              onClick={handleShuffle}
              className={`p-2 bg-card border-border/50 text-muted-foreground border rounded-xl transition-colors`}
              title="Shuffle Deck"
            >
              <RotateCcw size={18} />
            </button>
            <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
              Card {currentCardIndex + 1} of {reviewCards.length}
            </div>
            <button onClick={() => setEditingCard(currentCard)} className="p-2 text-muted-foreground hover:text-blue-500 border rounded-xl"><Edit2 size={16}/></button>
            <button onClick={() => handleDeleteCard(currentCard.id)} className="p-2 text-muted-foreground hover:text-red-500 border rounded-xl"><Trash2 size={16}/></button>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto w-full">
          <div
            className="relative w-full aspect-[4/3] cursor-pointer perspective-1000"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
              className="w-full h-full relative preserve-3d"
            >
              {/* Front */}
              <div className={`absolute inset-0 backface-hidden bg-card border-border/50 rounded-3xl flex flex-col items-center justify-center p-6 md:p-12 text-center border overflow-hidden`}>
                <p className={`absolute top-6 left-6 text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]`}>Question</p>
                <div className={`text-2xl md:text-3xl font-bold text-foreground tracking-tight whitespace-pre-wrap overflow-auto max-h-[80%] w-full custom-scrollbar leading-relaxed px-4`}>{currentCard?.front}</div>
                {!isFlipped && <p className="absolute bottom-6 text-[10px] text-muted-foreground font-bold uppercase tracking-widest animate-pulse">Click to flip</p>}
              </div>
              {/* Back */}
              <div
                className={`absolute inset-0 backface-hidden bg-card border-border/50 rounded-3xl flex flex-col items-center justify-center p-6 md:p-12 text-center border overflow-hidden`}
                style={{ transform: 'rotateY(180deg)' }}
              >
                <div className={`absolute inset-0 ${accentBgColors[accentColor as keyof typeof accentBgColors]} pointer-events-none`} />
                <p className={`absolute top-6 left-6 text-[10px] font-bold ${accentTextColors[accentColor as keyof typeof accentTextColors]} uppercase tracking-[0.2em]`}>Answer</p>
                <div className={`text-2xl md:text-3xl font-bold text-foreground tracking-tight whitespace-pre-wrap overflow-auto max-h-[80%] w-full custom-scrollbar leading-relaxed px-4 z-10`}>{currentCard?.back}</div>
              </div>
            </motion.div>
          </div>

          <div className="h-32 mt-8 flex flex-col items-center justify-center w-full">
            <AnimatePresence mode="wait">
              {!isFlipped ? (
                <motion.button
                  key="flip-btn"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  onClick={() => setIsFlipped(true)}
                  className={`px-8 py-4 ${accentColors[accentColor as keyof typeof accentColors]} text-white rounded-full font-black uppercase tracking-widest text-sm shadow-xl hover:scale-105 transition-all`}
                >
                  Show Answer
                </motion.button>
              ) : (
                <motion.div 
                  key="score-btns"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-4 w-full justify-center"
                >
                   <button onClick={() => handleScoreCard('hard')} className="flex-1 max-w-[120px] py-4 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white font-bold transition-colors">
                     Hard
                     <span className="block text-[10px] opacity-70 mt-1 uppercase">1 Day</span>
                   </button>
                   <button onClick={() => handleScoreCard('good')} className="flex-1 max-w-[120px] py-4 rounded-2xl bg-blue-500/10 text-blue-500 border border-blue-500/20 hover:bg-blue-500 hover:text-white font-bold transition-colors">
                     Good
                     <span className="block text-[10px] opacity-70 mt-1 uppercase">Later</span>
                   </button>
                   <button onClick={() => handleScoreCard('easy')} className="flex-1 max-w-[120px] py-4 rounded-2xl bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500 hover:text-white font-bold transition-colors">
                     Easy
                     <span className="block text-[10px] opacity-70 mt-1 uppercase">Days Away</span>
                   </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 relative z-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 md:mb-12">
        <div>
          <h1 className={`text-3xl md:text-4xl font-bold text-foreground tracking-tight font-serif italic mb-1`}>Flashcards</h1>
          <p className="text-muted-foreground text-sm font-medium">Master your subjects with active recall</p>
        </div>
        <button
          onClick={() => setIsAddDeckModalOpen(true)}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 ${accentColors[accentColor as keyof typeof accentColors]} text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg`}
        >
          <Plus size={20} />
          New Deck
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {decks.map(deck => (
          <motion.div
            key={deck.id}
            layoutId={deck.id}
            className={`bg-card border-border/50 md rounded-3xl p-8 border transition-all group relative overflow-hidden`}
          >
            <div className={`absolute top-0 right-0 w-32 h-32 ${'text-foreground bg-card'} blur-3xl rounded-full -mr-16 -mt-16`} />
            
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: deck.color }}>
                <Brain size={28} />
              </div>
              <button
                onClick={() => onDeleteDeck(deck.id)}
                className={`opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-red-500 rounded-xl transition-all`}
              >
                <Trash2 size={18} />
              </button>
            </div>
            
            <div className="relative z-10">
              <h3 className={`text-2xl font-bold text-foreground mb-1`}>{deck.name}</h3>
              <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest mb-8">{deck.cards.length} cards in deck</p>
              
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => startStudy(deck)}
                  disabled={deck.cards.length === 0}
                  className={`flex-1 flex items-center justify-center gap-2 bg-card border-border/50 py-3 rounded-2xl font-bold transition-all disabled:opacity-20 disabled:cursor-not-allowed`}
                >
                  <BookOpen size={18} />
                  Study Now
                </button>
                <button
                  onClick={() => {
                    setSelectedDeck(deck);
                    setIsAddCardModalOpen(true);
                  }}
                  className={`p-3 bg-card border-border/50 text-muted-foreground rounded-2xl hover:text-foreground hover:bg-secondary transition-all border ${'text-foreground bg-card'}`}
                >
                  <Plus size={24} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Deck Modal */}
      <Modal
        isOpen={isAddDeckModalOpen}
        onClose={() => setIsAddDeckModalOpen(false)}
        title="New Deck"
        theme={theme}
      >
        <form onSubmit={handleAddDeck} className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Deck Name</label>
            <input
              type="text"
              required
              value={newDeck.name}
              onChange={e => setNewDeck({ ...newDeck, name: e.target.value })}
              className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground ${accentFocusBorderColors[accentColor as keyof typeof accentFocusBorderColors]}` : `bg-background border-border/50 text-foreground ${accentFocusBorderColorsLight[accentColor as keyof typeof accentFocusBorderColorsLight]}`} border px-4 py-3 rounded-2xl focus:outline-none transition-all`}
              placeholder="e.g. Biology Midterm"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Color Theme</label>
            <div className="flex gap-3">
              {['#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b'].map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewDeck({ ...newDeck, color })}
                  className={`w-10 h-10 rounded-full border-2 transition-all ${newDeck.color === color ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className={`w-full ${accentColors[accentColor as keyof typeof accentColors]} text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg mt-4`}
          >
            Create Deck
          </button>
        </form>
      </Modal>

      {/* Add Card Modal */}
      <Modal
        isOpen={isAddCardModalOpen}
        onClose={() => setIsAddCardModalOpen(false)}
        title="Add Card"
        theme={theme}
      >
        <form onSubmit={handleAddCard} className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Front (Question)</label>
            <textarea
              required
              value={newCard.front}
              onChange={e => setNewCard({ ...newCard, front: e.target.value })}
              className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground ${accentFocusBorderColors[accentColor as keyof typeof accentFocusBorderColors]}` : `bg-background border-border/50 text-foreground ${accentFocusBorderColorsLight[accentColor as keyof typeof accentFocusBorderColorsLight]}`} border px-4 py-3 rounded-2xl focus:outline-none transition-all resize-none`}
              rows={3}
              placeholder="Enter the question..."
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Back (Answer)</label>
            <textarea
              required
              value={newCard.back}
              onChange={e => setNewCard({ ...newCard, back: e.target.value })}
              className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground ${accentFocusBorderColors[accentColor as keyof typeof accentFocusBorderColors]}` : `bg-background border-border/50 text-foreground ${accentFocusBorderColorsLight[accentColor as keyof typeof accentFocusBorderColorsLight]}`} border px-4 py-3 rounded-2xl focus:outline-none transition-all resize-none`}
              rows={3}
              placeholder="Enter the answer..."
            />
          </div>

          <button
            type="submit"
            className={`w-full ${accentColors[accentColor as keyof typeof accentColors]} text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg mt-4`}
          >
            Add Card
          </button>
        </form>
      </Modal>
      {/* Edit Card Modal */}
      <Modal
        isOpen={!!editingCard}
        onClose={() => setEditingCard(null)}
        title="Edit Card"
        theme={theme}
      >
        {editingCard && (
          <form 
            onSubmit={(e) => {
               e.preventDefault();
               if (!selectedDeck) return;
               const updatedDeck = {
                 ...selectedDeck,
                 cards: selectedDeck.cards.map(c => c.id === editingCard.id ? editingCard : c)
               };
               onUpdateDeck(updatedDeck);
               setSelectedDeck(updatedDeck);
               setReviewCards(prev => prev.map(c => c.id === editingCard.id ? editingCard : c));
               setEditingCard(null);
            }} 
            className="space-y-6"
          >
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Front (Question)</label>
              <textarea
                required
                value={editingCard.front}
                onChange={e => setEditingCard({ ...editingCard, front: e.target.value })}
                className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground` : `bg-background border-border/50 text-foreground`} border px-4 py-3 rounded-2xl focus:outline-none transition-all resize-none`}
                rows={3}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Back (Answer)</label>
              <textarea
                required
                value={editingCard.back}
                onChange={e => setEditingCard({ ...editingCard, back: e.target.value })}
                className={`w-full ${theme === 'dark' ? `bg-secondary border-border text-foreground` : `bg-background border-border/50 text-foreground`} border px-4 py-3 rounded-2xl focus:outline-none transition-all resize-none`}
                rows={3}
              />
            </div>
            <button
              type="submit"
              className={`w-full ${accentColors[accentColor as keyof typeof accentColors]} text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg mt-4`}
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
