import { useState, useCallback } from 'react';

const PREFIX = 'sms_';

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(PREFIX + key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value) => {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(valueToStore));
      } catch (e) {
        console.warn('localStorage write failed', e);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
}

export const ls = {
  get(key, def = []) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + key)) || def;
    } catch {
      return def;
    }
  },
  set(key, val) {
    localStorage.setItem(PREFIX + key, JSON.stringify(val));
  },
  getObj(key, def = {}) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + key)) || def;
    } catch {
      return def;
    }
  },
  setObj(key, val) {
    localStorage.setItem(PREFIX + key, JSON.stringify(val));
  },
};
