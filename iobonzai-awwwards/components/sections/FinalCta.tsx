import type { CSSProperties } from "react";
import ChapterOpener from "@/components/ui/ChapterOpener";
import RegisteredTitle from "@/components/ui/RegisteredTitle";
import { CropMarks } from "@/components/ui/Marks";
import { BtnInner, btnClass } from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import DemoForm from "@/components/demo/DemoForm";
import { cta, demoForm, finalCta, hero } from "@/lib/content";

/** Rule draw-in stagger (--stagger-rule, 40 ms). */
const ruleStyle = (i: number) => ({ "--i": i, "--stagger": "var(--stagger-rule)" }) as CSSProperties;

/**
 * 11 Your next step `#demo` + `#demo-form` (SPEC §4.14), spot surface (cobalt = act). Server
 * component; the only client leaf is DemoForm (the opener renders no SplitHeading: split={false}).
 *
 * - Chapter opener 11 (rule, "11 — Your next step") with the title as a RegisteredTitle h2 in view
 *   mode: --fs-mega, solid white, cyan/blush plates that slide into register on a view() timeline
 *   (fxl + @supports, CSS only). Reduced motion / the site toggle / lite: no plates.
 * - ≥1024: cols 1–5 hold the lead, "What happens next" with the three steps and the alternative
 *   contact; cols 7–12 hold the form card with the trust row under it.
 * - The form card "lights up": data-surface="paper" (sand, night, cobalt focus), radius 0, white
 *   crop marks at 60 % outside its corners. It never animates in, also not before hydration: nothing
 *   moves on it except its own form feedback (and the submit's Magnet at ≥1024).
 * - Phones (DOM order = visual order = focus order): label, title, lead, form card, alternative
 *   contact (instance A), next steps, trust. Instance B sits in the desktop left column under the
 *   steps. Each breakpoint hides one (display: none), so only one is ever in the tab order.
 * - The home #demo-form follows the demo picks (syncPicks, SPEC §3.14) until a pill is touched.
 */
export default function FinalCta() {
  return (
    <section id="demo" data-surface="spot" data-chapter="11" aria-labelledby="demo-title" className="section-pad relative">
      <ChapterOpener
        n="11"
        label={finalCta.eyebrow}
        titleId="demo-title"
        split={false}
        layout="stack"
        titleClassName="col-span-full"
        title={
          <RegisteredTitle
            as="h2"
            id="demo-title"
            mode="view"
            lines={finalCta.titleLines}
            mobileBreak={{ line: 2, before: "to" }}
            className="fs-mega text-white"
          />
        }
      />

      <div className="page-grid mt-12 gap-y-14 lg:mt-20 lg:grid-rows-[auto_1fr_auto] lg:gap-y-0">
        {/* 1. Lead */}
        <p className="fs-lead col-span-full text-white lg:col-span-5 lg:row-start-1">{finalCta.lead}</p>

        {/* 2. The form card (static). CropMarks sit outside the paper surface, so they take the spot colours;
            self-start: the box (and its marks) hugs the card when the result panel is shorter than the form. */}
        <div className="relative col-span-full lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-start">
          <CropMarks className="text-white/60" />
          <div data-surface="paper" className="p-5 sm:p-10">
            <h3
              id="final-demo-form-title"
              className="text-[2rem] font-light leading-[1.05] tracking-[-0.03em] text-night sm:text-[2.25rem]"
            >
              {demoForm.title}
            </h3>
            <p className="mt-3 text-slate">{demoForm.subtitle}</p>
            <div className="mt-8">
              <DemoForm id="demo-form" headingId="final-demo-form-title" syncPicks />
            </div>
          </div>
        </div>

        {/* 3. Alternative contact (phones) + what happens next + alternative contact (≥1024) */}
        <div className="col-span-full lg:col-span-5 lg:row-start-2 lg:mt-20 lg:self-start">
          <AltContact className="mb-14 flex lg:hidden" />

          <h3 className="label text-cyan">{finalCta.nextTitle}</h3>
          <div className="relative mt-6">
            <ol role="list">
              {finalCta.next.map((step, i) => (
                <li key={step.n} className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-4 py-5">
                  <span
                    aria-hidden="true"
                    data-inview="rule"
                    style={ruleStyle(i)}
                    className="absolute inset-x-0 top-0 h-px bg-(--rule)"
                  />
                  <span aria-hidden="true" className="fig text-cyan">
                    {step.n.padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[1.0625rem] font-semibold leading-snug text-white">{step.title}</p>
                    <p className="mt-1 text-[0.9375rem] leading-relaxed text-(--fg-2)">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <span
              aria-hidden="true"
              data-inview="rule"
              style={ruleStyle(finalCta.next.length)}
              className="absolute inset-x-0 bottom-0 h-px bg-(--rule)"
            />
          </div>

          <AltContact className="mt-10 hidden lg:flex" />
        </div>

        {/* 4. Trust: plain text, not chips or seals. */}
        <ul
          role="list"
          className="col-span-full flex flex-wrap gap-x-6 gap-y-2 text-[0.8125rem] font-semibold leading-snug text-white lg:col-span-6 lg:col-start-7 lg:row-start-3 lg:mt-10"
        >
          {hero.trust.map((t) => (
            <li key={t.label} className="inline-flex min-h-6 items-center gap-2">
              <Icon name={t.icon as IconName} className="size-4 shrink-0 text-cyan" />
              {t.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * "Prefer to talk first?" + the phone (white, underlined; the .btn-text underline draws on hover and
 * focus). Static: always visible and focusable. `className` sets display (flex / hidden) and spacing.
 */
function AltContact({ className }: { className: string }) {
  return (
    <div className={`flex-wrap items-center gap-x-5 gap-y-1 ${className}`}>
      <p className="text-white">{finalCta.altContact}</p>
      <a href={cta.expert.href} className={btnClass("text", "lg", "tabular text-white")}>
        <Icon name="phone" className="btn-icon size-[1.1em] shrink-0 text-cyan" strokeWidth={1.8} />
        <span className="sr-only">{cta.expert.label}: </span>
        <BtnInner>{cta.expert.value}</BtnInner>
      </a>
    </div>
  );
}
