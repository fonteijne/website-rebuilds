import type { CSSProperties } from "react";
import ChapterOpener from "@/components/ui/ChapterOpener";
import { BtnInner, btnClass } from "@/components/ui/Button";
import { PageLink } from "@/components/ui/HomeLink";
import Icon from "@/components/ui/Icon";
import { brand } from "@/components/ui/BrandText";
import { cta, faq } from "@/lib/content";

/** "Q.01" … (presentational index, aria-hidden). */
const qIndex = (i: number) => `Q.${String(i + 1).padStart(2, "0")}`;

/** Rule draw-in stagger (--stagger-rule, 40 ms). */
const ruleStyle = (i: number) => ({ "--i": i, "--stagger": "var(--stagger-rule)" }) as CSSProperties;

/**
 * 10 FAQ `#faq` (SPEC §4.13), paper surface. Server component, 0 JS of its own (the client leaves
 * are SplitHeading inside the opener and the PageLinks).
 *
 * - ≥1024: cols 1–4 hold the chapter opener (rule, "10 — FAQ", the ink-gradient H2) and the still
 *   block (h3, phone, Get in touch), sticky below the masthead; cols 5–12 hold the list. The sticky
 *   column is its own grid item, so it can never overlap the list; it only sticks on screens tall
 *   enough to show all of it (otherwise its links could sit below the fold while it is stuck).
 * - The list: native <details name="faq"> (an exclusive accordion without JS; the answers are in the
 *   HTML and match the FAQPage JSON-LD in app/page.tsx), all closed. Each summary is ≥ 64 px with
 *   a ruled top, the aria-hidden Q.0n figure, the question and a plus that turns into a cross
 *   (rotate 45°, transform 0.3 s). From 768 the row and the answer sit on the 8 columns of the page
 *   grid: Q.0n in the first, the question and the answer (slate, max 62ch) in the next six, the plus
 *   in the last.
 * - On open: site 1's `faq-in` (opacity + 8 px rise, 0.3 s, globals.css). Height is not animated.
 *   The rules draw in once (data-inview="rule", InViewRoot). Reduced motion: all instant/static.
 * - Phones (DOM order = visual order): label, H2, list, then the still block, which is rendered
 *   twice and shown per breakpoint (only one is ever displayed, so only one is in the tab order).
 */
export default function Faq() {
  const last = faq.items.length;
  return (
    <section id="faq" data-surface="paper" data-chapter="10" aria-labelledby="faq-title" className="section-pad relative">
      <div className="page-grid">
        <div className="col-span-full lg:col-span-4">
          <div className="lg:[@media(min-height:40rem)]:sticky lg:top-[calc(var(--header-h)+32px)]">
            <ChapterOpener
              n="10"
              label={faq.eyebrow}
              titleId="faq-title"
              title={faq.title}
              gradient="ink"
              layout="stack"
              className="px-0"
              titleClassName="col-span-full"
            />
            <StillQuestion className="mt-16 hidden lg:block" />
          </div>
        </div>

        <div className="col-span-full mt-12 md:mt-16 lg:col-span-8 lg:col-start-5 lg:mt-0">
          {faq.items.map((item, i) => (
            <div key={item.q} className="relative">
              <span
                aria-hidden="true"
                data-inview="rule"
                style={ruleStyle(i)}
                className="absolute inset-x-0 top-0 h-px bg-(--rule)"
              />
              <details name="faq" className="group">
                <summary className="group/q grid min-h-16 cursor-pointer [-webkit-tap-highlight-color:transparent] grid-cols-[2.5rem_minmax(0,1fr)_1.5rem] items-baseline gap-x-3 py-5 md:grid-cols-8 md:gap-x-(--gutter) md:py-6">
                  <span
                    aria-hidden="true"
                    className="fig group-open:text-(--link) group-hover/q:text-(--link) group-focus-visible/q:text-(--link)"
                  >
                    {qIndex(i)}
                  </span>
                  <span className="text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] font-normal leading-[1.3] tracking-[-0.01em] group-hover/q:text-(--link) group-focus-visible/q:text-(--link) md:col-span-6">
                    {brand(item.q)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-[1.3em] items-center justify-end self-start text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] text-(--link)"
                  >
                    <Icon
                      name="plus"
                      strokeWidth={1.6}
                      className="size-6 transition-transform duration-300 ease-out-expo group-open:rotate-45"
                    />
                  </span>
                </summary>
                <div className="faq-body grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 pb-8 md:grid-cols-8 md:gap-x-(--gutter) md:pb-10">
                  {/* col-[2/…]: one declaration, so a span utility can't reset the start column. */}
                  <div className="col-[2/-1] md:col-[2/8]">
                    <p className="max-w-[62ch] text-(--fg-2)">{brand(item.a)}</p>
                    {"link" in item && item.link ? (
                      // A plain underlined link (not .btn-text): it may wrap at 320 px.
                      <PageLink
                        href={item.link.href}
                        className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-(--link) underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:decoration-2"
                      >
                        <span>{item.link.label}</span>
                        <Icon name="arrow" className="size-[1.1em] shrink-0" strokeWidth={1.8} />
                      </PageLink>
                    ) : null}
                  </div>
                </div>
              </details>
            </div>
          ))}
          <span aria-hidden="true" data-inview="rule" style={ruleStyle(last)} className="block h-px bg-(--rule)" />

          <StillQuestion className="mt-16 lg:hidden" />
        </div>
      </div>
    </section>
  );
}

/**
 * "Still have a question?": the phone (Manrope 600, tabular, cobalt; the primary contact at this
 * moment) and "Get in touch". Never revealed or hidden by motion, so its links are always visible.
 * `className` sets display per breakpoint.
 */
function StillQuestion({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <h3 className="text-[clamp(1.25rem,1.1rem+0.5vw,1.5rem)] font-semibold leading-tight tracking-[-0.01em]">
        {faq.stillTitle}
      </h3>
      <div className="mt-3 flex flex-col items-start">
        <a href={cta.expert.href} className={btnClass("text", "lg", "tabular text-(--link)")}>
          <Icon name="phone" className="btn-icon size-[1.1em] shrink-0" strokeWidth={1.8} />
          <span className="sr-only">{cta.expert.label}: </span>
          <BtnInner>{cta.expert.value}</BtnInner>
        </a>
        <PageLink href={cta.contact.href} className={btnClass("text")}>
          <BtnInner icon="arrow">{cta.contact.label}</BtnInner>
        </PageLink>
      </div>
    </div>
  );
}
