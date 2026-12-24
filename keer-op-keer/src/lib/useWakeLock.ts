import { useEffect } from 'react';

/** Houdt het scherm aan zolang de app zichtbaar is (waar de browser dat ondersteunt). */
export function useWakeLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let stopped = false;
    let busy = false;
    const request = async () => {
      if (busy || (lock && !lock.released) || document.visibilityState !== 'visible') return;
      busy = true;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (stopped) void next.release();
        else lock = next;
      } catch {
        // geweigerd, bijv. in energiebesparingsmodus; de volgende tik probeert het opnieuw
      } finally {
        busy = false;
      }
    };
    void request();
    document.addEventListener('visibilitychange', request);
    document.addEventListener('click', request);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', request);
      document.removeEventListener('click', request);
      void lock?.release();
    };
  }, [enabled]);
}
