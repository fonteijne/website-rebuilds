import { useEffect, useId, useRef, useState } from 'react';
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
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // A disclosure, not a modal: a 7-link menu does not need the rest of this long page made
  // inert, and making ~3,000 elements inert costs a full style recalc on a phone (INP).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <header
      ref={root}
      className="sticky top-0 z-40 border-b border-line/80 bg-paper"
      onBlur={(e) => {
        // Close once keyboard focus leaves the header (and its menu).
        if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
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
          ref={toggle}
          type="button"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-line bg-card px-3 text-sm font-semibold sm:px-4 lg:hidden"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            {open ? (
              <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M3 6h14M3 10h14M3 14h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            )}
          </svg>
          Menu
        </button>
      </div>
      <nav
        id={panelId}
        aria-label="Secties (menu)"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-card shadow-[0_24px_40px_-28px_rgb(23_20_15/0.5)] lg:hidden"
      >
        <ul className="wrap grid gap-1 py-3">
          {nav.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  goToHash(l.href);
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
