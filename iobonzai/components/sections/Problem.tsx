import SectionHeading from "@/components/ui/SectionHeading";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/fx/Reveal";
import CountUp from "@/components/fx/CountUp";
import SiloDiagram from "@/components/fx/SiloDiagram";
import { a11y, problem } from "@/lib/content";

/**
 * Brand gradient on CountUp's visible counter only (its last child). Putting `.text-gradient` on
 * the CountUp root would also clip the hidden width-reserving copy into the gradient (Chrome
 * paints background-clip:text for visibility:hidden descendants), which ghosts during the count.
 */
const NUMBER_GRADIENT =
  "[&>span:last-child]:bg-[linear-gradient(to_right,#fff,var(--color-blush))] [&>span:last-child]:bg-clip-text [&>span:last-child]:text-transparent";

/**
 * Stats Reveal stagger per card, and when each count starts after its card entered: 0.4 s, where
 * Reveal's power3.out fade (1 s; phones 0.75 s) is at ~80-95% opacity. Waiting for the whole fade
 * left a fully visible "0%" on each card for 0.5-0.8 s.
 */
const STAT_STAGGER = 0.1;
const STAT_COUNT_AT = 0.4;

/**
 * Split off the last word so the external-link arrow never wraps onto a line of its own. The space
 * before it is a no-break space inside the nowrap span: a plain space between the text and the
 * span was dropped from Chrome's accessible name ("Index2024").
 */
const head = (text: string) => text.slice(0, Math.max(0, text.lastIndexOf(" ")));
const tail = (text: string) => text.slice(text.lastIndexOf(" ") + 1);

/**
 * Problem (PAS, research-cro.md §3.5): recognition first, then proof, then the before/after.
 * - Lead = the two problem sentences from the live site.
 * - Three cited third-party stats (CountUp: final value in the server HTML, no CLS). Each count
 *   starts once its card is mostly faded in (STAT_COUNT_AT), so the per-frame number writes share
 *   only the tail of the fade-in. The sources are external links, so they open in a new
 *   tab with noopener/noreferrer.
 * - SiloDiagram (client island) shows "From AI silos to one AI layer"; its meaning is also
 *   given as visible text lists inside the diagram card. The card itself has no entrance (see below).
 * Server component; only CountUp, Reveal and SiloDiagram hydrate.
 */
export default function Problem() {
  const d = problem.diagram;
  return (
    <section id="problem" aria-labelledby="problem-title" className="section-y relative isolate overflow-x-clip">
      {/* Atmosphere: one cheap radial glow behind the diagram (no blur filter). */}
      <div
        aria-hidden
        className="glow-cobalt pointer-events-none absolute -left-[18rem] bottom-[8%] -z-10 h-[36rem] w-[48rem] opacity-30 sm:-left-[12rem]"
      />

      <div className="container-x">
        <SectionHeading
          id="problem-title"
          eyebrow={problem.eyebrow}
          title={problem.title}
          lead={problem.body.join(" ")}
        />

        {/* Three columns from lg: at md (768) each card was ~214px wide and the labels ran to 8 lines. */}
        <Reveal as="ul" className="mt-12 grid gap-4 sm:mt-14 md:gap-5 lg:grid-cols-3" y={24} stagger={STAT_STAGGER}>
          {problem.stats.map((stat, i) => (
            <li key={stat.label} data-reveal-item className="card relative flex flex-col overflow-hidden p-6 sm:p-7 lg:p-8">
              <div aria-hidden className="glow-cobalt pointer-events-none absolute -right-24 -top-28 size-64 opacity-35" />
              <p className="text-display relative leading-none max-md:text-[3.5rem]">
                <CountUp to={stat.value} suffix={stat.suffix} delay={STAT_COUNT_AT + i * STAT_STAGGER} className={NUMBER_GRADIENT} />
              </p>
              <p className="text-lead relative mt-5 text-pretty text-sand/85">{stat.label}</p>
              <div className="relative mt-auto pt-6">
                <div aria-hidden className="hairline mb-1 opacity-70" />
                {/* inline-block + py-3: a >= 44px target; the arrow stays glued to the last word. */}
                <a
                  href={stat.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-block py-3 text-sm leading-snug text-sand/60 underline decoration-sand/30 underline-offset-4 transition-colors duration-300 hover:text-sky hover:decoration-sky/70"
                >
                  {head(stat.source)}
                  <span className="whitespace-nowrap">
                    {"\u00a0"}
                    {tail(stat.source)}
                    <Icon
                      name="arrow"
                      strokeWidth={2}
                      className="ml-1 inline-block size-3.5 -rotate-45 align-[-0.15em] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                  <span className="sr-only"> {a11y.newTab}</span>
                </a>
              </div>
            </li>
          ))}
        </Reveal>

        {/* No Reveal on the diagram card: fading the whole card up while scrolling made #problem the
            jankiest stretch of the desktop scroll (the 1100 x 665 px card as its own moving layer for
            a second, on top of the stats reveal). The diagram's own play-once is its entrance. */}
        <div className="mt-14 sm:mt-20 lg:mt-24">
          <SiloDiagram
            titleId="problem-diagram-title"
            title={d.title}
            beforeLabel={d.beforeLabel}
            afterLabel={d.afterLabel}
            silos={d.silos}
            beforePoints={d.beforePoints}
            hubCaption={d.hubCaption}
            afterPoints={d.afterPoints}
          />
        </div>
      </div>
    </section>
  );
}
