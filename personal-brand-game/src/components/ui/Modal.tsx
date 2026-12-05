import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { lockScroll } from '../SmoothScroll';

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

const focusables = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);

/**
 * Accessible modal on a non-modal <dialog> (show()) in a portal, with its own backdrop, focus trap,
 * Esc to close, aria-modal="true" and focus return to the opener. Lenis is paused while open.
 *
 * Why not showModal(): making the rest of the page inert recalculates the style of the whole
 * document on open and on close. On this page (~2,600 elements) that measured 140–260 ms per open
 * and 105–170 ms per close on a 4x throttled CPU, so the dialog alone broke the INP budget
 * (< 200 ms). show() plus a backdrop element: about 20 ms. The portal keeps `position: fixed`
 * relative to the viewport, even inside sections that GSAP has transformed.
 */
export default function Modal({
  open,
  onClose,
  afterClose,
  title,
  children,
  className = '',
}: {
  open: boolean;
  onClose: () => void;
  /** Runs once per close, after focus went back to the opener: move focus somewhere that still exists. */
  afterClose?: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      d.show();
      lockScroll(true);
      // Same intent as autoFocus on the first field; else the first control (the close button).
      const first = d.querySelector<HTMLElement>('input:not([type="hidden"]):not([disabled]),textarea,select') ?? focusables(d)[0];
      first?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  // Focus trap and Esc while open (a non-modal dialog gets neither from the browser).
  useEffect(() => {
    const d = ref.current;
    if (!open || !d) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        d.close();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables(d);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && d.contains(active);
      if (e.shiftKey && (!inside || active === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    // Anything that still moves focus behind the dialog (a screen reader, a script) is sent back in.
    const onFocusIn = (e: FocusEvent) => {
      if (d.open && e.target instanceof Node && !d.contains(e.target)) focusables(d)[0]?.focus();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [open]);

  useEffect(() => () => lockScroll(false), []);

  return createPortal(
    <>
      {open && (
        <div
          aria-hidden="true"
          onClick={() => ref.current?.close()}
          className="fixed inset-0 z-[60] bg-[rgb(23_20_15/0.55)]"
        />
      )}
      <dialog
        ref={ref}
        aria-modal="true"
        aria-labelledby={titleId}
        onClose={() => {
          lockScroll(false);
          const back = opener.current;
          opener.current = null;
          if (back?.isConnected) back.focus({ preventScroll: true });
          onClose();
          afterClose?.();
        }}
        className={`fixed inset-0 z-[61] m-auto h-fit w-[min(32rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-auto overscroll-contain rounded-3xl border border-line bg-card p-0 text-ink shadow-2xl ${className}`}
        data-lenis-prevent
      >
        <div className="p-5 md:p-7">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-xl leading-tight font-bold">
              {title}
            </h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="-mt-1 -mr-1 grid size-9 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-paper-2"
              aria-label="Sluiten"
            >
              <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>,
    document.body,
  );
}
