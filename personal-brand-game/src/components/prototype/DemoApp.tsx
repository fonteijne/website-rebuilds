import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/gsap';
import Modal from '../ui/Modal';
import {
  alternativeLabels,
  buddyMission,
  coachProposal,
  demoCopy,
  demoWeek,
  effortXp,
  postponeReasons,
  type DemoMission,
  type ReasonId,
} from '../../content/prototype';

type SlotState = 'todo' | 'done' | 'next' | 'removed';

interface Slot {
  key: string;
  base: (typeof demoWeek)[number];
  mission: DemoMission;
  state: SlotState;
  reason?: ReasonId;
}

type DialogState = { type: 'complete'; key: string } | { type: 'postpone'; key: string } | { type: 'replace'; key: string } | null;

const initialSlots = (): Slot[] => demoWeek.map((m) => ({ key: m.id, base: m, mission: m, state: 'todo' }));
const effortLabel = { licht: 'Licht', gemiddeld: 'Gemiddeld', zwaar: 'Zwaar' } as const;
const XP_SCALE = 150;

export function isValidPostUrl(value: string) {
  const v = value.trim();
  if (!v) return false;
  try {
    const u = new URL(v);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.');
  } catch {
    return false;
  }
}

export default function DemoApp({ inView = true }: { inView?: boolean }) {
  const scope = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<Slot[]>(initialSlots);
  const [xp, setXp] = useState(0);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [buddy, setBuddy] = useState<'hidden' | 'shown' | 'done'>('hidden');
  const [chanceDone, setChanceDone] = useState(false);
  const [coach, setCoach] = useState<{ title: string; reason: ReasonId; answer?: 'ja' | 'nee' } | null>(null);
  const [toast, setToast] = useState('');
  const [round, setRound] = useState(0);

  // Benno's event arrives a few seconds after the sketch comes into view.
  useEffect(() => {
    if (!inView) return;
    const t = window.setTimeout(() => setBuddy((b) => (b === 'hidden' ? 'shown' : b)), 3500);
    return () => window.clearTimeout(t);
  }, [round, inView]);

  const { contextSafe } = useGSAP({ scope });

  // XP bar follows state (transform only).
  useGSAP(
    () => {
      const target = Math.min(xp / XP_SCALE, 1);
      if (prefersReducedMotion()) gsap.set('[data-xp-fill]', { scaleX: target });
      else gsap.to('[data-xp-fill]', { scaleX: target, duration: 0.9, ease: 'power3.out' });
    },
    { scope, dependencies: [xp] },
  );

  const burst = contextSafe((text: string, from?: HTMLElement | null) => {
    const layer = scope.current?.querySelector<HTMLElement>('[data-burst-layer]');
    if (!layer || prefersReducedMotion()) return;
    const host = layer.getBoundingClientRect();
    const r = (from ?? layer).getBoundingClientRect();
    const el = document.createElement('span');
    el.textContent = text;
    el.className = 'pointer-events-none absolute rounded-full bg-xp px-2.5 py-1 font-display text-sm font-bold text-ink shadow-lg';
    el.style.left = `${r.left - host.left + r.width / 2 - 30}px`;
    el.style.top = `${r.top - host.top}px`;
    layer.appendChild(el);
    gsap.fromTo(
      el,
      { y: 0, scale: 0.6, autoAlpha: 0 },
      {
        y: -46,
        scale: 1,
        autoAlpha: 1,
        duration: 0.45,
        ease: 'back.out(2.5)',
        onComplete: () => {
          gsap.to(el, { autoAlpha: 0, y: -70, duration: 0.5, delay: 0.5, onComplete: () => el.remove() });
        },
      },
    );
  });

  // Keyboard focus must never fall back to <body> when the element that had it disappears
  // (a finished card, a closed menu, a moved mission). WCAG 2.4.3.
  const focusIn = (selector: string) => requestAnimationFrame(() => scope.current?.querySelector<HTMLElement>(selector)?.focus());
  const lastDialog = useRef<DialogState>(null);
  const afterDialog = useRef<string | null>(null);
  const openDialog = (d: NonNullable<DialogState>) => {
    lastDialog.current = d;
    afterDialog.current = null;
    setDialog(d);
  };
  const afterDialogClose = () => {
    const d = lastDialog.current;
    // Done: the target the action set. Cancelled: back to the button that led to the dialog.
    const fallback = d ? `[data-card="${d.key}"] ${d.type === 'complete' ? '[data-complete]' : '[data-menu-toggle]'}` : null;
    const target = afterDialog.current ?? fallback;
    afterDialog.current = null;
    lastDialog.current = null;
    if (target) focusIn(target);
  };

  const say = (msg: string) => {
    setToast('');
    window.setTimeout(() => setToast(msg), 30);
  };

  const finish = (key: string, opener?: HTMLElement | null) => {
    const slot = slots.find((s) => s.key === key);
    if (!slot) return;
    const gained = effortXp[slot.mission.effort];
    setSlots((all) => all.map((s) => (s.key === key ? { ...s, state: 'done' } : s)));
    setXp((v) => v + gained);
    setBuddy((b) => (b === 'hidden' ? 'shown' : b));
    burst(`+${gained} XP`, opener);
    say(`Afgerond: ‘${slot.mission.title}’. +${gained} actie-XP (illustratief).`);
  };

  const active = dialog ? slots.find((s) => s.key === dialog.key) : undefined;
  const week = slots.filter((s) => s.state === 'todo' || s.state === 'done');
  const next = slots.filter((s) => s.state === 'next');
  const doneCount = slots.filter((s) => s.state === 'done').length + (buddy === 'done' ? 1 : 0);
  const totalCount = week.length + (buddy !== 'hidden' ? 1 : 0);

  const reset = () => {
    setSlots(initialSlots());
    setXp(0);
    setBuddy('hidden');
    setChanceDone(false);
    setCoach(null);
    setMenu(null);
    setRound((r) => r + 1);
    say('Het prototype staat weer op het begin van de week.');
  };

  return (
    <div ref={scope} className="relative">
      <div data-burst-layer aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-visible" />

      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-full bg-ink font-display font-bold text-paper">C</span>
          <div className="leading-tight">
            <p className="text-[0.75rem] text-ink-3">Deze week</p>
            <p className="font-display font-bold">Hoi Carsten</p>
          </div>
        </div>
        <button type="button" onClick={reset} className="rounded-full px-3 py-1.5 text-[0.75rem] font-semibold text-ink-2 hover:bg-paper-2">
          Opnieuw
        </button>
      </div>

      <div className="grid gap-3 p-4">
        {/* Coach: welcome, or a proposal after postponing. */}
        {coach ? (
          <div className="on-night rounded-2xl bg-ink p-4 text-night-text">
            <p className="text-[0.75rem] font-semibold text-xp">Voorstel van de coach · wordt niet automatisch doorgevoerd</p>
            <p className="mt-1.5 text-[0.9375rem]">
              Je schoof ‘{coach.title}’ door. {coachProposal[coach.reason]}
            </p>
            {coach.answer ? (
              <p data-coach-answer tabIndex={-1} className="mt-2 text-[0.8125rem] text-night-mute">
                {coach.answer === 'ja'
                  ? 'Genoteerd. Het komt als voorstel in je volgende weekplan; jij bevestigt het dan.'
                  : 'Prima, er verandert niets.'}
              </p>
            ) : (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCoach({ ...coach, answer: 'ja' });
                    focusIn('[data-coach-answer]');
                  }}
                  className="rounded-full bg-xp px-3.5 py-1.5 text-[0.8125rem] font-semibold text-ink"
                >
                  Ja, graag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCoach({ ...coach, answer: 'nee' });
                    focusIn('[data-coach-answer]');
                  }}
                  className="rounded-full border border-night-line px-3.5 py-1.5 text-[0.8125rem] font-semibold"
                >
                  Nee, dank je
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-ink p-4 text-night-text">
            <p className="text-[0.75rem] font-semibold text-xp">AI-coach</p>
            <p className="mt-1 text-[0.9375rem]">{demoCopy.welcome}</p>
          </div>
        )}

        {/* Progress */}
        <div className="rounded-2xl border border-line bg-paper p-3.5">
          <div className="flex items-baseline justify-between text-[0.8125rem]">
            <span className="font-semibold">Actie-XP deze maand</span>
            <span className="font-display font-bold tabular-nums" aria-live="polite">
              {xp} XP
            </span>
          </div>
          <div className="xp-track mt-2" aria-hidden="true">
            <div data-xp-fill className="xp-fill" style={{ transform: 'scaleX(0)' }} />
          </div>
          <p className="mt-2 text-[0.75rem] text-ink-3">
            {doneCount} van {totalCount} afgerond · punten zijn een illustratie (10 / 25 / 50)
          </p>
        </div>

        {/* Week list */}
        <h3 data-week-heading tabIndex={-1} className="mt-1 font-display text-[0.9375rem] font-bold">
          Missies deze week
        </h3>
        <ul className="grid gap-2.5">
          {week.map((s) => (
            <MissionCard
              key={s.key + s.mission.id}
              slot={s}
              menuOpen={menu === s.key}
              onMenu={() => setMenu((m) => (m === s.key ? null : s.key))}
              onComplete={(el) => {
                if (s.mission.proof === 'bevestiging') {
                  finish(s.key, el);
                  focusIn(`[data-card="${s.key}"]`);
                } else openDialog({ type: 'complete', key: s.key });
              }}
              onReplace={() => {
                setMenu(null);
                openDialog({ type: 'replace', key: s.key });
              }}
              onPostpone={() => {
                setMenu(null);
                openDialog({ type: 'postpone', key: s.key });
              }}
              onRemove={() => {
                setMenu(null);
                setSlots((all) => all.map((x) => (x.key === s.key ? { ...x, state: 'removed' } : x)));
                say('Missie verwijderd. De gevolgen voor reeksen zijn nog niet uitgewerkt.');
                focusIn('[data-week-heading]');
              }}
            />
          ))}
          {week.length === 0 && (
            <li className="rounded-2xl border border-dashed border-line p-4 text-[0.875rem] text-ink-3">Geen missies meer deze week.</li>
          )}
        </ul>

        {/* Buddy event with a concrete follow-up action. The box is always there at its final size,
            so Benno's message never pushes the rest of the page down (CLS). */}
        <div
          role="status"
          className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
            buddy === 'hidden' ? 'border-dashed border-line' : 'border-later/30 bg-later-soft'
          }`}
        >
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-full font-display font-bold transition-colors ${
              buddy === 'hidden' ? 'bg-paper-2 text-ink-3' : 'bg-later text-white'
            }`}
          >
            B
          </span>
          <div className="min-w-0 flex-1">
            {/* Placeholder and message share one grid cell, so the box is as tall as the message at every width. */}
            <p className="grid text-[0.875rem] leading-snug">
              <span className={`[grid-area:1/1] text-ink-3 ${buddy === 'hidden' ? '' : 'invisible'}`}>Nog geen melding van je buddy.</span>
              <span className={`[grid-area:1/1] ${buddy === 'hidden' ? 'invisible' : ''}`}>
                <b>Buddy-actie.</b> {demoCopy.buddyEvent}
              </span>
            </p>
            {buddy === 'shown' ? (
              <button
                type="button"
                onClick={(e) => {
                  const el = e.currentTarget;
                  setBuddy('done');
                  setXp((v) => v + effortXp[buddyMission.effort]);
                  burst(`+${effortXp[buddyMission.effort]} XP`, el);
                  say('Je deelde Benno’s post.');
                  focusIn('[data-buddy-done]');
                }}
                className="mt-1 inline-flex h-8 items-center rounded-full bg-ink px-3.5 text-[0.8125rem] font-semibold text-paper"
              >
                {buddyMission.title} · {effortXp[buddyMission.effort]} XP
              </button>
            ) : buddy === 'done' ? (
              <p data-buddy-done tabIndex={-1} className="mt-1 flex h-8 items-center text-[0.8125rem] font-semibold text-ok">
                ✓ Gedeeld
              </p>
            ) : (
              <div aria-hidden="true" className="mt-1 h-8" />
            )}
          </div>
        </div>

        {/* Optional chance alert */}
        <div className="rounded-2xl border border-dashed border-ink-3 p-3.5">
          <p className="text-[0.75rem] font-semibold text-xp-ink">{demoCopy.chance.title}</p>
          <p className="mt-1 text-[0.875rem]">{demoCopy.chance.text}</p>
          <p className="mt-1 text-[0.75rem] text-ink-3">{demoCopy.chance.meta}</p>
          {chanceDone ? (
            <p data-chance-done tabIndex={-1} className="mt-2 text-[0.8125rem] font-semibold text-ok">
              ✓ Gedaan · bonus nog te bepalen
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                setChanceDone(true);
                say('Kans-alert gedaan. De bonuspunten zijn nog niet bepaald.');
                focusIn('[data-chance-done]');
              }}
              className="mt-2 rounded-full border border-ink/25 px-3.5 py-1.5 text-[0.8125rem] font-semibold hover:border-ink/60"
            >
              Ik heb gereageerd
            </button>
          )}
        </div>

        {next.length > 0 && (
          <div>
            <h3 className="mt-1 font-display text-[0.9375rem] font-bold">Volgende week</h3>
            <ul className="mt-2 grid gap-2">
              {next.map((s) => (
                <li key={s.key} className="rounded-2xl bg-paper-2 p-3 text-[0.875rem]">
                  <p className="font-medium">{s.mission.title}</p>
                  <p className="mt-1 text-[0.75rem] text-ink-3">
                    Doorgeschoven · reden opgeslagen: {postponeReasons.find((r) => r.id === s.reason)?.label.toLowerCase()}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Mini leaderboard */}
        <div className="rounded-2xl border border-line bg-paper p-3.5">
          <p className="text-[0.75rem] font-semibold text-ink-3">Team · deze maand</p>
          <table className="mt-2 w-full text-[0.875rem]">
            <thead>
              <tr className="text-[0.75rem] text-ink-3">
                <th scope="col" className="text-left font-medium">
                  Deelnemer
                </th>
                <th scope="col" className="text-right font-medium">
                  Actie-XP
                </th>
                <th scope="col" className="text-right font-medium">
                  Impact
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className="py-1 text-left font-semibold">
                  Carsten
                </th>
                <td className="text-right font-display font-bold tabular-nums">{xp}</td>
                <td className="text-right text-ink-3">—</td>
              </tr>
              <tr>
                <th scope="row" className="py-1 text-left font-semibold">
                  Benno
                </th>
                <td className="text-right text-ink-3">—</td>
                <td className="text-right text-ink-3">—</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-[0.6875rem] text-ink-3">Benno en impact worden in deze schets niet gesimuleerd.</p>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {toast}
      </p>
      {toast && (
        <p aria-hidden="true" className="sticky bottom-4 z-20 mx-4 mb-4 rounded-xl bg-ink px-3 py-2 text-[0.8125rem] text-paper shadow-lg">
          {toast}
        </p>
      )}

      <CompleteDialog
        slot={dialog?.type === 'complete' ? active : undefined}
        onClose={() => setDialog(null)}
        afterClose={afterDialogClose}
        onDone={(key) => {
          afterDialog.current = `[data-card="${key}"]`;
          setDialog(null);
          finish(key);
        }}
      />
      <PostponeDialog
        slot={dialog?.type === 'postpone' ? active : undefined}
        onClose={() => setDialog(null)}
        afterClose={afterDialogClose}
        onDone={(key, reason) => {
          const s = slots.find((x) => x.key === key);
          afterDialog.current = '[data-week-heading]';
          setDialog(null);
          setSlots((all) => all.map((x) => (x.key === key ? { ...x, state: 'next', reason } : x)));
          if (s) setCoach({ title: s.mission.title, reason });
          say('Doorgeschoven naar volgende week. Je reden is opgeslagen.');
        }}
      />
      <ReplaceDialog
        slot={dialog?.type === 'replace' ? active : undefined}
        onClose={() => setDialog(null)}
        afterClose={afterDialogClose}
        onDone={(key, mission) => {
          afterDialog.current = `[data-card="${key}"]`;
          setDialog(null);
          setSlots((all) => all.map((x) => (x.key === key ? { ...x, mission } : x)));
          say(`Vervangen door ‘${mission.title}’. Vervangen levert zelf geen XP op.`);
        }}
      />
    </div>
  );
}

function MissionCard({
  slot,
  menuOpen,
  onMenu,
  onComplete,
  onReplace,
  onPostpone,
  onRemove,
}: {
  slot: Slot;
  menuOpen: boolean;
  onMenu: () => void;
  onComplete: (el: HTMLElement) => void;
  onReplace: () => void;
  onPostpone: () => void;
  onRemove: () => void;
}) {
  const m = slot.mission;
  const done = slot.state === 'done';
  const menuId = useId();
  const proofHint = m.proof === 'url' ? 'Bewijs: URL van je post' : m.proof === 'notitie' ? 'Korte notitie (optioneel)' : 'Alleen afvinken';

  return (
    <li
      data-card={slot.key}
      tabIndex={-1}
      className={`rounded-2xl border p-3.5 transition-colors ${done ? 'border-ok/30 bg-ok-soft/60' : 'border-line bg-card'}`}
    >
      <div className="flex flex-wrap items-center gap-1.5 text-[0.6875rem] font-semibold">
        <span className={`rounded-full px-2 py-0.5 ${m.kind === 'team' ? 'bg-later-soft text-later' : 'bg-paper-2 text-ink-2'}`}>
          {m.kind === 'team' ? 'Team' : 'Persoonlijk'}
        </span>
        <span className="rounded-full bg-xp-soft px-2 py-0.5 text-xp-ink">
          {effortLabel[m.effort]} · {effortXp[m.effort]} XP
        </span>
        <span className="text-ink-3">{m.time}</span>
      </div>
      <p className={`mt-2 text-[0.9375rem] leading-snug font-semibold ${done ? 'text-ink-2' : ''}`}>{m.title}</p>
      {done ? (
        <p className="mt-2 text-[0.8125rem] font-semibold text-ok">✓ Afgerond · +{effortXp[m.effort]} XP</p>
      ) : (
        <>
          <p className="mt-1 text-[0.75rem] text-ink-3">{proofHint}</p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              data-complete
              onClick={(e) => onComplete(e.currentTarget)}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-[0.8125rem] font-semibold text-paper hover:bg-ink-2"
            >
              <span aria-hidden="true" className="grid size-4 place-items-center rounded border border-paper/60" />
              Afvinken
              <span className="sr-only">: {m.title}</span>
            </button>
            <button
              type="button"
              data-menu-toggle
              onClick={onMenu}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              className="rounded-full px-2.5 py-1.5 text-[0.75rem] text-ink-3 hover:bg-paper-2 hover:text-ink"
            >
              Aanpassen <span aria-hidden="true">⋯</span>
              <span className="sr-only">: {m.title}</span>
            </button>
          </div>
          <div id={menuId} hidden={!menuOpen} className="mt-2 grid gap-1 rounded-xl bg-paper p-1.5 text-[0.8125rem]">
            <button type="button" onClick={onReplace} className="rounded-lg px-3 py-2 text-left hover:bg-paper-2">
              Vervangen <span className="text-ink-3">· kies uit drie alternatieven</span>
            </button>
            <button type="button" onClick={onPostpone} className="rounded-lg px-3 py-2 text-left hover:bg-paper-2">
              Doorschuiven naar volgende week
            </button>
            <button type="button" onClick={onRemove} className="rounded-lg px-3 py-2 text-left text-xp-ink hover:bg-paper-2">
              Verwijderen
            </button>
          </div>
        </>
      )}
    </li>
  );
}

function CompleteDialog({
  slot,
  onClose,
  afterClose,
  onDone,
}: {
  slot?: Slot;
  onClose: () => void;
  afterClose: () => void;
  onDone: (key: string) => void;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const errId = useId();
  const isUrl = slot?.mission.proof === 'url';

  useEffect(() => {
    setValue('');
    setError('');
  }, [slot?.key]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!slot) return;
    if (isUrl && !isValidPostUrl(value)) {
      setError('Vul de volledige link naar je gepubliceerde post in, bijvoorbeeld https://www.linkedin.com/posts/…');
      return;
    }
    onDone(slot.key);
  };

  return (
    <Modal open={!!slot} onClose={onClose} afterClose={afterClose} title={isUrl ? 'Publicatiemissie afronden' : 'Missie afronden'}>
      {slot && (
        <form onSubmit={submit} noValidate>
          <p className="text-ink-2">{slot.mission.title}</p>
          {isUrl ? (
            <div className="mt-5">
              <label htmlFor="proof-url" className="font-semibold">
                Link naar je gepubliceerde post
              </label>
              <input
                id="proof-url"
                type="url"
                inputMode="url"
                autoComplete="url"
                autoFocus
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError('');
                }}
                aria-invalid={!!error}
                aria-describedby={`${errId}-hint${error ? ` ${errId}` : ''}`}
                placeholder="https://"
                className="mt-2 w-full rounded-xl border border-ink/55 bg-paper px-3.5 py-3 text-base placeholder:text-ink-3 focus:border-ink"
              />
              <p id={`${errId}-hint`} className="mt-2 text-[0.8125rem] text-ink-3">
                In de MVP wordt de link niet inhoudelijk of extern gecontroleerd. Deze schets vraagt een geldige URL; het platform mag dat
                eisen.
              </p>
              {error && (
                <p id={errId} role="alert" className="mt-2 text-[0.875rem] font-semibold text-xp-ink">
                  {error}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-5">
              <label htmlFor="proof-note" className="font-semibold">
                Korte notitie <span className="font-normal text-ink-3">(optioneel)</span>
              </label>
              <textarea
                id="proof-note"
                rows={3}
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="mt-2 w-full rounded-xl border border-ink/55 bg-paper px-3.5 py-3 text-base placeholder:text-ink-3 focus:border-ink"
              />
            </div>
          )}
          <div className="mt-6 flex flex-col-reverse gap-2 min-[25rem]:flex-row min-[25rem]:justify-end">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2.5 font-semibold text-ink-2 hover:bg-paper-2">
              Annuleren
            </button>
            <button type="submit" className="rounded-full bg-ink px-5 py-2.5 font-semibold text-paper">
              Afvinken
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function PostponeDialog({
  slot,
  onClose,
  afterClose,
  onDone,
}: {
  slot?: Slot;
  onClose: () => void;
  afterClose: () => void;
  onDone: (key: string, reason: ReasonId) => void;
}) {
  const [reason, setReason] = useState<ReasonId | ''>('');
  useEffect(() => setReason(''), [slot?.key]);
  return (
    <Modal open={!!slot} onClose={onClose} afterClose={afterClose} title="Waarom schuif je deze missie door?">
      {slot && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (reason) onDone(slot.key, reason);
          }}
        >
          <p className="text-ink-2">{slot.mission.title}</p>
          <fieldset className="mt-5">
            <legend className="font-semibold">Eén snelle keuze, geen oordeel</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {postponeReasons.map((r, i) => (
                <label key={r.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="reason"
                    value={r.id}
                    autoFocus={i === 0}
                    checked={reason === r.id}
                    onChange={() => setReason(r.id)}
                    className="peer sr-only"
                  />
                  <span className="inline-block rounded-full border border-line bg-paper px-4 py-2 font-medium peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-xp-ink">
                    {r.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-4 text-[0.8125rem] text-ink-3">Er draait hier geen AI: je reden wordt opgeslagen voor latere analyse.</p>
          <div className="mt-6 flex flex-col-reverse gap-2 min-[25rem]:flex-row min-[25rem]:justify-end">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2.5 font-semibold text-ink-2 hover:bg-paper-2">
              Annuleren
            </button>
            <button
              type="submit"
              disabled={!reason}
              className="rounded-full bg-ink px-5 py-2.5 font-semibold text-paper disabled:opacity-40"
            >
              Doorschuiven
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function ReplaceDialog({
  slot,
  onClose,
  afterClose,
  onDone,
}: {
  slot?: Slot;
  onClose: () => void;
  afterClose: () => void;
  onDone: (key: string, m: DemoMission) => void;
}) {
  const [pick, setPick] = useState('');
  useEffect(() => setPick(''), [slot?.key]);
  const options = slot ? [slot.base, ...slot.base.alternatives].filter((m) => m.id !== slot.mission.id).slice(0, 3) : [];
  return (
    <Modal open={!!slot} onClose={onClose} afterClose={afterClose} title="Kies een andere missie">
      {slot && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const m = options.find((o) => o.id === pick);
            if (m) onDone(slot.key, m);
          }}
        >
          <fieldset>
            <legend className="text-ink-2">
              In plaats van: <span className="font-semibold text-ink">{slot.mission.title}</span>
            </legend>
            <div className="mt-4 grid gap-2">
              {options.map((m, i) => {
                const tag =
                  slot.mission.id === slot.base.id ? alternativeLabels[i] : m.id === slot.base.id ? 'Oorspronkelijk' : 'Alternatief';
                return (
                  <label key={m.id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="alt"
                      value={m.id}
                      autoFocus={i === 0}
                      checked={pick === m.id}
                      onChange={() => setPick(m.id)}
                      className="peer sr-only"
                    />
                    <span className="block rounded-2xl border border-line bg-paper p-3.5 peer-checked:border-ink peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-xp-ink">
                      <span className="flex flex-wrap items-center gap-1.5 text-[0.6875rem] font-semibold">
                        <span className="rounded-full bg-ink px-2 py-0.5 text-paper">{tag}</span>
                        <span className="rounded-full bg-xp-soft px-2 py-0.5 text-xp-ink">
                          {effortLabel[m.effort]} · {effortXp[m.effort]} XP
                        </span>
                        <span className="text-ink-3">{m.time}</span>
                      </span>
                      <span className="mt-1.5 block font-semibold">{m.title}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <p className="mt-4 text-[0.8125rem] text-ink-3">
            De inhoud van een missie kun je niet zelf bewerken. Vervangen levert zelf geen XP op.
          </p>
          <div className="mt-6 flex flex-col-reverse gap-2 min-[25rem]:flex-row min-[25rem]:justify-end">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2.5 font-semibold text-ink-2 hover:bg-paper-2">
              Annuleren
            </button>
            <button type="submit" disabled={!pick} className="rounded-full bg-ink px-5 py-2.5 font-semibold text-paper disabled:opacity-40">
              Kies deze missie
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
