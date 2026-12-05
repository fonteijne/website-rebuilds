import { useDeferredValue, useMemo, useState } from 'react';
import { allQuestions, stats, type FlatQuestion } from '../../content/stats';
import { themeMeta, themeOrder } from '../../content/meta';
import type { Theme } from '../../content/types';
import SectionHead from '../ui/SectionHead';
import Refs from '../ui/Refs';
import FollowUpLink from '../ui/FollowUpLink';

export default function OpenQuestions() {
  const [showSettled, setShowSettled] = useState(false);
  // The switch itself updates at once; the (longer) list follows as a deferred, interruptible render.
  const listSettled = useDeferredValue(showSettled);

  const groups = useMemo(() => {
    const visible = allQuestions.filter((q) => listSettled || !q.followUp || q.followUp.kind === 'deels');
    const byTheme = new Map<Theme, FlatQuestion[]>();
    for (const q of visible) {
      const t = q.themes[0];
      byTheme.set(t, [...(byTheme.get(t) ?? []), q]);
    }
    return themeOrder.filter((t) => byTheme.has(t)).map((t) => ({ theme: t, items: byTheme.get(t)! }));
  }, [listSettled]);

  return (
    <section aria-labelledby="open-vragen" className="border-t border-line bg-paper-2/60 py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          id="open-vragen"
          eyebrow="Open vragen"
          title="Nog uit te zoeken."
          intro={`Alle open vragen uit het logboek op één plek, per thema. ${stats.open} staan nog volledig open, ${stats.partly} zijn deels beantwoord en ${stats.settled} zijn later in de sessie beantwoord of vervangen.`}
        />

        <label className="inline-flex cursor-pointer items-center gap-3 rounded-full border border-line bg-card py-2 pr-4 pl-2 font-semibold">
          <input
            type="checkbox"
            checked={showSettled}
            onChange={(e) => setShowSettled(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="relative h-6 w-10 rounded-full bg-paper-2 ring-1 ring-line transition-colors peer-checked:bg-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-xp-ink after:absolute after:top-1 after:left-1 after:size-4 after:rounded-full after:bg-card after:transition-transform peer-checked:after:translate-x-4"
          />
          Toon ook beantwoorde vragen
        </label>

        <div className="mt-8 gap-4 md:columns-2 xl:columns-3">
          {groups.map((g) => (
            <article key={g.theme} className="card mb-4 break-inside-avoid p-5">
              <h3 className="flex items-baseline justify-between gap-3 text-xl font-bold">
                {themeMeta[g.theme]}
                <span className="font-sans text-[0.8125rem] font-semibold text-ink-3 tabular-nums">{g.items.length}</span>
              </h3>
              <ul className="mt-3 grid gap-3">
                {g.items.map((q, i) => (
                  <li key={`${q.n}-${i}`} className="border-t border-line pt-3">
                    <p
                      className={`leading-snug ${q.followUp && q.followUp.kind !== 'deels' ? 'text-ink-3 line-through decoration-ink-3/50' : ''}`}
                    >
                      {q.text}
                    </p>
                    {q.followUp && <FollowUpLink f={q.followUp} className="mt-1.5" />}
                    <Refs refs={[q.n]} className="mt-1" />
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
