import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Native <dialog>: focus-trap, Esc en achtergrond-inert zitten er al in. */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const openedAt = useRef(0);
  // Layout-effect: sluiten vóór de node verdwijnt, zodat de browser de focus kan teruggeven.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    // Anders springt de focus naar de eerste knop, en scrolt een laag scherm voorbij de titel.
    heading.current!.focus();
    openedAt.current = performance.now();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClickCapture={(e) => {
        // De tweede tik van een dubbeltik hoort bij het vorige scherm, niet bij dit venster.
        if (e.detail > 0 && performance.now() - openedAt.current < 400) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <h2 id="modal-title" ref={heading} tabIndex={-1}>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
