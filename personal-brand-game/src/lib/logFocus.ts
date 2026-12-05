import { whenFullyMounted } from './mount';

/** Jump to a log entry from anywhere on the page (the register resets its filters first). */
export const FOCUS_LOG_EVENT = 'focus-log';

export function focusLog(n: number) {
  // The register may not be mounted yet right after load (see lib/mount.ts).
  whenFullyMounted(() => window.dispatchEvent(new CustomEvent<number>(FOCUS_LOG_EVENT, { detail: n })));
}

export const logAnchor = (n: number) => `log-${n}`;
