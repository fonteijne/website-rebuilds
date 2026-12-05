import { startTransition, useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { log } from '../../content/log';
import { statusMeta, themeMeta, themeOrder } from '../../content/meta';
import type { ItemStatus, LogEntry, Theme } from '../../content/types';
import { FOCUS_LOG_EVENT, logAnchor } from '../../lib/logFocus';
import { scrollToEl } from '../SmoothScroll';
import SectionHead from '../ui/SectionHead';
import StatusChip, { StatusDot } from '../ui/StatusChip';
import FollowUpLink from '../ui/FollowUpLink';

type StatusFilter = 'alles' | ItemStatus;

const filters: { id: StatusFilter; label: string }[] = [
  { id: 'alles', label: 'Alles' },
  { id: 'besloten', label: 'Besloten' },
  { id: 'voorstel', label: 'Voorstellen' },
  { id: 'idee', label: 'Ideeën' },
  { id: 'later', label: 'Na de MVP' },
  { id: 'open', label: 'Met open vragen' },
];

/** Colour for the source's own label ('Bevestigd', 'MVP-besluit', 'Brainstorm', ...). */
export function labelStatus(label: string): ItemStatus | null {
  const l = label.toLowerCase();
  if (!l) return null;
  if (l.startsWith('brainstorm') || l.includes('richting') || l.startsWith('hypothes')) return 'idee';
  if (l.includes('bevestigd') || l.includes('besluit')) return 'besloten';
  if (l.startsWith('voorstel')) return 'voorstel';
  if (l === 'open') return 'open';
  return null;
}

function entryText(e: LogEntry) {
  return [e.title, e.label, ...e.items.map((i) => i.text), ...(e.open ?? []).map((q) => q.text), e.quote ?? ''].join(' ').toLowerCase();
}

const searchIndex = new Map(log.map((e) => [e.n, entryText(e)]));
const dateFmt = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Register() {
  const [status, setStatus] = useState<StatusFilter>('alles');
  const [theme, setTheme] = useState<Theme | 'alle'>('alle');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [openSet, setOpenSet] = useState<Set<number>>(() => new Set());
  const [focusN, setFocusN] = useState<number | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const ids = useId();

  const results = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return log.filter((e) => {
      if (theme !== 'alle' && !e.themes.includes(theme)) return false;
      if (status === 'open' && !(e.open && e.open.length)) return false;
      if (status !== 'alles' && status !== 'open' && !e.items.some((i) => i.status === status)) return false;
      if (q && !searchIndex.get(e.n)!.includes(q)) return false;
      return true;
    });
  }, [status, theme, deferredQuery]);

  const allOpen = results.length > 0 && results.every((e) => openSet.has(e.n));

  // Jump requests from references elsewhere on the page (and #log-N in the URL on load).
  useEffect(() => {
    const go = (n: number) => {
      setStatus('alles');
      setTheme('alle');
      setQuery('');
      setOpenSet((s) => new Set(s).add(n));
      setFocusN(n);
    };
    const onFocus = (e: Event) => go((e as CustomEvent<number>).detail);
    window.addEventListener(FOCUS_LOG_EVENT, onFocus);
    const m = /^#log-(\d+)$/.exec(window.location.hash);
    if (m) go(Number(m[1]));
    return () => window.removeEventListener(FOCUS_LOG_EVENT, onFocus);
  }, []);

  useEffect(() => {
    if (focusN == null) return;
    const el = document.getElementById(logAnchor(focusN));
    if (!el) return;
    // Wait a frame so the (re)rendered list has its final layout.
    const id = requestAnimationFrame(() => {
      // Keep the entry clear of the sticky header (and the sticky filter bar on wider screens).
      const bar = document.querySelector<HTMLElement>('[data-filterbar]');
      const barH = bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight + 12 : 0;
      scrollToEl(el, -(barH ? 64 + barH : 80));
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
      el.querySelector<HTMLElement>('summary')?.focus({ preventScroll: true });
      history.replaceState(null, '', `#${logAnchor(focusN)}`);
      setFocusN(null);
    });
    return () => cancelAnimationFrame(id);
  }, [focusN]);

  const toggle = (n: number, open: boolean) =>
    setOpenSet((s) => {
      if (s.has(n) === open) return s;
      const next = new Set(s);
      if (open) next.add(n);
      else next.delete(n);
      return next;
    });

  return (
    <section aria-labelledby="logboek" className="py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          id="logboek"
          eyebrow="Logboek · sessie van 3 december 2026"
          title="Alles wat er besproken is, in volgorde."
          intro="Elk item uit de brainstorm, met per uitspraak of het besloten is, een voorstel, een idee of iets voor na de MVP. Open vragen staan erbij, en waar een later item ze beantwoordt, zie je dat ook."
        />

        <div data-filterbar className="card z-20 grid gap-3 p-3 md:sticky md:top-16 md:p-4">
          <div role="group" aria-label="Filter op status" className="-mx-1 flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={status === f.id}
                onClick={() => setStatus(f.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.8125rem] font-semibold text-ink-2 transition-colors hover:border-ink/40 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
              >
                {f.id !== 'alles' && <StatusDot status={f.id} />}
                {f.label}
              </button>
            ))}
          </div>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
            <label className="relative block">
              <span className="sr-only">Zoek in het logboek</span>
              <svg
                viewBox="0 0 20 20"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3"
                aria-hidden="true"
              >
                <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="m13 13 4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Zoek, bijv. ‘URL’ of ‘Benno’"
                className="h-11 w-full rounded-xl border border-ink/55 bg-paper pr-3 pl-9 text-base placeholder:text-ink-3 focus:border-ink"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="sr-only">Thema</span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as Theme | 'alle')}
                className="h-11 w-full rounded-xl border border-ink/55 bg-paper px-3 text-[0.9375rem] font-medium focus:border-ink sm:w-auto"
              >
                <option value="alle">Alle thema’s</option>
                {themeOrder.map((t) => (
                  <option key={t} value={t}>
                    {themeMeta[t]}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => startTransition(() => setOpenSet(allOpen ? new Set() : new Set(results.map((e) => e.n))))}
              className="h-11 rounded-xl border border-line bg-paper px-4 text-[0.9375rem] font-semibold hover:border-ink/40"
            >
              {allOpen ? 'Alles inklappen' : 'Alles uitklappen'}
            </button>
          </div>
        </div>

        <p className="mt-5 text-[0.875rem] text-ink-3" aria-live="polite" id={`${ids}-count`}>
          {results.length === log.length ? `${log.length} items` : `${results.length} van ${log.length} items`}
        </p>

        <ol ref={listRef} className="mt-3 grid gap-2.5" aria-describedby={`${ids}-count`}>
          {results.map((e) => (
            <Entry key={e.n} entry={e} open={openSet.has(e.n)} onToggle={(o) => toggle(e.n, o)} />
          ))}
        </ol>
        {results.length === 0 && (
          <p className="mt-4 rounded-2xl border border-dashed border-line p-6 text-center text-ink-2">
            Niets gevonden.{' '}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => {
                setStatus('alles');
                setTheme('alle');
                setQuery('');
                // This button disappears with the results; keep focus in the filter bar.
                searchRef.current?.focus();
              }}
            >
              Filters wissen
            </button>
          </p>
        )}
      </div>
    </section>
  );
}

function Entry({ entry: e, open, onToggle }: { entry: LogEntry; open: boolean; onToggle: (open: boolean) => void }) {
  const tone = labelStatus(e.label);
  const counts = (['besloten', 'voorstel', 'idee', 'later'] as ItemStatus[])
    .map((s) => ({ s, c: e.items.filter((i) => i.status === s).length }))
    .filter((x) => x.c > 0);
  const openCount = e.open?.length ?? 0;

  return (
    // content-visibility: entries off screen skip style and layout, which keeps "Alles uitklappen"
    // and opening a dialog fast on a phone (INP). The padding keeps focus rings and the jump
    // highlight inside the li's paint containment.
    <li className="-m-1.5 p-1.5 [contain-intrinsic-size:auto_6.25rem] [content-visibility:auto]">
      <details
        id={logAnchor(e.n)}
        open={open}
        onToggle={(ev) => onToggle((ev.currentTarget as HTMLDetailsElement).open)}
        className="group relative rounded-2xl border border-line bg-card transition-colors open:border-ink/30"
      >
        <summary className="grid grid-cols-[2.75rem_1fr_auto] items-start gap-3 rounded-2xl p-3.5 hover:bg-paper/60 md:scroll-mt-40 md:grid-cols-[3.25rem_1fr_auto] md:p-4">
          <span className="grid h-9 place-items-center rounded-xl bg-paper-2 font-display font-bold tabular-nums group-open:bg-ink group-open:text-paper md:h-10">
            #{e.n}
          </span>
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-display text-[1.0625rem] leading-snug font-bold md:text-lg">{e.title}</span>
              {e.label &&
                (tone ? (
                  <StatusChip status={tone} label={e.label} />
                ) : (
                  <span className="rounded-full border border-ink/20 px-2.5 py-1 text-[0.75rem] leading-none font-semibold text-ink-2">
                    {e.label}
                  </span>
                ))}
            </span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.75rem] text-ink-3">
              <span>{e.themes.map((t) => themeMeta[t]).join(' · ')}</span>
              {e.date && <span>{dateFmt.format(new Date(`${e.date}T12:00:00`))}</span>}
              <span
                className="inline-flex items-center gap-2"
                aria-label={[...counts.map((x) => `${x.c} ${statusMeta[x.s].short.toLowerCase()}`), openCount ? `${openCount} open` : '']
                  .filter(Boolean)
                  .join(', ')}
              >
                {counts.map((x) => (
                  <span key={x.s} className="inline-flex items-center gap-1" aria-hidden="true">
                    <StatusDot status={x.s} /> {x.c}
                  </span>
                ))}
                {openCount > 0 && (
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <StatusDot status="open" /> {openCount}
                  </span>
                )}
              </span>
            </span>
          </span>
          <svg viewBox="0 0 20 20" className="mt-2 size-4 text-ink-3 transition-transform group-open:rotate-180" aria-hidden="true">
            <path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>

        {/* The body is only rendered once the entry is open: 51 closed entries stay cheap to render and lay out. */}
        {open && (
          <div className="grid gap-4 border-t border-line px-3.5 pt-4 pb-5 md:pl-[4.75rem] md:pr-6 md:[&_a]:scroll-mt-40">
            {e.items.length > 0 && (
              <ul className="grid gap-2.5">
                {e.items.map((it, i) => (
                  <li key={i} className="grid gap-1.5 sm:grid-cols-[5.5rem_1fr] sm:items-start sm:gap-3 md:grid-cols-[6.25rem_1fr]">
                    <StatusChip status={it.status} className="justify-self-start" />
                    <p className="leading-relaxed">{it.text}</p>
                  </li>
                ))}
              </ul>
            )}
            {e.quote && (
              <blockquote className="rounded-xl border-l-4 border-xp bg-paper px-4 py-3 font-display text-lg italic">
                “{e.quote}”
              </blockquote>
            )}
            {openCount > 0 && (
              <div className="rounded-xl border border-dashed border-ink-3/60 p-3.5">
                <p className="text-[0.8125rem] font-semibold text-ink-2">Open vragen</p>
                <ul className="mt-2 grid gap-2.5">
                  {e.open!.map((q, i) => (
                    <li key={i}>
                      <p className="leading-relaxed">— {q.text}</p>
                      {q.followUp && <FollowUpLink f={q.followUp} className="mt-1 ml-3.5" />}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </details>
    </li>
  );
}
