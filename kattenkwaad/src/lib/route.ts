import { useSyncExternalStore } from 'react';
import { TIERS } from '../content.ts';
import type { TierId } from '../game/types.ts';

export type Route = { tier: TierId; level: number } | 'album' | null;

export const ALBUM = '#/katten';

export const hrefFor = (tier: TierId, level: number) => `#/${tier}/${level}`;

function parse(hash: string): Route {
  if (hash === ALBUM) return 'album';
  const [, tier, level] = /^#\/([a-z]+)\/([1-9]\d{0,8})$/.exec(hash) ?? [];
  return TIERS.some(({ id }) => id === tier) ? { tier: tier as TierId, level: Number(level) } : null;
}

const subscribe = (listener: () => void) => {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
};

export function useRoute(): Route {
  return parse(useSyncExternalStore(subscribe, () => window.location.hash));
}

/** Vervangt de huidige stap, zodat 'terug' niet door alle gespeelde levels loopt. */
export const replaceRoute = (href: string) => window.location.replace(href);

let cameFromHome = false;
export const leaveHome = () => {
  cameFromHome = true;
};

/** Eén stap terug als het beginscherm erachter zit, anders vervangen (gedeelde link). */
export function goHome() {
  if (cameFromHome) window.history.back();
  else replaceRoute('#/');
  cameFromHome = false;
}
