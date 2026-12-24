import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

/** useState die in localStorage bewaard blijft; ongeldige of ontbrekende data valt terug op `initial`. */
export function useStored<T>(
  key: string,
  initial: () => T,
  isValid: (v: unknown) => v is T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (isValid(stored)) return stored;
    } catch {
      // opslag geblokkeerd of kapot: begin opnieuw
    }
    return initial();
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // privémodus of vol: de app werkt door zonder opslag
    }
  }, [key, value]);
  // Tweede tab of venster: neem de nieuwste stand over in plaats van hem te overschrijven.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key || !e.newValue) return;
      try {
        const next: unknown = JSON.parse(e.newValue);
        if (isValid(next)) setValue(next);
      } catch {
        // onleesbaar: huidige stand houden
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, isValid]);
  return [value, setValue];
}
