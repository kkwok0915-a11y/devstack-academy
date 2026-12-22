import { createContext, useContext } from 'react';

// Holds { progress, actions }. App.jsx provides it, and every page can read it.
export const ProgressContext = createContext(null);

export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress needs a ProgressContext above it');
  return value;
}
