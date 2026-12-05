import { useEffect, useId, useRef, type ReactNode } from 'react';
import { lockScroll } from '../SmoothScroll';

/**
 * Accessible modal on top of the native <dialog>: showModal() makes the rest of the page inert
 * (focus stays inside), Esc closes it, focus returns to the opener. Lenis is paused while open.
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
  /** Runs once per close, after the browser's own focus restore: move focus somewhere that still exists. */
  afterClose?: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      lockScroll(true);
    } else if (!open && d.open) {
      d.close();
      lockScroll(false);
    }
  }, [open]);

  useEffect(() => () => lockScroll(false), []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => {
        lockScroll(false);
        onClose();
        afterClose?.();
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself, outside the panel) closes it.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className={`m-auto w-[min(32rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-auto rounded-3xl border border-line bg-card p-0 text-ink shadow-2xl ${className}`}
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
  );
}
