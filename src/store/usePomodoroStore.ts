import { create } from 'zustand';

interface PomodoroState {
  isActive: boolean;
  time: number;
  mode: 'work' | 'break';
  streak: number;
  setPomodoro: (fn: (prev: PomodoroState) => PomodoroState) => void;
  toggle: () => void;
  reset: (workTime: number, breakTime: number) => void;
}

export const usePomodoroStore = create<PomodoroState>((set) => ({
  isActive: false,
  time: 25 * 60,
  mode: 'work',
  streak: 0,
  setPomodoro: (fn) => set((state) => fn(state)),
  toggle: () => set((state) => ({ isActive: !state.isActive })),
  reset: (workTime, breakTime) => set((state) => ({ 
    time: state.mode === 'work' ? workTime * 60 : breakTime * 60, 
    isActive: false, 
    streak: 0 
  }))
}));
