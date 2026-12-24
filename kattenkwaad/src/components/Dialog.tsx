import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

/** Native <dialog>: focus-trap, Esc en inerte achtergrond regelt de browser. */
export function Dialog({ title, onClose, closeLabel = 'Klaar', children }: { title: string; onClose: () => void; closeLabel?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  // Layout-effect: sluiten moet vóór het verwijderen uit de DOM, anders geeft de browser de focus niet terug.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // Begin bovenaan, niet bij de knop onderaan.
    dialog.focus();
    dialog.scrollTop = 0;
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={id}
      className="sheet"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="p-6">
        <h2 id={id} className="mb-4 font-display text-2xl font-bold">{title}</h2>
        {children}
        <button type="button" className="btn btn-main mt-6 w-full" onClick={onClose}>{closeLabel}</button>
      </div>
    </dialog>
  );
}
