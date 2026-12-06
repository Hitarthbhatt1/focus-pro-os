import React, { useEffect, useRef, useState } from 'react';
import { usePomodoroStore } from '../store/usePomodoroStore';
import { StudySession } from '../types';
import { toast } from 'sonner';
import { Slider } from './ui/slider';
import { Flame } from 'lucide-react';

export const PomodoroEngine = ({ appSettings, activeSubjectId, setStudySessions, gainXP, addNotification }: any) => {
  const isActive = usePomodoroStore(state => state.isActive);
  const time = usePomodoroStore(state => state.time);
  const mode = usePomodoroStore(state => state.mode);
  const streak = usePomodoroStore(state => state.streak);
  const setPomodoro = usePomodoroStore(state => state.setPomodoro);
  
  const lastTickRef = useRef(Date.now());
  const requestRef = useRef<number>(0);
  const [intensity, setIntensity] = useState([1]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!isActive) return;
    lastTickRef.current = Date.now();
    
    const tick = () => {
      const now = Date.now();
      if (now - lastTickRef.current >= 1000) {
        lastTickRef.current = now; // Update immediately to prevent drift
        setPomodoro(prev => {
          if (prev.time <= 0) return prev;
          return { ...prev, time: prev.time - 1 };
        });
      }
      requestRef.current = requestAnimationFrame(tick);
    };
    
    requestRef.current = requestAnimationFrame(tick);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isActive, setPomodoro]); // DO NOT depend on time, or it will restart the loop every second

  useEffect(() => {
    if (isActive && time === 0) {
      const nextMode = mode === 'work' ? 'break' : 'work';
      
      let calculatedBreak = appSettings.pomodoroBreak;
      if (mode === 'work') {
        // Adjust break duration based on work duration and focus intensity
        calculatedBreak = Math.max(1, Math.round(appSettings.pomodoroBreak * intensity[0]));
      }
      
      const nextTime = nextMode === 'work' ? appSettings.pomodoroWork * 60 : calculatedBreak * 60;
      
      setPomodoro(prev => ({
        ...prev,
        mode: nextMode,
        time: nextTime,
        isActive: false,
        streak: nextMode === 'break' ? prev.streak + 1 : prev.streak
      }));

      const notificationTitle = mode === 'work' ? 'Focus Session Complete' : 'Break Complete';
      const notificationBody = mode === 'work' 
        ? `You focused for ${appSettings.pomodoroWork} minutes. Time for a ${calculatedBreak}-minute break!` 
        : 'Break is over. Time to get back to work!';

      if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(notificationTitle, { body: notificationBody });
      }

      // Record Study Session
      if (mode === 'work') {
        const session: StudySession = {
          id: Date.now().toString(),
          subjectId: activeSubjectId || 'other',
          duration: appSettings.pomodoroWork,
          date: new Date().toISOString(),
          mode: 'work'
        };
        setStudySessions((prev: any) => [session, ...prev]);
        gainXP(appSettings.pomodoroWork * 10);
        toast.success(`Focused for ${appSettings.pomodoroWork} minutes! Session recorded. +${appSettings.pomodoroWork * 10} XP`);
      }
      
      addNotification(`${mode === 'work' ? 'Work session finished! Time for a break.' : 'Break finished! Back to work.'}`);
    }
  }, [time, isActive, mode, appSettings, activeSubjectId, setPomodoro, setStudySessions, gainXP, addNotification, intensity]);

  // Handle preset changes when not active
  useEffect(() => {
    if (!isActive) {
      setPomodoro(prev => ({ ...prev, time: prev.mode === 'work' ? appSettings.pomodoroWork * 60 : appSettings.pomodoroBreak * 60 }));
    }
  }, [appSettings.pomodoroWork, appSettings.pomodoroBreak]);

  return (
    <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground bg-card/50 px-3 py-1.5 rounded-full border border-border/50 backdrop-blur-sm w-max">
      <Flame size={14} className={intensity[0] > 1.5 ? "text-orange-500" : "text-primary"} />
      <span className="font-bold text-xs uppercase tracking-wider">Focus Intensity: {intensity[0].toFixed(1)}x</span>
      <div className="w-24 ml-2">
        <Slider
          min={0.5}
          max={3}
          step={0.1}
          value={intensity}
          onValueChange={(val) => setIntensity(val as number[])}
        />
      </div>
    </div>
  );
};
