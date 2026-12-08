import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/fx/Reveal";
import { cta, faq } from "@/lib/content";

/**
 * FAQ: objection handling right before the final CTA (research-cro.md §6).
 * - Native <details name="faq">: exclusive accordion without JS (browsers without `name`
 *   support simply allow several open items). The answers are in the HTML (SEO; the FAQPage
 *   JSON-LD in app/page.tsx uses the same copy).
 * - All items start closed, so toggling only ever makes the page taller: ScrollTriggers further
 *   down (final CTA reveals) may fire a little early, never late.
 * - Desktop: heading + contact block in a sticky left column, accordion on the right.
 *   Phones: heading → accordion → contact block (the block is rendered twice and shown per
 *   breakpoint, so the DOM/focus order always matches the visual order).
 * - Motion: SplitText heading, staggered fade-up of the items (Reveal, once), CSS-only plus →
 *   cross rotation and the `faq-in` answer fade from globals.css. Reduced motion: all static.
 * Server component (no client JS of its own).
 */
export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-y relative isolate overflow-x-clip">
      {/* overflow-x-clip (not hidden): clips the glow without breaking the sticky column. */}
      <div
        aria-hidden
        className="glow-cobalt pointer-events-none absolute -left-[26rem] top-[10%] -z-10 h-[34rem] w-[52rem] opacity-20"
      />

      <div className="container-x grid gap-12 sm:gap-14 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading id="faq-title" eyebrow={faq.eyebrow} title={faq.title} />
            <StillQuestion className="mt-12 hidden lg:block" />
          </div>
        </div>

        <div className="lg:col-span-7">
          <Reveal y={18} stagger={0.06}>
            <Hairline />
            {faq.items.map((item) => (
              <div key={item.q} data-reveal-item>
                <details name="faq" className="group">
                  <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-5 rounded-lg py-5 text-lg font-bold leading-snug text-sand transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky sm:gap-8 sm:py-6 sm:text-xl">
                    <span className="text-pretty">{item.q}</span>
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-sand/20 bg-white/[0.03] text-sky transition-[rotate,background-color,border-color] duration-500 ease-out-expo group-hover:border-sand/40 group-open:rotate-45 group-open:border-sky/50 group-open:bg-sky/10 sm:size-11"
                    >
                      <Icon name="plus" className="size-4 sm:size-[1.1rem]" strokeWidth={2} />
                    </span>
                  </summary>
                  <div className="faq-body max-w-prose pb-7 pr-2 text-pretty leading-relaxed text-sand/80 sm:pb-8 sm:pr-16">
                    <p>{item.a}</p>
                    {item.link ? (
                      <Link href={item.link.href} className="link-arrow mt-4 min-h-11">
                        <span>{item.link.label}</span>
                        <Icon name="arrow" className="size-4 shrink-0" strokeWidth={2} />
                      </Link>
                    ) : null}
                  </div>
                </details>
                <Hairline />
              </div>
            ))}
          </Reveal>

          <StillQuestion className="mt-12 lg:hidden" />
        </div>
      </div>
    </section>
  );
}

/** One-sided gradient hairline: strongest under the start of the question, fading to the right. */
function Hairline() {
  return <div aria-hidden className="h-px bg-linear-to-r from-blush/30 via-sand/12 to-sand/[0.03]" />;
}

/**
 * "Still have a question?" contact block: phone (primary for this moment) + link to the contact page.
 * Static (not revealed), so its links are always visible and focusable.
 */
function StillQuestion({ className = "" }: { className?: string }) {
  return (
    <div className={`card-night max-w-md p-6 sm:p-7 ${className}`}>
      <h3 className="text-lg font-bold leading-snug text-sand">{faq.stillTitle}</h3>
      <a href={cta.expert.href} className="group mt-5 flex min-h-12 items-center gap-3.5 rounded-xl">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-cobalt text-white shadow-[0_10px_30px_-10px_rgb(0_0_210/0.9)] transition-transform duration-300 ease-brand group-hover:scale-105"
        >
          <Icon name="phone" className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm leading-snug text-sand/70">{cta.expert.label}</span>
          <span className="block whitespace-nowrap font-bold text-sand underline decoration-sky/40 underline-offset-4 transition-colors group-hover:text-sky group-hover:decoration-sky">
            {cta.expert.value}
          </span>
        </span>
      </a>
      <div className="mt-4 border-t border-sand/10 pt-4">
        <Link href={cta.contact.href} className="link-arrow min-h-11">
          <span>{cta.contact.label}</span>
          <Icon name="arrow" className="size-4 shrink-0" strokeWidth={2} />
        </Link>
      </div>
    </div>
  );
}
