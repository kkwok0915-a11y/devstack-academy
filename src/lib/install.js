import { useSyncExternalStore } from 'react';
import { isEmbedded } from './browser.js';

// The offer of the browser to install the site as an app. Not all browsers make one. It can
// arrive before React has started, so it is caught here.
let offer = null;
const listeners = new Set();

function setOffer(event) {
  offer = event;
  for (const listener of listeners) listener();
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  setOffer(event);
});
window.addEventListener('appinstalled', () => setOffer(null));

export const useInstallOffer = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => offer
  );

export async function install() {
  await offer?.prompt();
  setOffer(null); // an offer can be used only once
}

export const isInstalled =
  window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// An iPad says that it is a Mac, but no Mac has a touch screen.
export const isApple =
  /iPhone|iPad/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

// Keeps a copy of the site for the time without a connection. See tools/sw.js.
export function keepOffline() {
  if (isEmbedded || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => registration.update()) // looks for a new version right away
      .catch(() => {
        // Without it, the site works as before, but only with a connection.
      });
  });
}
