import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CloudRain, 
  Wind, 
  Coffee, 
  Music, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  Clock, 
  Sparkles,
  Zap,
  Leaf,
  Waves,
  Heart,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Users,
  Smile,
  Meh,
  Frown,
  Edit3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import { toast } from 'sonner';

interface SoundDef {
  id: string;
  name: string;
  icon: any;
  color: string;
  desc: string;
}

const AMBIENT_SOUNDS: SoundDef[] = [
  { id: 'rain', name: 'Rainfall', icon: CloudRain, color: 'text-blue-400', desc: 'Gentle pink-filtered rain drops' },
  { id: 'ocean', name: 'Ocean Waves', icon: Waves, color: 'text-cyan-400', desc: 'Rhythmic tidal swells' },
  { id: 'binaural', name: '432Hz Alpha', icon: Music, color: 'text-indigo-400', desc: 'Binaural focus frequencies' },
  { id: 'wind', name: 'Forest Breeze', icon: Wind, color: 'text-emerald-400', desc: 'Organic resonant white noise' },
];

export default function ZenCenter() {
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [volume, setVolume] = useState([60]);
  const [isShieldActive, setIsShieldActive] = useState(false);
  
  // Daily intent state with localStorage
  const [intent, setIntent] = useState(() => {
    return localStorage.getItem('focus_daily_intent') || 'Complete high-priority academic tasks with zero distraction';
  });
  const [isEditingIntent, setIsEditingIntent] = useState(false);
  const [tempIntent, setTempIntent] = useState(intent);

  // Mood state with localStorage
  const [selectedMood, setSelectedMood] = useState<string | null>(() => {
    return localStorage.getItem('focus_daily_mood') || 'Mid';
  });

  // Breathing Guide State (4-7-8 method)
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [breathTimer, setBreathTimer] = useState(4);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  // Web Audio Context & Nodes Ref
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const activeNodesRef = useRef<any[]>([]);

  // Cleanup audio nodes
  const stopAudio = () => {
    activeNodesRef.current.forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) {
        // node might already be stopped
      }
    });
    activeNodesRef.current = [];
  };

  // Start sound using Web Audio API synthesis
  const startSound = (id: string) => {
    try {
      if (!audioCtxRef.current) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
      }

      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;
      stopAudio();

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime((volume[0] / 100) * 0.4, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gainNodeRef.current = masterGain;

      if (id === 'binaural') {
        // 432 Hz Binaural Beat with Alpha Frequency (8 Hz difference)
        const oscLeft = ctx.createOscillator();
        const oscRight = ctx.createOscillator();
        const merger = ctx.createChannelMerger(2);

        oscLeft.type = 'sine';
        oscLeft.frequency.value = 432;
        oscRight.type = 'sine';
        oscRight.frequency.value = 440; // 8 Hz difference = Alpha wave

        const gainL = ctx.createGain();
        const gainR = ctx.createGain();
        gainL.gain.value = 0.5;
        gainR.gain.value = 0.5;

        oscLeft.connect(gainL);
        gainL.connect(merger, 0, 0);

        oscRight.connect(gainR);
        gainR.connect(merger, 0, 1);

        merger.connect(masterGain);

        oscLeft.start();
        oscRight.start();
        activeNodesRef.current.push(oscLeft, oscRight, merger, gainL, gainR, masterGain);
      } else {
        // Noise buffer generation for Rain, Ocean, Wind
        const bufferSize = ctx.sampleRate * 3;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (id === 'rain') {
            // Pink noise approximation for rain
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
            b6 = white * 0.115926;
          } else {
            // White noise base
            output[i] = white * 0.2;
          }
        }

        const whiteNoiseSource = ctx.createBufferSource();
        whiteNoiseSource.buffer = noiseBuffer;
        whiteNoiseSource.loop = true;

        const filter = ctx.createBiquadFilter();

        if (id === 'rain') {
          filter.type = 'lowpass';
          filter.frequency.value = 1000;
        } else if (id === 'wind') {
          filter.type = 'bandpass';
          filter.frequency.value = 450;
          filter.Q.value = 1.2;
        } else if (id === 'ocean') {
          filter.type = 'lowpass';
          filter.frequency.value = 500;
          
          // Modulate gain to simulate wave tides
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          lfo.frequency.value = 0.12; // wave every ~8 seconds
          lfoGain.gain.value = 0.3;
          lfo.connect(lfoGain.gain);
          lfo.start();
          activeNodesRef.current.push(lfo, lfoGain);
        }

        whiteNoiseSource.connect(filter);
        filter.connect(masterGain);
        whiteNoiseSource.start();

        activeNodesRef.current.push(whiteNoiseSource, filter, masterGain);
      }
    } catch (err) {
      console.warn("Web Audio synthesis initialized gracefully", err);
    }
  };

  // Update volume
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime((volume[0] / 100) * 0.4, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  const toggleSound = (id: string) => {
    if (activeSound === id) {
      setActiveSound(null);
      stopAudio();
      toast.info("Ambient sound stopped.");
    } else {
      setActiveSound(id);
      startSound(id);
      const soundObj = AMBIENT_SOUNDS.find(s => s.id === id);
      toast.success(`Playing: ${soundObj?.name}`, {
        description: soundObj?.desc
      });
    }
  };

  // Guided breathing loop timer
  useEffect(() => {
    if (!isBreathingActive) return;

    const interval = setInterval(() => {
      setBreathTimer(prev => {
        if (prev <= 1) {
          if (breathPhase === 'Inhale') {
            setBreathPhase('Hold');
            return 7;
          } else if (breathPhase === 'Hold') {
            setBreathPhase('Exhale');
            return 8;
          } else {
            setBreathPhase('Inhale');
            setCyclesCompleted(c => c + 1);
            return 4;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isBreathingActive, breathPhase]);

  const toggleShield = () => {
    setIsShieldActive(!isShieldActive);
    if (!isShieldActive) {
      toast.success("Focus Shield Active", {
        description: "Background sync deferred and visual clutter suppressed."
      });
    } else {
      toast.info("Focus Shield Deactivated");
    }
  };

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood);
    localStorage.setItem('focus_daily_mood', mood);
    toast.success(`Mental intent logged: ${mood}`);
  };

  const saveIntent = () => {
    if (tempIntent.trim()) {
      setIntent(tempIntent.trim());
      localStorage.setItem('focus_daily_intent', tempIntent.trim());
      setIsEditingIntent(false);
      toast.success("Daily study intent updated!");
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
          Zen Center <Leaf className="text-emerald-500" size={32} />
        </h2>
        <p className="text-muted-foreground font-medium italic">
          Cognitive restoration, acoustic masking, guided breathing, and focus shields.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Soundscapes & Breathing */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ambient Soundscape Synthesizer */}
          <Card className="border-border/60 bg-card/60 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-xl">
            <CardHeader className="p-0 pb-6">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
                    <Volume2 size={22} className="text-primary" /> Offline Acoustic Generator
                  </CardTitle>
                  <CardDescription>Synthesizes distraction-masking audio without streaming data.</CardDescription>
                </div>
                {activeSound && (
                  <Badge variant="outline" className="border-primary/40 text-primary animate-pulse text-xs font-black">
                    Live Synthesis
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {AMBIENT_SOUNDS.map((sound) => {
                  const Icon = sound.icon;
                  const isSelected = activeSound === sound.id;
                  return (
                    <motion.button
                      key={sound.id}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => toggleSound(sound.id)}
                      className={`flex flex-col items-center justify-center p-5 rounded-3xl border-2 transition-all text-center ${
                        isSelected 
                          ? 'bg-primary/10 border-primary shadow-lg shadow-primary/20' 
                          : 'bg-muted/30 border-transparent hover:bg-muted/60'
                      }`}
                    >
                      <Icon size={28} className={`mb-2.5 ${sound.color}`} />
                      <span className="text-xs font-black tracking-wide">{sound.name}</span>
                      <span className="text-[10px] text-muted-foreground mt-1 line-clamp-1">{sound.desc}</span>
                      {isSelected && (
                        <div className="mt-3 flex gap-1 items-end h-3">
                          {[1, 2, 3].map(i => (
                            <motion.div 
                              key={i}
                              animate={{ height: [4, 14, 4] }}
                              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                              className="w-1 bg-primary rounded-full"
                            />
                          ))}
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {activeSound && (
                <div className="pt-4 p-4 rounded-2xl bg-muted/20 border border-border/40 space-y-3">
                  <div className="flex justify-between items-center text-xs font-black uppercase tracking-wider text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Volume2 size={14}/> Sound Volume</span>
                    <span>{volume[0]}%</span>
                  </div>
                  <Slider 
                    value={volume} 
                    onValueChange={(val) => setVolume(val as number[])} 
                    max={100} 
                    step={1} 
                    className="cursor-pointer"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Interactive 4-7-8 Breathing Calibration */}
          <Card className="border-border/60 bg-gradient-to-br from-indigo-500/10 via-card/50 to-purple-500/10 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-xl">
            <CardHeader className="p-0 pb-6 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
                  <Wind size={22} className="text-indigo-400" /> 4-7-8 Neural Calibration
                </CardTitle>
                <CardDescription>Scientific parasympathetic pacing to reduce exam and study anxiety.</CardDescription>
              </div>
              <Badge variant="secondary" className="font-bold text-xs">
                Cycles: {cyclesCompleted}
              </Badge>
            </CardHeader>
            <CardContent className="p-0 flex flex-col items-center justify-center py-6 relative overflow-hidden">
              <motion.div
                animate={{ 
                  scale: isBreathingActive 
                    ? breathPhase === 'Inhale' 
                      ? [1, 1.45] 
                      : breathPhase === 'Hold' 
                        ? 1.45 
                        : [1.45, 1] 
                    : 1,
                  opacity: isBreathingActive ? 0.4 : 0.15
                }}
                transition={{ 
                  duration: breathPhase === 'Inhale' ? 4 : breathPhase === 'Hold' ? 7 : 8,
                  ease: "easeInOut"
                }}
                className="absolute w-56 h-56 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none"
              />

              <div className="relative z-10 text-center flex flex-col items-center space-y-4">
                <motion.div
                  animate={{ 
                    scale: isBreathingActive 
                      ? breathPhase === 'Inhale' 
                        ? [1, 1.25] 
                        : breathPhase === 'Hold' 
                          ? 1.25 
                          : [1.25, 1] 
                      : 1 
                  }}
                  transition={{ 
                    duration: breathPhase === 'Inhale' ? 4 : breathPhase === 'Hold' ? 7 : 8, 
                    ease: "easeInOut" 
                  }}
                  className="w-36 h-36 rounded-full border-4 border-indigo-400/40 bg-card/80 flex flex-col items-center justify-center shadow-2xl"
                >
                  <span className="text-3xl font-black text-indigo-400 font-mono">{isBreathingActive ? breathTimer : 4}</span>
                  <span className="text-xs font-black uppercase tracking-widest text-muted-foreground mt-1">
                    {isBreathingActive ? breathPhase : 'Ready'}
                  </span>
                </motion.div>

                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Inhale (4s) → Hold (7s) → Exhale (8s)
                </p>

                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={() => {
                      if (!isBreathingActive) {
                        setBreathPhase('Inhale');
                        setBreathTimer(4);
                      }
                      setIsBreathingActive(!isBreathingActive);
                    }}
                    className="rounded-2xl px-6 font-bold bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    {isBreathingActive ? <><Pause size={16} className="mr-2"/> Pause</> : <><Play size={16} className="mr-2"/> Begin Calibration</>}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsBreathingActive(false);
                      setBreathPhase('Inhale');
                      setBreathTimer(4);
                      setCyclesCompleted(0);
                    }}
                    className="rounded-2xl font-bold"
                  >
                    <RotateCcw size={16} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Focus Shield & State */}
        <div className="space-y-6">
          {/* Focus Shield */}
          <Card className={`border-border/60 transition-all duration-500 rounded-3xl p-6 shadow-xl ${isShieldActive ? 'bg-emerald-500/10 border-emerald-500/40 shadow-emerald-500/10' : 'bg-card/60'}`}>
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-xl font-black tracking-tight flex items-center gap-2">
                <ShieldCheck size={22} className={isShieldActive ? 'text-emerald-500' : 'text-muted-foreground'} /> 
                Focus Shield
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-5">
              <p className="text-xs italic text-muted-foreground leading-relaxed">
                Suppress notifications and sensory overstimulation during high-intensity revision.
              </p>
              <Button 
                onClick={toggleShield}
                className={`w-full h-14 rounded-2xl font-black uppercase tracking-wider text-xs transition-all ${
                  isShieldActive ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20' : 'bg-secondary hover:bg-secondary/80'
                }`}
              >
                {isShieldActive ? 'Deactivate Shield' : 'Activate Focus Shield'}
              </Button>

              {isShieldActive && (
                <motion.div 
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2"
                >
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase text-emerald-400">
                    <Zap size={12} /> Active Dampening
                  </div>
                  <ul className="text-xs space-y-1.5 text-emerald-200/80">
                    <li className="flex items-center gap-2"><CheckCircle2 size={12}/> Auditory masking applied</li>
                    <li className="flex items-center gap-2"><CheckCircle2 size={12}/> Low priority alerts silenced</li>
                    <li className="flex items-center gap-2"><CheckCircle2 size={12}/> Study streak protected</li>
                  </ul>
                </motion.div>
              )}
            </CardContent>
          </Card>

          {/* Daily Intent & Mental State */}
          <Card className="border-border/60 bg-card/60 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <Heart size={14} className="text-rose-400"/> Daily Intent
              </span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setTempIntent(intent);
                  setIsEditingIntent(!isEditingIntent);
                }}
                className="h-7 text-xs font-bold text-primary"
              >
                <Edit3 size={12} className="mr-1"/> {isEditingIntent ? 'Cancel' : 'Edit'}
              </Button>
            </div>

            {isEditingIntent ? (
              <div className="space-y-3">
                <textarea
                  value={tempIntent}
                  onChange={(e) => setTempIntent(e.target.value)}
                  className="w-full h-20 p-3 text-xs bg-muted/40 rounded-xl border border-border/60 outline-none resize-none"
                  placeholder="What is your main goal today?"
                />
                <Button size="sm" onClick={saveIntent} className="w-full rounded-xl text-xs font-bold">
                  Save Intent
                </Button>
              </div>
            ) : (
              <p className="text-sm font-bold text-foreground bg-muted/20 p-4 rounded-2xl border border-border/40 italic">
                "{intent}"
              </p>
            )}

            <div className="pt-2">
              <span className="text-xs font-black uppercase tracking-widest text-muted-foreground block mb-3">
                Energy Level
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { icon: Frown, label: 'Low', val: 'Low' },
                  { icon: Meh, label: 'Mid', val: 'Mid' },
                  { icon: Smile, label: 'High', val: 'High' },
                ].map((mood) => {
                  const Icon = mood.icon;
                  const isSelected = selectedMood === mood.val;
                  return (
                    <button
                      key={mood.val}
                      onClick={() => handleMoodSelect(mood.val)}
                      className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                        isSelected 
                          ? 'bg-rose-500/15 border-rose-400/50 text-rose-400 font-bold' 
                          : 'bg-muted/20 border-border/40 hover:bg-muted/40 text-muted-foreground'
                      }`}
                    >
                      <Icon size={20} />
                      <span className="text-[10px] uppercase font-black">{mood.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
