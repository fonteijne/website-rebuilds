import { useSyncExternalStore } from 'react';

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PwaState {
  /** Er staat een nieuwe versie klaar. */
  updateReady: boolean;
  installed: boolean;
}

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

let state: PwaState = { updateReady: false, installed: isStandalone() };
let waiting: ServiceWorker | null = null;
let installPrompt: InstallPrompt | null = null;
const listeners = new Set<() => void>();
const set = (change: Partial<PwaState>) => {
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
};

export const isApple =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export function startPwa() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event as InstallPrompt;
  });
  window.addEventListener('appinstalled', () => set({ installed: true }));

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  // De eerste worker die de pagina overneemt is de installatie, elke volgende een update.
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled) window.location.reload();
    controlled = true;
  });

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      const check = () => {
        // Zonder controller is dit de allereerste installatie, geen update.
        if (registration.waiting && navigator.serviceWorker.controller) {
          waiting = registration.waiting;
          set({ updateReady: true });
        }
      };
      check();
      registration.addEventListener('updatefound', () => {
        registration.installing?.addEventListener('statechange', check);
      });
      // Vanaf het beginscherm blijft de app lang open; kijk bij terugkomst.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {});
      });
    } catch {
      // Geen service worker: het spel werkt dan alleen online.
    }
  });
}

export const applyUpdate = () => waiting?.postMessage('activate');

/** Toont de installatievraag van de browser. False als die er niet is. */
export async function askInstall(): Promise<boolean> {
  if (!installPrompt) return false;
  const prompt = installPrompt;
  installPrompt = null;
  await prompt.prompt();
  await prompt.userChoice;
  return true;
}

export function usePwa(): PwaState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
}
