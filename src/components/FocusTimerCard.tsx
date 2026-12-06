import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Target, Play, Pause, RotateCcw, Maximize2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { usePomodoroStore } from '../store/usePomodoroStore';

export const FocusTimerCard = ({ appSettings, updateTimerPreset, setIsFocusModalOpen }: any) => {
  const pomodoro = usePomodoroStore();

  const formatTime = (timeInSeconds: number) => {
    const m = Math.floor(timeInSeconds / 60);
    const s = timeInSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="bg-card/60 backdrop-blur-2xl shadow-xl border-border/30 rounded-[2rem] p-4 flex flex-col overflow-hidden hover:border-primary/30 transition-all hover:shadow-2xl hover:-translate-y-1 group h-full relative">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
            <Target size={14} /> Focus Session
          </CardTitle>
          <div className={cn(
            "h-2 w-2 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.5)]",
            pomodoro.isActive ? "bg-red-500 animate-ping" : "bg-muted-foreground"
          )} />
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center py-4 relative z-10">
        <div className="text-7xl font-mono font-black tracking-tighter mb-6 tabular-nums relative">
          {formatTime(pomodoro.time)}
          <div className="absolute -inset-8 bg-primary/10 blur-3xl rounded-full pointer-events-none animate-pulse" />
        </div>
        
        <div className="flex flex-col gap-5 w-full max-w-[240px] relative z-10">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Classic', work: 25, break: 5 },
              { label: 'Deep', work: 50, break: 10 },
              { label: 'Exam', work: 90, break: 15 },
              { label: 'Sprint', work: 15, break: 2 },
            ].map((preset) => (
              <Button 
                key={preset.label}
                variant="ghost" 
                size="sm" 
                onClick={() => updateTimerPreset(preset.work, preset.break)}
                className="text-[9px] font-black uppercase tracking-widest h-8 border border-white/5 hover:bg-accent"
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Button 
              size="icon"
              onClick={pomodoro.toggle}
              className="rounded-2xl w-14 h-14 bg-primary text-primary-foreground shadow-xl shadow-primary/30 hover:scale-110 active:scale-95 transition-all"
            >
              {pomodoro.isActive ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
            </Button>
            <div className="flex flex-row gap-2 flex-1">
              <Button 
                size="icon"
                variant="outline"
                onClick={() => pomodoro.reset(appSettings.pomodoroWork, appSettings.pomodoroBreak)}
                className="rounded-xl w-10 h-10 border-border/50 hover:bg-accent transition-colors flex-1"
              >
                <RotateCcw size={18} />
              </Button>
              <Button 
                size="icon"
                variant="outline"
                onClick={() => setIsFocusModalOpen(true)}
                className="rounded-xl w-10 h-10 border-border/50 hover:bg-accent transition-colors flex-1"
              >
                <Maximize2 size={18} />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
