import Image from "next/image";
import DemoForm from "@/components/demo/DemoForm";
import Icon, { type IconName } from "@/components/ui/Icon";
import Reveal from "@/components/fx/Reveal";
import { cta, demoForm, finalCta, hero } from "@/lib/content";
import { images } from "@/lib/images";

/**
 * Final CTA with the demo form: the page's closing crescendo, mirroring the hero
 * (faint grid, cobalt glow, the bonsai) so the page ends where it started.
 *
 * Layout
 * - lg: two columns. Left: eyebrow, title, lead, "What happens next" (3 steps with a vertical
 *   connector). Right: the form card, with the alternative contact in its footer (+ trust chips).
 * - Phones: title/lead → form card → what happens next → alternative contact (DOM order = visual
 *   order = focus order; lg uses explicit grid placement).
 * - The alternative contact is rendered twice (lg:hidden / hidden lg:flex, so only one is ever in
 *   the tab order): in the left column it came after the form in the DOM but sat beside its upper
 *   half on lg, so Tab went form → back up-left → footer. CSS `order` would split DOM and visual
 *   order again, so the block moves in the DOM instead.
 *
 * Motion (calm, once): title lines fade up with a stagger, steps and trust chips follow
 * (Reveal = ScrollTrigger.batch, once). The form card is deliberately static: the inputs are
 * never hidden or delayed, also not before hydration. Reduced motion / no JS: all static.
 *
 * Atmosphere is decorative only (aria-hidden, pointer-events-none): one huge radial cobalt glow
 * (fades to transparent at its own edges, so no seam at the section borders; no blur filter)
 * and, from lg, the bonsai growing out from behind the form card.
 * Server component; only DemoForm (and the Reveal wrappers) hydrate.
 */
export default function FinalCta() {
  return (
    <section id="demo" aria-labelledby="demo-title" className="section-y relative isolate overflow-hidden">
      <Atmosphere />

      <div className="container-x grid gap-12 sm:gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] xl:gap-x-20">
        {/* 1. Intro */}
        <div className="max-w-2xl lg:col-start-1 lg:row-start-1">
          <Reveal y={12}>
            <p className="eyebrow">{finalCta.eyebrow}</p>
          </Reveal>

          {/* ~85% of text-display; on lg it follows the narrower column so lines don't re-wrap. */}
          <Reveal
            as="h2"
            id="demo-title"
            y={30}
            stagger={0.1}
            className="text-display mt-6 text-[clamp(2.1rem,1.2rem+4.15vw,4.75rem)] lg:text-[clamp(2.9rem,6.6vw-1.25rem,4.5rem)]"
          >
            {finalCta.titleLines.map((line) => (
              <span key={line} data-reveal-item className="text-gradient -mb-[0.1em] block w-fit pb-[0.1em]">
                {line}
              </span>
            ))}
          </Reveal>

          <Reveal y={16}>
            <p className="text-lead mt-7 max-w-xl text-pretty text-sand/80">{finalCta.lead}</p>
          </Reveal>
        </div>

        {/* 2. Form card */}
        {/* lg: the card starts lower, leaving room for the bonsai crown beside the title (echoes the hero). */}
        <div className="relative min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-24 xl:pt-32">
          <Bonsai />
          <div className="card-night relative rounded-[var(--radius-panel)] p-6 shadow-[0_40px_120px_-40px_rgb(0_0_210/0.55)] sm:p-8">
            {/* Light catching the top edge of the panel. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-sky/70 to-transparent"
            />
            <h3 id="final-demo-form-title" className="text-h3 text-gradient w-fit text-balance">{demoForm.title}</h3>
            <p className="mt-2 text-sand/70">{demoForm.subtitle}</p>
            <div className="mt-6 sm:mt-7">
              <DemoForm id="demo-form" headingId="final-demo-form-title" />
            </div>
            <AltContact className="mt-7 hidden pt-6 lg:flex" />
          </div>

          <Reveal as="ul" y={10} stagger={0.06} className="mt-5 flex flex-wrap justify-center gap-2">
            {hero.trust.map((t) => (
              <li key={t.label} data-reveal-item className="chip px-3 py-1.5 text-[0.8125rem] text-sand/80">
                <Icon name={t.icon as IconName} className="size-3.5 shrink-0 text-sky" />
                {t.label}
              </li>
            ))}
          </Reveal>
        </div>

        {/* 3. What happens next + alternative contact */}
        <div className="max-w-xl lg:col-start-1 lg:row-start-2">
          <h3 className="eyebrow">{finalCta.nextTitle}</h3>
          <Reveal y={18} stagger={0.12} className="mt-7">
            <ol role="list">
              {finalCta.next.map((step, i) => {
                const last = i === finalCta.next.length - 1;
                return (
                  <li key={step.n} data-reveal-item className={`relative flex gap-5 ${last ? "" : "pb-8"}`}>
                    {/* Vertical connector from this step's circle to the next one. */}
                    {last ? null : (
                      <span
                        aria-hidden
                        className="absolute bottom-1 left-5 top-12 w-px -translate-x-1/2 bg-linear-to-b from-sky/50 to-sand/10"
                      />
                    )}
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-deep text-[0.9375rem] font-bold text-white ring-1 ring-sky/35"
                    >
                      {step.n}
                    </span>
                    <div className="min-w-0 pt-1.5">
                      <p className="text-lg font-bold leading-snug text-sand">{step.title}</p>
                      <p className="mt-1.5 text-pretty text-[0.9375rem] leading-relaxed text-sand/70">{step.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Reveal>

          <AltContact className="mt-10 flex pt-7 lg:hidden" />
        </div>
      </div>
    </section>
  );
}

/**
 * "Prefer to talk first?" + the phone link. Static (not revealed): always visible and focusable.
 * `className` sets display (flex / hidden) and spacing per breakpoint.
 */
function AltContact({ className }: { className: string }) {
  return (
    <div className={`flex-wrap items-center gap-x-5 gap-y-3 border-t border-sand/10 ${className}`}>
      <p className="text-sand/75">{finalCta.altContact}</p>
      <a href={cta.expert.href} className="group inline-flex min-h-11 items-center gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.05] text-sky ring-1 ring-sand/15 transition-colors duration-300 group-hover:bg-cobalt group-hover:text-white group-hover:ring-cobalt"
        >
          <Icon name="phone" className="size-[1.1rem]" />
        </span>
        <span className="font-bold text-sand">
          <span className="sr-only">{cta.expert.label}: </span>
          <span className="whitespace-nowrap underline decoration-sky/40 underline-offset-4 transition-colors group-hover:text-sky group-hover:decoration-sky">
            {cta.expert.value}
          </span>
        </span>
      </a>
    </div>
  );
}

/** Faint grid + one huge cobalt glow + a cyan accent behind the form (radial gradients only). */
function Atmosphere() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className="bg-grid absolute inset-x-0 top-0 h-[44rem] opacity-50" />
      {/* inset-y-0: the ellipse touches the section's top and bottom and is transparent there. */}
      <div className="glow-cobalt absolute inset-y-0 left-1/2 w-[72rem] -translate-x-1/2 opacity-80 sm:w-[96rem] lg:left-[64%] lg:w-[110rem]" />
      <div className="glow-cyan absolute right-[-10rem] top-[12%] size-[30rem] opacity-60 lg:right-[2%] lg:top-[6%] lg:size-[38rem]" />
    </div>
  );
}

/**
 * The hero's bonsai growing out from behind the form card: the crown sits in the column's top
 * padding (inside the section, so overflow-hidden never cuts it), the pot is hidden by the card.
 * lg only: on phones the card is full width and the tree would sit behind the lead text.
 * Lazy (default), low opacity, masked to the crown (crown ≈ x 37–75%, y 13–50% of the image).
 * Same `src` and `quality` as the hero image and, from lg, the same `sizes` (the hero's real
 * rendered width), so the browser picks the same file and reuses it from the cache. It renders a bit
 * wider (672px at lg, 768px at xl vs the hero's ~59vw/800px): at 35% opacity behind a mask that small
 * upscale doesn't show, a second download would. Below lg it is display:none (lazy: never fetched).
 */
function Bonsai() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -top-[7.5rem] left-1/2 -z-10 hidden w-[150%] -translate-x-[56%] opacity-35 lg:block xl:-top-[8rem]"
    >
      <Image
        src={images.heroBonzai}
        alt=""
        quality={75}
        sizes="(min-width: 1360px) 800px, (min-width: 1024px) 59vw, 1px"
        placeholder="blur"
        className="h-auto w-full [mask-image:radial-gradient(ellipse_46%_40%_at_56%_32%,#000_40%,transparent_100%)]"
      />
    </div>
  );
}
