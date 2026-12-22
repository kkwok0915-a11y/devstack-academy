import { useSyncExternalStore } from 'react';

const query = window.matchMedia('(prefers-color-scheme: dark)');

function subscribe(onChange) {
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

// Your own choice wins. Without one, the site follows the device.
export function useIsDark(theme) {
  const deviceIsDark = useSyncExternalStore(subscribe, () => query.matches);
  return theme ? theme === 'dark' : deviceIsDark;
}
