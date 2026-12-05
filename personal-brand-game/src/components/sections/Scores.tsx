import { useRef } from 'react';
import { gsap, MQ, useDeferredGSAP } from '../../lib/gsap';
import { badges, leaderboard, meters } from '../../content/concept';
import SectionHead from '../ui/SectionHead';
import StatusChip from '../ui/StatusChip';
import Refs from '../ui/Refs';

const meterFill = [0.72, 0.38, 0.5, 0.6];

export default function Scores() {
  const scope = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.from('[data-meter]', {
          scaleX: 0,
          duration: 1.2,
          ease: 'power2.inOut',
          stagger: 0.12,
          scrollTrigger: { trigger: '[data-meters]', start: 'top 75%' },
        });
        gsap.from('[data-badge]', {
          rotate: -25,
          scale: 0.6,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'back.out(2)',
          scrollTrigger: { trigger: '[data-badges]', start: 'top 75%' },
        });
      });
    },
    { scope },
  );

  return (
    <section ref={scope} aria-labelledby="score" className="py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          id="score"
          eyebrow="Scoremodel"
          title="Inspanning en impact, bewust apart gehouden."
          intro="Beginnende personal brands hebben weinig tractie. Lage performance mag er niet toe leiden dat iemand lang zonder beloning blijft en afhaakt. Daarom tellen inspanning en effect apart."
        />

        <div data-meters className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {meters.map((m, i) => (
            <article key={m.name} data-reveal className="card flex flex-col p-5">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <h3 className="min-w-0 text-xl font-bold">{m.name}</h3>
                <StatusChip status={m.status} label={m.status === 'idee' ? 'Hypothese' : undefined} />
              </div>
              <div className="xp-track mt-4" aria-hidden="true">
                <div data-meter className={`xp-fill ${i % 2 ? 'opacity-70' : ''}`} style={{ transform: `scaleX(${meterFill[i]})` }} />
              </div>
              <p className="mt-4 font-semibold">{m.what}</p>
              <p className="mt-2 text-[0.9375rem] text-ink-2">{m.detail}</p>
              {m.open && (
                <p className="mt-3 text-[0.875rem] text-ink-2">
                  <StatusChip status="open" label="Open" className="mr-1.5 align-[1px]" /> {m.open}
                </p>
              )}
              <Refs refs={m.refs} className="mt-auto pt-4" />
            </article>
          ))}
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article data-reveal className="card overflow-hidden">
            <div className="p-6 md:p-8">
              <p className="eyebrow text-xp-ink">Leaderboard</p>
              <h3 className="mt-2 text-2xl font-bold md:text-3xl">Een gezonde competitie, binnen je eigen team.</h3>
              <ul className="mt-5 grid gap-2.5">
                {leaderboard.rules.map((r) => (
                  <li key={r.text} className="flex items-start gap-3">
                    <StatusChip status={r.status} className="mt-0.5 w-[5.75rem] shrink-0 justify-center" />
                    <span>{r.text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-line bg-paper px-4 py-5 md:px-8">
              <table className="w-full text-left">
                <caption className="mb-3 text-left text-[0.8125rem] text-ink-3">
                  Voorbeeldweergave van de maandranglijst. Bewust zonder scores: die worden nu niet verzonnen.
                </caption>
                <thead>
                  <tr className="text-[0.8125rem] text-ink-3">
                    <th scope="col" className="pb-2 font-medium">
                      Deelnemer
                    </th>
                    <th scope="col" className="pb-2 text-right font-medium">
                      Actie-XP
                    </th>
                    <th scope="col" className="pb-2 text-right font-medium">
                      Impactpunten
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.people.map((p) => (
                    <tr key={p} className="border-t border-line">
                      <th scope="row" className="py-3 font-semibold">
                        <span className="mr-2 inline-grid size-8 place-items-center rounded-full bg-ink font-display text-sm text-paper">
                          {p[0]}
                        </span>
                        {p}
                      </th>
                      <td className="py-3 text-right font-display text-xl text-ink-3 tabular-nums">
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">nog geen score</span>
                      </td>
                      <td className="py-3 text-right font-display text-xl text-ink-3 tabular-nums">
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">nog geen score</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 text-[0.875rem] text-ink-2">
                <StatusChip status="open" className="mr-1.5 align-[1px]" /> {leaderboard.open}
              </p>
              <Refs refs={leaderboard.refs} className="mt-3" />
            </div>
          </article>

          <article data-reveal className="card on-night bg-ink p-6 text-night-text md:p-8">
            <p className="eyebrow text-xp">Maandbadges</p>
            <h3 className="mt-2 text-2xl font-bold md:text-3xl">Erkenning, zonder voordeel.</h3>
            <ul data-badges className="mt-6 grid grid-cols-3 gap-3">
              {badges.categories.map((c, i) => (
                <li key={c} className="text-center">
                  <span data-badge className="inline-block">
                    <Medal variant={i} />
                  </span>
                  <span className="mt-2 block text-[0.8125rem] leading-tight text-night-mute">{c}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-center text-[0.75rem] text-night-mute">Voorgestelde categorieën</p>
            <ul className="mt-6 grid gap-2 border-t border-night-line pt-5 text-[0.9375rem]">
              {badges.rules.map((r) => (
                <li key={r} className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-xp" />
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-night-2 p-3 text-[0.875rem] text-night-mute">
              <b className="text-night-text">Ontwerpwaarschuwing.</b> {badges.warning}
            </p>
            <Refs refs={badges.refs} tone="dark" className="mt-4" />
          </article>
        </div>
      </div>
    </section>
  );
}

function Medal({ variant }: { variant: number }) {
  const fills = ['#ff5b1f', '#efe8db', '#8b7cf0'];
  const glyphs = ['XP', '↗', '%'];
  return (
    <svg viewBox="0 0 64 80" className="mx-auto h-20 w-16" aria-hidden="true">
      <path d="M18 0h12l6 24H24zM34 0h12l-6 24H28z" fill="#3a332a" />
      <circle cx="32" cy="50" r="26" fill={fills[variant]} />
      <circle cx="32" cy="50" r="19" fill="none" stroke="#17140f" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="3 4" />
      <text
        x="32"
        y="57"
        textAnchor="middle"
        fontFamily="Bricolage Grotesque Variable, sans-serif"
        fontWeight="800"
        fontSize="18"
        fill="#17140f"
      >
        {glyphs[variant]}
      </text>
    </svg>
  );
}
