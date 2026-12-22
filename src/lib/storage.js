import { useEffect, useState } from 'react';

// Browser storage can be full, blocked or damaged, so every read and write is
// guarded. If it fails, the site still works. It just forgets.
export function readJson(storage, key) {
  try {
    const text = window[storage].getItem(key);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function writeJson(storage, key, value) {
  try {
    if (value === null) window[storage].removeItem(key);
    else window[storage].setItem(key, JSON.stringify(value));
  } catch {
    // Nothing useful to do here.
  }
}

// Works like useState, but survives a page reload until the tab is closed.
// Use it for half-finished answers.
export function useSessionState(key, initial) {
  const [value, setValue] = useState(() => readJson('sessionStorage', key) ?? initial);

  useEffect(() => {
    writeJson('sessionStorage', key, value);
  }, [key, value]);

  return [value, setValue];
}
