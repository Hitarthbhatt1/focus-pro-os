import React, { useEffect, useRef } from 'react';
import { usePomodoroStore } from '../store/usePomodoroStore';
import { StudySession } from '../types';
import { toast } from 'sonner';

export const PomodoroEngine = ({ appSettings, activeSubjectId, setStudySessions, gainXP, addNotification }: any) => {
  const isActive = usePomodoroStore(state => state.isActive);
  const time = usePomodoroStore(state => state.time);
  const mode = usePomodoroStore(state => state.mode);
  const setPomodoro = usePomodoroStore(state => state.setPomodoro);

  const lastTickRef = useRef(Date.now());
  const requestRef = useRef<number>(0);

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
        lastTickRef.current = now;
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
  }, [isActive, setPomodoro]);

  useEffect(() => {
    if (isActive && time === 0) {
      const nextMode = mode === 'work' ? 'break' : 'work';
      const calculatedBreak = Math.max(1, appSettings.pomodoroBreak);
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
  }, [time, isActive, mode, appSettings, activeSubjectId, setPomodoro, setStudySessions, gainXP, addNotification]);

  useEffect(() => {
    if (!isActive) {
      setPomodoro(prev => ({ ...prev, time: prev.mode === 'work' ? appSettings.pomodoroWork * 60 : appSettings.pomodoroBreak * 60 }));
    }
  }, [appSettings.pomodoroWork, appSettings.pomodoroBreak]);

  return null;
};
