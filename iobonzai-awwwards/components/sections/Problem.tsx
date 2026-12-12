import type { CSSProperties } from "react";
import ChapterOpener from "@/components/ui/ChapterOpener";
import AssemblingMark from "@/components/ui/AssemblingMark";
import Icon from "@/components/ui/Icon";
import { brand } from "@/components/ui/BrandText";
import CountUp from "@/components/fx/CountUp";
import InRegisterScene from "@/components/fx/InRegisterScene";
import { a11y, problem } from "@/lib/content";

/**
 * Scattered start positions of the six silo slugs in the stage (SPEC §4.3): --bx in cqw, --by in
 * cqh, --br in degrees. Read by the CSS (first paint) and by InRegisterScene's timeline (from the
 * inline style), so they live only here.
 *
 * Deviation from the §4.3 table (README): slug 2 {16, -30} → {10, -14}, slug 3 bx -4 → 8, slug 4
 * bx 22 → 12, slug 5 by 34 → 31, slug 6 by 40 → 28. With the spec values the readable hold
 * (progress 0 → 0.15) put slug 2 under the toggle, slug 3 over the before-points, slug 4 past the
 * right edge and slug 6 below the fold at 1024–1920 (slug 5 too on 650–720 px tall screens). On
 * short stages the cqh unit is capped as well (s-hero-problem.css, InRegisterScene).
 */
const SCATTER = [
  { bx: -14, by: -22, br: -6 },
  { bx: 10, by: -14, br: 4 },
  { bx: 8, by: 6, br: -3 },
  { bx: 12, by: 12, br: 8 },
  { bx: -18, by: 31, br: 5 },
  { bx: 8, by: 28, br: -7 },
] as const;

/**
 * Split off the last word so the external-link arrow never wraps onto a line of its own. The space
 * before it is a no-break space inside the nowrap span: a plain space between the text and the
 * span was dropped from Chrome's accessible name ("Index2024"). (Site 1.)
 */
const head = (text: string) => text.slice(0, Math.max(0, text.lastIndexOf(" ")));
const tail = (text: string) => text.slice(text.lastIndexOf(" ") + 1);

/**
 * No orphan and no stub: the last `count` words in a nowrap span. The first sentence keeps three
 * ("already use AI."): with two, the static heading (reduced motion, the toggle off, before
 * hydration) broke "Your teams already / use AI." while SplitText's word boxes gave "Your teams /
 * already use AI."; now both read "Your teams / already use AI." (≈ 225 px at 390, fits from 320).
 * Not a no-break space: SplitText normalises it back to a breakable one. The space before the span
 * is part of the preceding text node: as a whitespace-only node of its own it sits exactly at the
 * line break and Chrome dropped it from the accessible name ("alreadyuse").
 */
function keepLastWords(text: string, count: number) {
  const words = text.split(" ");
  if (words.length <= count) return text;
  return (
    <>
      {`${words.slice(0, -count).join(" ")} `}
      <span className="whitespace-nowrap">{words.slice(-count).join(" ")}</span>
    </>
  );
}

/**
 * The H2 as two blocks split at the sentence boundary (the words are unchanged): the first
 * sentence in the ink gradient, the second in mauve. A <br> (not block spans) so SplitText can
 * still split the heading into masked lines; the space before it keeps the accessible name
 * "… use AI. Just not together." (SplitText's aria-label is the textContent).
 */
function ProblemTitle({ text }: { text: string }) {
  const at = text.indexOf(". ");
  if (at < 0) return <span className="ink-gradient">{text}</span>;
  return (
    <>
      <span className="ink-gradient">{keepLastWords(text.slice(0, at + 1), 3)}</span> <br />
      <span className="text-mauve">{text.slice(at + 2)}</span>
    </>
  );
}

/**
 * 01 The problem `#problem` (SPEC §4.3). Server component; client leaves: SplitHeading (in the
 * opener), CountUp ×3 and InRegisterScene (behaviour only; its DOM is rendered here).
 *
 * - Opener: numeral 01, split layout; the H2 in two blocks (ink gradient / mauve); the two body
 *   sentences at lead size in cols 4–8.
 * - Stats: a rule each, the numeral (CountUp, rises through a mask, % in mauve on the cap line),
 *   the label and the cited source (new tab, sr-only note).
 * - The In Register scene: one DOM, restyled per mode by app/styles/s-hero-problem.css (see
 *   InRegisterScene). All meaning is in DOM lists (H3, the semantic slug list, before/after points,
 *   the hub text); `.slugs-dup`, the bar, the mark and the plates are aria-hidden. Nothing in the
 *   stage is focusable except the toggle (only displayed in stage mode).
 */
export default function Problem() {
  const d = problem.diagram;
  return (
    <section
      id="problem"
      data-surface="paper"
      data-chapter="01"
      aria-labelledby="problem-title"
      className="section-pad relative isolate"
    >
      <div aria-hidden="true" className="grid-rules -z-1" />

      <ChapterOpener
        n="01"
        label={problem.eyebrow}
        titleId="problem-title"
        title={<ProblemTitle text={problem.title} />}
        gradient="none"
        numeral
        layout="split"
      >
        {problem.body.map((p) => (
          <p key={p} className="fs-lead text-(--fg-2) [&+p]:mt-4">
            {p}
          </p>
        ))}
      </ChapterOpener>

      <ul className="page-grid mt-(--space-block) gap-y-10">
        {problem.stats.map((stat, i) => (
          <li key={stat.label} className="col-span-full lg:col-span-4">
            <span
              aria-hidden="true"
              data-inview="rule"
              style={{ "--i": i } as CSSProperties}
              className="block h-px bg-(--rule)"
            />
            <div data-inview="mask" style={{ "--i": i } as CSSProperties} className="mt-6">
              <p data-mask className="fs-numeral text-night">
                <CountUp to={stat.value} />
                <span className="ml-[0.04em] align-top text-[0.45em] text-mauve">{stat.suffix}</span>
              </p>
            </div>
            <p className="mt-5 max-w-[26ch] text-[1.125rem] leading-snug">{stat.label}</p>
            {/* inline-block + 13 px block padding: a ≥ 44 px target (py-3 gave 43); the arrow stays glued to the last word. */}
            <a
              href={stat.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block py-[0.8125rem] text-[0.875rem] leading-snug text-(--fg-2) underline decoration-1 underline-offset-4 hover:text-(--link)"
            >
              {head(stat.source)}
              <span className="whitespace-nowrap">
                {" "}
                {tail(stat.source)}
                <Icon name="arrow" strokeWidth={2} className="ml-1 inline-block size-3.5 -rotate-45 align-[-0.15em]" />
              </span>
              <span className="sr-only"> {a11y.newTab}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="page-grid mt-(--space-block)">
        <InRegisterScene className="col-span-full">
          <div className="stage">
            <h3 id="diagram-title" className="scene-title fs-h3">
              {d.title}
            </h3>

            <div role="group" aria-labelledby="diagram-title" className="scene-toggle">
              <button
                type="button"
                data-scene-to="before"
                aria-pressed="true"
                className="min-h-11 cursor-pointer border border-(--ui-border) px-4 text-[0.875rem] font-semibold aria-pressed:border-night aria-pressed:bg-night aria-pressed:text-sand"
              >
                {d.beforeLabel}
              </button>
              <button
                type="button"
                data-scene-to="after"
                aria-pressed="false"
                className="-ml-px min-h-11 cursor-pointer border border-(--ui-border) px-4 text-[0.875rem] font-semibold aria-pressed:border-night aria-pressed:bg-night aria-pressed:text-sand"
              >
                {d.afterLabel}
              </button>
            </div>

            <div className="before">
              <p className="scene-label label">{brand(d.beforeLabel)}</p>
              <ul className="slugs">
                {d.silos.map((silo, i) => (
                  <li
                    key={silo}
                    className="slug"
                    style={{ "--bx": SCATTER[i].bx, "--by": SCATTER[i].by, "--br": SCATTER[i].br } as CSSProperties}
                  >
                    {silo}
                  </li>
                ))}
              </ul>
              <ul className="before-points grid gap-2">
                {d.beforePoints.map((point) => (
                  <li key={point} className="flex items-start gap-2 leading-snug">
                    <Icon name="close" className="mt-px size-5 shrink-0 text-mauve" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="after">
              <p className="scene-label label">{brand(d.afterLabel)}</p>
              <ul className="slugs-dup" aria-hidden="true">
                {d.silos.map((silo, i) => (
                  <li
                    key={silo}
                    className="slug slug-dup"
                    style={{ "--br": SCATTER[i].br, "--i": i } as CSSProperties}
                  >
                    {silo}
                  </li>
                ))}
              </ul>
              {/* The payoff (bar + hub) is the panels-mode trigger: InViewRoot sets data-in on it when
                  its top passes 90 % of the viewport, and the CSS plays the whole "With" panel from
                  .after:has(> .payoff[data-in]), so the bar grows and the mark gathers on screen
                  (below 1024, with motion). display: contents in stage mode. */}
              <div className="payoff" data-inview="scene">
                <div className="layer-bar" aria-hidden="true" />
                <p className="hub">
                  <AssemblingMark mode="scene" idSuffix="hub" className="w-8 shrink-0" />
                  <strong className="font-semibold">{d.hub}</strong> <span>{d.hubCaption}</span>
                </p>
              </div>
              <ul className="after-points grid gap-2">
                {d.afterPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2 leading-snug">
                    <Icon name="check" className="mt-px size-5 shrink-0 text-cobalt" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </InRegisterScene>
      </div>
    </section>
  );
}
