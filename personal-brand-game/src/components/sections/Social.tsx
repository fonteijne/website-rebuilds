import { useRef } from 'react';
import { gsap, MQ, useDeferredGSAP } from '../../lib/gsap';
import { social } from '../../content/concept';
import SectionHead from '../ui/SectionHead';
import StatusChip from '../ui/StatusChip';
import Refs from '../ui/Refs';

// Three arcs on a circle (r=120, centre 160,160), each ending just before the next node.
const R = 120;
const C = 160;
const angles = [-90, 30, 150];
const pt = (deg: number) => [C + R * Math.cos((deg * Math.PI) / 180), C + R * Math.sin((deg * Math.PI) / 180)] as const;
const arcs = angles.map((a, i) => {
  const [x1, y1] = pt(a + 22);
  const [x2, y2] = pt(angles[(i + 1) % 3] + (i === 2 ? 360 : 0) - 22);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
});

export default function Social() {
  const scope = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-wheel]', start: 'top 70%' } });
        tl.from('[data-wheel-node]', { scale: 0, transformOrigin: '50% 50%', stagger: 0.5, duration: 0.5, ease: 'back.out(2)' });
        // DrawSVG on the connecting arcs (gsap-skills: plugins → DrawSVGPlugin).
        tl.from('[data-wheel-arc]', { drawSVG: '0%', stagger: 0.5, duration: 0.6, ease: 'power1.inOut' }, 0.25);
        tl.from('[data-wheel-step]', { autoAlpha: 0, x: 16, stagger: 0.5, duration: 0.5 }, 0.1);
      });
    },
    { scope },
  );

  return (
    <section ref={scope} aria-labelledby="sociaal" className="border-t border-line bg-paper-2/60 py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          id="sociaal"
          eyebrow="Sociale laag"
          title="Een buddy die je bereik versterkt, geen beoordelaar."
          intro="Individuele missies en gezamenlijke uitdagingen, met meldingen over wat de ander doet. De melding komt met een concrete vervolgactie."
        />

        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div data-wheel className="mx-auto w-full max-w-[22rem]">
            <svg
              viewBox="0 0 320 320"
              className="w-full"
              role="img"
              aria-label="Het sociale vliegwiel: Benno vinkt af, Carsten deelt, samen groeit het bereik, en weer terug."
            >
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0 10 5 0 10z" fill="#ff5b1f" />
                </marker>
              </defs>
              <circle cx={C} cy={C} r={R} fill="none" stroke="#d8cfbf" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" />
              {arcs.map((d) => (
                <path
                  key={d}
                  data-wheel-arc
                  d={d}
                  fill="none"
                  stroke="#ff5b1f"
                  strokeWidth="4"
                  strokeLinecap="round"
                  markerEnd="url(#arrow)"
                />
              ))}
              {angles.map((a, i) => {
                const [x, y] = pt(a);
                const label = ['B', 'C', '+'][i];
                return (
                  <g key={a} data-wheel-node>
                    <circle cx={x} cy={y} r="30" fill={i === 2 ? '#ff5b1f' : '#17140f'} />
                    <text
                      x={x}
                      y={y + 8}
                      textAnchor="middle"
                      fontFamily="Bricolage Grotesque Variable, sans-serif"
                      fontWeight="800"
                      fontSize="24"
                      fill={i === 2 ? '#17140f' : '#f4efe6'}
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
              <text
                x={C}
                y={C - 4}
                textAnchor="middle"
                fontFamily="Bricolage Grotesque Variable, sans-serif"
                fontWeight="700"
                fontSize="17"
                fill="#17140f"
              >
                wederzijds
              </text>
              <text x={C} y={C + 18} textAnchor="middle" fontFamily="Inter Variable, sans-serif" fontSize="12" fill="#6b6458">
                handmatig afvinken is genoeg
              </text>
            </svg>
          </div>

          <ol className="grid gap-4">
            {social.flywheel.map((s, i) => (
              <li key={s.who} data-wheel-step className="card flex items-start gap-4 p-5">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-full font-display font-bold ${i === 2 ? 'bg-xp text-ink' : 'bg-ink text-paper'}`}
                >
                  {i + 1}
                </span>
                <p className="text-lg leading-snug">
                  <b className="font-display">{s.who}</b> {s.text}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2">
          {social.points.map((p) => (
            <article key={p.title} data-reveal className="card p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold md:text-xl">{p.title}</h3>
                <StatusChip status={p.status} label={p.status === 'idee' ? 'Idee, niet besloten' : undefined} />
              </div>
              <p className="mt-2 text-ink-2">{p.text}</p>
              <Refs refs={p.refs} className="mt-3" />
            </article>
          ))}
        </div>

        <div data-reveal className="mt-6 rounded-2xl border border-dashed border-ink-3 p-5 md:p-6">
          <h3 className="flex items-center gap-2 font-bold">
            <StatusChip status="open" /> Nog uit te werken
          </h3>
          <ul className="mt-3 grid gap-1.5 text-ink-2">
            {social.open.map((q) => (
              <li key={q}>— {q}</li>
            ))}
          </ul>
          <Refs refs={social.refs} className="mt-3" />
        </div>
      </div>
    </section>
  );
}
