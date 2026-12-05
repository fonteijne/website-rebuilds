/**
 * Progressive mounting: the page renders the hero first and adds the remaining
 * sections in small steps right after the first paint, so the first render and
 * layout stay short (performance budget: TBT). Anything that needs an element
 * further down the page (anchor links, "Logboek #n" references) waits here until
 * every section is mounted; asking for it makes the page mount the rest at once.
 */
let fullyMounted = false;
let requestAll: (() => void) | null = null;
const queue: (() => void)[] = [];

export const isFullyMounted = () => fullyMounted;

/** Run `fn` once every section is in the DOM (now, if that is already the case). */
export function whenFullyMounted(fn: () => void) {
  if (fullyMounted) return fn();
  queue.push(fn);
  requestAll?.();
}

/** App registers how to mount everything immediately. */
export function onMountAllRequest(fn: () => void) {
  requestAll = fn;
  return () => {
    if (requestAll === fn) requestAll = null;
  };
}

/** App calls this after the commit that added the last section. */
export function markFullyMounted() {
  fullyMounted = true;
  for (const fn of queue.splice(0)) fn();
}
