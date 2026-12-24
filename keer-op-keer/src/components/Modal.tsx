import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Native <dialog>: focus-trap, Esc en achtergrond-inert zitten er al in. */
export function Modal({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const openedAt = useRef(0);
  // Layout-effect: sluiten vóór de node verdwijnt, zodat de browser de focus kan teruggeven.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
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
      onClick={(e) => {
        // Een dubbeltik op de knop eronder mag het venster niet meteen weer sluiten.
        if (e.target === e.currentTarget && performance.now() - openedAt.current > 400) onClose();
      }}
    >
      <div className="modal">
        <h2 id="modal-title">{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
