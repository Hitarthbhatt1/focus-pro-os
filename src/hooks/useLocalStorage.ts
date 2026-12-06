import { useState, useEffect, useCallback } from 'react';

const getNamespacedKey = (rawKey: string) => {
  if (rawKey === 'current_user' || rawKey === 'admin_users' || rawKey.startsWith('admin_') || rawKey === 'focus_profiles') return rawKey;
  try {
    const userStr = localStorage.getItem('current_user');
    if (userStr && userStr !== 'undefined') {
      const user = JSON.parse(userStr);
      if (user && user.id && user.role !== 'admin') {
        let activeProfile = localStorage.getItem(`${user.id}_active_profile`);
        if (activeProfile) {
           try { activeProfile = JSON.parse(activeProfile); } catch(e) {}
        }
        if (activeProfile && activeProfile !== 'default') {
           return `${user.id}_profile_${activeProfile}_${rawKey}`;
        }
        return `${user.id}_${rawKey}`;
      }
      const viewingUserId = localStorage.getItem('admin_viewing_user_id');
      if (user && user.role === 'admin' && viewingUserId) {
        return `${viewingUserId}_${rawKey}`;
      }
    }
  } catch (e) {
  }
  return rawKey;
};

export function useLocalStorage<T>(rawKey: string, initialValue: T) {
  const [key, setKey] = useState(() => getNamespacedKey(rawKey));

  useEffect(() => {
    const handleStorageChange = () => {
      const newKey = getNamespacedKey(rawKey);
      if (newKey !== key) {
        setKey(newKey);
      }
    };
    
    window.addEventListener('local-storage-changed', handleStorageChange);
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('local-storage-changed', handleStorageChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [rawKey, key]);

  const [state, setState] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved && saved !== 'undefined' ? JSON.parse(saved) : initialValue;
    } catch (e) {
      console.error(`Failed to load ${key} from localStorage`, e);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved && saved !== 'undefined') {
        setState(JSON.parse(saved));
      } else {
        setState(initialValue);
      }
    } catch (e) {
      console.error(e);
    }
  }, [key]);

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(state) : value;
      setState(valueToStore);
      localStorage.setItem(key, JSON.stringify(valueToStore));
      window.dispatchEvent(new Event('local-storage-changed'));
    } catch (error) {
      console.error(`Failed to save ${key} to localStorage`, error);
    }
  }, [key, state]);

  return [state, setValue] as const;
}

