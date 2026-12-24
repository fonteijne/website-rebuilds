import { useEffect, useId, useRef, type ReactNode } from 'react';

/** Native <dialog>: focus-trap, Esc en inerte achtergrond regelt de browser. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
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
        <button type="button" className="btn btn-main mt-6 w-full" onClick={onClose}>Klaar</button>
      </div>
    </dialog>
  );
}
