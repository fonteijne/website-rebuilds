import { coach } from '../../content/concept';
import SectionHead from '../ui/SectionHead';
import StatusChip, { StatusDot } from '../ui/StatusChip';
import Refs from '../ui/Refs';
import { statusMeta } from '../../content/meta';

const inlineLabel = { besloten: 'besloten', voorstel: 'voorstel', idee: 'idee', open: 'open', later: 'na de MVP' } as const;

export default function Coach() {
  return (
    <section aria-labelledby="coach" className="on-night bg-night py-20 text-night-text md:py-28">
      <div className="wrap">
        <SectionHead
          id="coach"
          tone="dark"
          eyebrow="AI-coach en research"
          title="Van onderbouwd onderzoek naar je volgende stap."
          intro="De doelgroep weet vaak niet welke volgende stap verstandig is. Het platform adviseert daarom zelf passende missies, onderbouwd door research, in plaats van alleen te vertrouwen op zelfbedachte taken."
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {coach.map((c, i) => (
            <article
              key={c.title}
              data-reveal
              className={`flex flex-col rounded-[1.25rem] border border-night-line bg-night-2 p-5 md:p-6 ${i === 0 ? 'xl:col-span-2' : ''} ${i === coach.length - 1 ? 'md:col-span-2' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold text-xp tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <StatusChip status={c.status} label={c.status === 'idee' ? 'Brainstorm' : undefined} />
              </div>
              <h3 className="mt-3 text-xl leading-tight font-bold md:text-2xl">{c.title}</h3>
              <p className="mt-3 text-night-mute">{c.text}</p>
              {c.bullets && (
                <ul className="mt-4 grid gap-2 border-t border-night-line pt-4 text-[0.9375rem]">
                  {c.bullets.map((b) => (
                    <li key={b.text} className="flex items-start gap-2.5">
                      <StatusDot status={b.status} className="mt-[0.45rem]" />
                      <span>
                        <span className="sr-only">{statusMeta[b.status].label}: </span>
                        {b.text}
                        {b.status !== c.status && ' '}
                        {b.status !== c.status && (
                          <span className="text-[0.75rem] whitespace-nowrap text-night-mute" aria-hidden="true">
                            ({inlineLabel[b.status]})
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <Refs refs={c.refs} tone="dark" className="mt-auto pt-4" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
