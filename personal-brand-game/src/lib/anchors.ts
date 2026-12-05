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
    // A section heading: scroll to its section instead. The section is never transformed (the heading may
    // still wait for its reveal, 28px lower), and its own top padding keeps the eyebrow clear of the header.
    const section = el.closest('section');
    const toSection = !!section && section.getAttribute('aria-labelledby') === id;
    if (id === 'top') scrollToEl(el, -1000);
    else if (toSection) scrollToEl(section, -16);
    else scrollToEl(el, -80);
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
