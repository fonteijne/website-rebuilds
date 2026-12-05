import { mvpScope, nextSteps, researchQuestions, spike } from '../../content/concept';
import SectionHead from '../ui/SectionHead';
import Refs from '../ui/Refs';
import StatusChip from '../ui/StatusChip';
import type { ResearchQuestion } from '../../content/concept';

const stateChip: Record<ResearchQuestion['state'], { status: 'besloten' | 'voorstel' | 'open'; label: string }> = {
  beantwoord: { status: 'besloten', label: 'Beantwoord' },
  deels: { status: 'voorstel', label: 'Deels beantwoord' },
  open: { status: 'open', label: 'Open' },
};

export default function Mvp() {
  return (
    <section aria-labelledby="mvp" className="border-t border-line bg-paper-2/60 py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          id="mvp"
          eyebrow="Stand van zaken"
          title="Wat we weten, wat in de MVP zit, en wat eerst moet."
          intro="De vijf vragen waarmee het concept begon, en waar het logboek nu staat. Daaronder de MVP-besluiten die al genomen zijn."
        />

        <ol className="grid gap-4 lg:grid-cols-2">
          {researchQuestions.map((r, i) => (
            <li key={r.q} data-reveal className={`card flex flex-col p-5 md:p-6 ${i === 0 ? 'lg:col-span-2' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="max-w-xl text-xl leading-tight font-bold md:text-2xl">{r.q}</h3>
                <StatusChip status={stateChip[r.state].status} label={stateChip[r.state].label} />
              </div>
              <p className="mt-3 text-ink-2">{r.answer}</p>
              {r.remaining && (
                <p className="mt-3 text-[0.9375rem]">
                  <span className="font-semibold">Nog open: </span>
                  <span className="text-ink-2">{r.remaining}</span>
                </p>
              )}
              <Refs refs={r.refs} className="mt-auto pt-4" />
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-4 lg:grid-cols-3">
          <ScopeList title="In de MVP" status="besloten" chip="MVP-besluit" items={mvpScope.inMvp} className="lg:col-span-2" />
          <div className="grid content-start gap-4">
            <ScopeList title="Buiten of na de MVP" status="later" chip="Niet in MVP" items={mvpScope.notInMvp} />
            <ScopeList title="Eerst te doen" status="besloten" chip="Besluit" items={mvpScope.first} dark />
          </div>
        </div>

        <article data-reveal className="mt-16 overflow-hidden rounded-[1.25rem] border border-ink bg-card">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="on-night bg-ink p-6 text-night-text md:p-8">
              <p className="eyebrow text-xp">Technische spike</p>
              <h3 className="mt-2 text-2xl leading-tight font-bold md:text-3xl">Kostenefficiënte kansendetectie</h3>
              <p className="mt-3 text-night-mute">{spike.intro}</p>
              <p className="mt-6 text-[0.9375rem]">
                <b>Beoogde uitkomst.</b> <span className="text-night-mute">{spike.outcome}</span>
              </p>
              <p className="mt-4 rounded-xl bg-night-2 p-3 text-[0.875rem] text-night-mute">{spike.caveat}</p>
              <Refs refs={spike.refs} tone="dark" className="mt-4" />
            </div>
            <ol className="grid gap-px bg-line">
              {spike.questions.map((q, i) => (
                <li key={q} className="flex gap-4 bg-card p-5">
                  <span className="font-display text-2xl leading-none font-bold text-xp-ink tabular-nums">{i + 1}</span>
                  <p>{q}</p>
                </li>
              ))}
            </ol>
          </div>
        </article>

        <article
          data-reveal
          className="mt-16 grid gap-6 rounded-[1.25rem] bg-xp p-6 text-ink md:grid-cols-[1fr_1.4fr] md:p-10 [&_:focus-visible]:outline-ink"
        >
          <div>
            <p className="eyebrow">Volgende sessie</p>
            <h3 className="mt-2 text-3xl leading-tight font-extrabold md:text-4xl">Hier pakken we het weer op.</h3>
            <p className="mt-3 font-medium">{nextSteps.intro}</p>
          </div>
          <div>
            <ol className="grid gap-3">
              {nextSteps.steps.map((s, i) => (
                <li key={s} className="flex items-center gap-4 rounded-2xl bg-ink/90 p-4 font-display text-lg font-semibold text-paper">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-xp text-ink">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <Refs refs={nextSteps.refs} className="mt-3 [&_*]:!text-ink" />
          </div>
        </article>
      </div>
    </section>
  );
}

function ScopeList({
  title,
  status,
  chip,
  items,
  className = '',
  dark = false,
}: {
  title: string;
  status: 'besloten' | 'later';
  chip: string;
  items: { text: string; refs: number[] }[];
  className?: string;
  dark?: boolean;
}) {
  return (
    <article
      data-reveal
      className={`rounded-[1.25rem] border p-5 md:p-6 ${dark ? 'on-night border-ink bg-ink text-night-text' : 'border-line bg-card'} ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xl font-bold">{title}</h3>
        <StatusChip status={status} label={chip} />
      </div>
      <ul className={`mt-4 grid gap-3 ${items.length > 4 ? 'md:grid-cols-2' : ''}`}>
        {items.map((it) => (
          <li key={it.text} className={`border-t pt-3 ${dark ? 'border-night-line' : 'border-line'}`}>
            <p>{it.text}</p>
            <Refs refs={it.refs} tone={dark ? 'dark' : 'light'} className="mt-1" />
          </li>
        ))}
      </ul>
    </article>
  );
}
