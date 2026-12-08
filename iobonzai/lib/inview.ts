/**
 * One-shot "entered the viewport" notifications with IntersectionObserver.
 *
 * Used for reveal-once effects instead of ScrollTrigger (gsap-performance): ScrollTrigger
 * measures the layout synchronously when each trigger is created, which turned ~40 reveal
 * triggers into a long task during hydration. IntersectionObserver reports asynchronously and
 * never forces a layout.
 *
 * `onEnter` gets every element that entered in the same frame, in document order, so callers can
 * stagger them (the ScrollTrigger.batch behaviour). Elements already above the viewport when
 * observation starts (reload halfway down the page) count as entered.
 */
export function observeOnce(
  targets: Element[],
  onEnter: (entered: Element[]) => void,
  /** Bottom inset: -10% fires when the element's top passes 90% of the viewport height. */
  rootMargin = "0px 0px -10% 0px",
): () => void {
  if (!targets.length) return () => {};
  const io = new IntersectionObserver(
    (entries) => {
      const hits = entries
        .filter((e) => e.isIntersecting || e.boundingClientRect.bottom < (e.rootBounds?.top ?? 0))
        .map((e) => e.target);
      if (!hits.length) return;
      hits.forEach((t) => io.unobserve(t));
      hits.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      onEnter(hits);
    },
    { rootMargin },
  );
  targets.forEach((t) => io.observe(t));
  return () => io.disconnect();
}
