import { scrollToEl } from '../components/SmoothScroll';
import { isFullyMounted, whenFullyMounted } from './mount';

/**
 * In-page navigation that works the same with and without Lenis:
 * smooth-scroll to the target, move keyboard focus there and update the URL hash.
 */
export function goToHash(hash: string, push = true) {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  if (!id) return;
  // The target may live in a section that is not mounted yet (see lib/mount.ts).
  whenFullyMounted(() => {
    const el = document.getElementById(id);
    if (!el) return;
    scrollToEl(el, id === 'top' ? -1000 : -72);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    if (push) history.pushState(null, '', `#${id}`);
  });
}

/** Delegated click handler for plain in-page links (a[href^="#"]). */
export function onAnchorClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
  if (!a) return;
  const hash = a.getAttribute('href') ?? '';
  if (hash.length < 2) return;
  if (isFullyMounted() && !document.getElementById(decodeURIComponent(hash.slice(1)))) return;
  e.preventDefault();
  goToHash(hash);
}
