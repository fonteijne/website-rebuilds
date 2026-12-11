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
 *
 * Jumps: an element that goes from below the viewport to above it without ever intersecting (an
 * instant anchor jump or scrollIntoView without Lenis) gets no IntersectionObserver callback. So
 * 150 ms after scrolling stops, the elements still waiting are checked once (a cheap rect read on a
 * clean layout; the scroll handler itself only resets a timer) and those above the viewport count
 * as entered too.
 */
export function observeOnce(
  targets: Element[],
  onEnter: (entered: Element[]) => void,
  /** Bottom inset: -10% fires when the element's top passes 90% of the viewport height. */
  rootMargin = "0px 0px -10% 0px",
): () => void {
  if (!targets.length) return () => {};
  const waiting = new Set(targets);
  let timer = 0;
  const stopJumps = () => {
    window.clearTimeout(timer);
    window.removeEventListener("scroll", onScroll);
  };
  const flush = (hits: Element[]) => {
    hits.forEach((t) => {
      io.unobserve(t);
      waiting.delete(t);
    });
    if (!waiting.size) stopJumps();
    hits.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    onEnter(hits);
  };
  const io = new IntersectionObserver(
    (entries) => {
      const hits = entries
        .filter((e) => waiting.has(e.target))
        .filter((e) => e.isIntersecting || e.boundingClientRect.bottom < (e.rootBounds?.top ?? 0))
        .map((e) => e.target);
      if (hits.length) flush(hits);
    },
    { rootMargin },
  );
  const checkJumped = () => {
    const above = Array.from(waiting).filter((t) => t.getBoundingClientRect().bottom < 0);
    if (above.length) flush(above);
  };
  function onScroll() {
    window.clearTimeout(timer);
    timer = window.setTimeout(checkJumped, 150);
  }
  targets.forEach((t) => io.observe(t));
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    stopJumps();
    io.disconnect();
  };
}
