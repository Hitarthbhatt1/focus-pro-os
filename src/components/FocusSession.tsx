import React from 'react';
import { 
  Pause, Play, RotateCcw, Brain, Volume2, X, Music, Circle, 
  Sparkles, Coffee, Zap, CheckCircle2, VolumeX, Settings2, Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FocusItem, BrainDump, Subject } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from './ui/tooltip';
import { cn } from '../lib/utils';

interface FocusSessionProps {
  formatTime: (time: number) => string;
  pomodoro: any;
  togglePomodoro: () => void;
  resetPomodoro: () => void;
  brainDumps: BrainDump[];
  addBrainDump: (content: string) => void;
  deleteBrainDump: (id: string) => void;
  handleSpeak: (text: string) => void;
  isAudioPlaying: boolean;
  setIsAudioPlaying: (val: boolean) => void;
  ambientSounds: { name: string, url: string, icon: string }[];
  currentAudioIndex: number;
  setCurrentAudioIndex: (val: number) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  focusItems: FocusItem[];
  toggleFocus: (id: string) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
  setIsFocusMode?: (val: boolean) => void;
  subjects: Subject[];
  activeSubjectId: string | null;
  setActiveSubjectId: (id: string | null) => void;
}

const FocusSession = ({
  formatTime,
  pomodoro,
  togglePomodoro,
  resetPomodoro,
  brainDumps,
  addBrainDump,
  deleteBrainDump,
  handleSpeak,
  isAudioPlaying,
  setIsAudioPlaying,
  ambientSounds,
  currentAudioIndex,
  setCurrentAudioIndex,
  audioRef,
  focusItems,
  toggleFocus,
  setIsFocusMode,
  subjects,
  activeSubjectId,
  setActiveSubjectId,
}: FocusSessionProps) => {
  const [volume, setVolume] = React.useState(0.5);

  React.useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume, audioRef]);

  const currentSound = ambientSounds[currentAudioIndex];
  const progress = (pomodoro.time / (pomodoro.mode === 'work' ? pomodoro.workTime * 60 : pomodoro.breakTime * 60)) * 100;

  return (
    <TooltipProvider>
      <div className="max-w-4xl mx-auto space-y-8 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black tracking-tighter flex items-center gap-2">
              Focus Lab <Sparkles className="text-primary" size={24} />
            </h2>
            <p className="text-muted-foreground font-medium">Optimize your deep work environment.</p>
          </div>
          <div className="flex items-center gap-2">
            {setIsFocusMode && (
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-xl"
                onClick={() => setIsFocusMode(true)}
              >
                <Maximize2 size={20} />
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Timer Card */}
          <Card className="lg:col-span-2 border-none bg-background text-foreground overflow-hidden relative group">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(120,119,198,0.2),rgba(255,255,255,0))]" />
            
            {/* Progress Ring Background */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] opacity-10 pointer-events-none">
              <svg className="w-full h-full rotate-[-90deg]">
                <circle
                  cx="200"
                  cy="200"
                  r="180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeDasharray="1131"
                  strokeDashoffset={1131 * (progress / 100)}
                  className="transition-all duration-1000 ease-linear text-primary"
                />
              </svg>
            </div>

            <CardContent className="p-12 relative z-10 flex flex-col items-center justify-center min-h-[450px]">
              <motion.div 
                key={pomodoro.mode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 flex flex-col items-center gap-4"
              >
                <Badge variant="outline" className={cn(
                  "px-4 py-1.5 text-xs font-bold uppercase tracking-widest rounded-full border-white/20 bg-card",
                  pomodoro.mode === 'work' ? 'text-primary' : 'text-blue-400'
                )}>
                  {pomodoro.mode === 'work' ? (
                    <span className="flex items-center gap-2"><Brain size={14} /> Deep Work Phase</span>
                  ) : (
                    <span className="flex items-center gap-2"><Coffee size={14} /> Recovery Phase</span>
                  )}
                </Badge>

                {pomodoro.mode === 'work' && (
                  <div className="flex flex-wrap justify-center gap-2 max-w-sm">
                    {subjects.map(subject => (
                      <button
                        key={subject.id}
                        onClick={() => setActiveSubjectId(activeSubjectId === subject.id ? null : subject.id)}
                        className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all",
                          activeSubjectId === subject.id 
                            ? "bg-primary text-primary-foreground border-primary" 
                            : "bg-card text-muted-foreground border-border hover:border-white/30"
                        )}
                      >
                        {subject.name}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>

              <div className="text-[120px] font-mono font-black tracking-tighter leading-none mb-12 select-none">
                {formatTime(pomodoro.time)}
              </div>

              <div className="flex items-center gap-6">
                <Button 
                  size="icon"
                  onClick={togglePomodoro}
                  className="w-20 h-20 rounded-full bg-primary text-primary-foreground hover:scale-105 transition-transform shadow-[0_0_30px_rgba(var(--primary),0.3)]"
                >
                  {pomodoro.isActive ? <Pause size={32} /> : <Play size={32} className="ml-1" />}
                </Button>
                <Button 
                  variant="outline"
                  size="icon"
                  onClick={resetPomodoro}
                  className="w-14 h-14 rounded-full border-border bg-card hover:bg-muted text-foreground"
                >
                  <RotateCcw size={24} />
                </Button>
              </div>

              <div className="mt-12 flex items-center gap-8 text-muted-foreground">
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest mb-1">Session</span>
                  <span className="text-foreground font-bold">#4</span>
                </div>
                <div className="w-px h-8 bg-secondary" />
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest mb-1">Goal</span>
                  <span className="text-foreground font-bold">2:00h</span>
                </div>
                <div className="w-px h-8 bg-secondary" />
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest mb-1">Focus</span>
                  <span className="text-foreground font-bold">88%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sidebar: Sounds & Brain Dump */}
          <div className="space-y-6">
            {/* Ambient Sounds */}
            <Card className="border-border/50 bg-card/50 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Music size={14} /> Ambient Mix
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center text-xl",
                      isAudioPlaying ? "bg-primary/20 text-primary animate-pulse" : "bg-muted text-muted-foreground"
                    )}>
                      {currentSound.icon}
                    </div>
                    <div>
                      <p className="text-sm font-bold">{currentSound.name}</p>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                        {isAudioPlaying ? 'Playing' : 'Paused'}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full h-10 w-10"
                    onClick={() => setIsAudioPlaying(!isAudioPlaying)}
                  >
                    {isAudioPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
                  </Button>
                </div>
                
                <div className="flex items-center gap-3">
                  <Volume2 size={16} className="text-muted-foreground" />
                  <Slider 
                    value={[volume * 100]} 
                    max={100} 
                    step={1}
                    onValueChange={(val) => setVolume(val[0] / 100)}
                    className="flex-1"
                  />
                  <span className="text-[10px] font-mono font-bold w-8 text-right">
                    {Math.round(volume * 100)}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {ambientSounds.map((sound, i) => (
                    <Button
                      key={i}
                      variant={currentAudioIndex === i ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setCurrentAudioIndex(i);
                        if (!isAudioPlaying) setIsAudioPlaying(true);
                      }}
                      className="text-[10px] font-bold uppercase tracking-wider h-8"
                    >
                      {sound.name.split(' ')[0]}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Brain Dump */}
            <Card className="border-border/50 bg-card/50 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Brain size={14} /> Brain Dump
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input 
                  placeholder="Quick thought..." 
                  className="h-9 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      addBrainDump(e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                />
                <ScrollArea className="h-[120px] pr-4">
                  <div className="space-y-2">
                    {brainDumps.map(dump => (
                      <div key={dump.id} className="group flex items-center justify-between p-2 rounded-lg bg-muted/30 border border-transparent hover:border-border transition-all">
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleSpeak(dump.content)} className="text-muted-foreground hover:text-primary transition-colors">
                            <Volume2 size={12} />
                          </button>
                          <span className="text-xs font-medium">{dump.content}</span>
                        </div>
                        <button onClick={() => deleteBrainDump(dump.id)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Current Tasks */}
        <Card className="border-border/50 bg-card/50 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <CheckCircle2 size={14} /> Active Focus Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {focusItems.filter(i => !i.completed).map(item => (
                <div 
                  key={item.id} 
                  className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-transparent hover:border-primary/30 transition-all cursor-pointer group"
                  onClick={() => toggleFocus(item.id)}
                >
                  <Circle className="text-muted-foreground group-hover:text-primary transition-colors" size={18} />
                  <span className="text-sm font-medium">{item.title}</span>
                </div>
              ))}
              {focusItems.filter(i => !i.completed).length === 0 && (
                <div className="col-span-full text-center py-8 opacity-40">
                  <p className="text-sm italic">No active focus tasks. Add some in the dashboard!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Tips */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <Zap className="text-primary" size={20} />
                <h4 className="font-bold">AI Focus Tip</h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your brain works best in 90-minute ultradian cycles. Try setting your work timer to 90m for peak performance.
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-orange-500/5 border-orange-500/20">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <Coffee className="text-orange-500" size={20} />
                <h4 className="font-bold">Recovery</h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Short breaks every 25-50 minutes help maintain consistent focus levels throughout the day.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-blue-500/5 border-blue-500/20">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle2 className="text-blue-500" size={20} />
                <h4 className="font-bold">Next Milestone</h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Complete this session to hit your "Deep Work" daily goal. You're only 25 minutes away!
              </p>
            </CardContent>
          </Card>
        </div>

        <audio 
          src={currentSound.url} 
          loop 
          ref={audioRef}
        />
      </div>
    </TooltipProvider>
  );
};

export default React.memo(FocusSession);
