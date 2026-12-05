import { useRef, useState } from 'react';
import Modal from './ui/Modal';
import { goToHash } from '../lib/anchors';

export const nav = [
  { href: '#concept', label: 'Concept' },
  { href: '#spel', label: 'Spel' },
  { href: '#coach', label: 'AI-coach' },
  { href: '#prototype', label: 'Prototype' },
  { href: '#mvp', label: 'MVP' },
  { href: '#logboek', label: 'Logboek' },
  { href: '#open-vragen', label: 'Open vragen' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  // Section chosen in the menu; we navigate once the dialog has closed and restored focus.
  const pending = useRef<string | null>(null);
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/95">
      <div className="wrap flex h-16 items-center justify-between gap-2 sm:gap-4">
        <a href="#top" className="flex items-center gap-2.5 font-display text-[1.05rem] font-bold tracking-tight">
          <Logo />
          <span>
            Personal branding<span className="hidden sm:inline"> als spel</span>{' '}
            <span className="ml-1 rounded-full bg-ink px-2 py-0.5 align-middle font-sans text-[0.6875rem] font-semibold tracking-wide text-paper uppercase">
              Concept
            </span>
          </span>
        </a>
        <nav aria-label="Secties" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-full px-3 py-2 text-[0.9rem] font-medium text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-line bg-card px-3 text-sm font-semibold sm:px-4 lg:hidden"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Menu
        </button>
      </div>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          const hash = pending.current;
          pending.current = null;
          if (hash) requestAnimationFrame(() => goToHash(hash));
        }}
        title="Ga naar"
      >
        <nav aria-label="Secties (menu)">
          <ul className="grid gap-1">
            {nav.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    pending.current = l.href;
                    setOpen(false);
                  }}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 font-display text-xl font-semibold hover:bg-paper-2"
                >
                  {l.label}
                  <span aria-hidden="true" className="text-xp-ink">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Modal>
    </header>
  );
}

export function Logo({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#17140f" />
      <path d="M9 21.5 14 9h4l5 12.5h-4l-1-2.8h-4.1l-1 2.8H9Zm6-6h2.1L16 12.3 15 15.5Z" fill="#ff5b1f" />
      <rect x="8" y="24" width="16" height="2.5" rx="1.25" fill="#f4efe6" />
    </svg>
  );
}
