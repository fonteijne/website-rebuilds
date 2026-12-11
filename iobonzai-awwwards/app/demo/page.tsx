import type { Metadata } from "next";
import type { CSSProperties } from "react";
import DemoForm from "@/components/demo/DemoForm";
import PageTransition from "@/components/layout/PageTransition";
import { BtnInner, btnClass } from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import MaskLogo from "@/components/ui/MaskLogo";
import { CropMarks, RegistrationMark } from "@/components/ui/Marks";
import Reassurance from "@/components/ui/Reassurance";
import RegisteredTitle from "@/components/ui/RegisteredTitle";
import { clients, cta, demoForm, demoPage, finalCta, hero, site } from "@/lib/content";
import { OG_IMAGE } from "@/lib/seo";

const ogTitle = `${demoPage.metaTitle} | ${site.name}`;

export const metadata: Metadata = {
  title: demoPage.metaTitle,
  description: demoPage.metaDescription,
  alternates: { canonical: "/demo" },
  // openGraph/twitter replace the layout's objects (shallow merge), so repeat the shared fields,
  // including the image: overriding them drops the inherited file-based opengraph-image.
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    url: "/demo",
    title: ogTitle,
    description: demoPage.metaDescription,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    site: "@io_digital",
    title: ogTitle,
    description: demoPage.metaDescription,
    images: [OG_IMAGE],
  },
};

/**
 * The shared View Transition name of the CTA → form-card morph (SPEC §3.8). Same string as
 * DemoCtaLink's MORPH_NAME; written out here because a constant imported from a "use client" module
 * into a server component is a client reference, not the string.
 */
const CARD_STYLE: CSSProperties = { viewTransitionName: "demo-card" };

/**
 * Distance from the grid's content edge to the viewport edge (the page-grid is centred at
 * 1600 px + margins). The spot panel bleeds this far to the right at ≥1024 px; a scrollbar's few
 * pixels of overshoot are clipped by the page's overflow-x: clip.
 */
const PANEL_STYLE = {
  "--bleed": "calc(var(--margin) + max(0px, (100vw - 1600px - 2 * var(--margin)) / 2))",
} as CSSProperties;

/** Optical logo sizing (site 1): equal visual area, so square marks don't look tiny next to wide wordmarks. */
const logoHeight = (w: number, h: number) => Math.min(44, Math.round(Math.sqrt(2640 / (w / h))));

/** Only the brands the live /demo names under proofTitle, in that order. */
const proofLogos = demoPage.proofLogos.flatMap((name) => clients.logos.filter((logo) => logo.name === name));

/** Rule draw-in stagger (--stagger-rule, 40 ms). */
const ruleStyle = (i: number) => ({ "--i": i, "--stagger": "var(--stagger-rule)" }) as CSSProperties;

/**
 * /demo (SPEC §5): paper with a cobalt spot panel. Server component; the only client leaf is the
 * form (DemoCtaLink and the masthead live in the layout).
 *
 * - Row 1: eyebrow (.label) and the H1, a RegisteredTitle at --fs-page in intro mode with `replay`
 *   (the cobalt/sky plates register on every load, CSS only). The ink is painted at full opacity at
 *   first paint: it is the LCP element.
 * - ≥1024: cols 1–5 hold the lead, "What can you expect?" (ruled list, cobalt checks), the proof
 *   logos and the trust row; from col 7 to the viewport edge a cobalt spot panel holds the paper form
 *   card #demo-card (static view-transition-name "demo-card": the CTA morph lands on it) and the
 *   phone line. The card is sticky only when the viewport is tall enough to show all of it
 *   (MQ.tallCard: ≥1024 wide and ≥66rem tall), so sticky never hides the submit button.
 * - Phones (DOM order = visual order = focus order): eyebrow, H1, lead, reassurance, the card on a
 *   full-bleed cobalt band, phone line, expect list, logos, trust.
 * - Motion: only the H1 plates, the rules of the expect list (data-inview="rule") and the morph.
 *   The form never animates, also not before hydration. Reduced motion: all static.
 * - The masthead "Book my demo" on /demo scrolls to #demo-card and focuses #demo-form-title
 *   (DemoCtaLink); html scroll-padding-top keeps the card below the fixed masthead. ?interest=geo
 *   (or a comma list) preselects pills (DemoForm).
 */
export default function DemoPage() {
  return (
    <PageTransition>
      <div
        data-surface="paper"
        className="relative isolate overflow-x-clip pb-(--space-block) pt-[calc(var(--header-h)+20px)] lg:pt-[calc(var(--header-h)+40px)]"
      >
        {/* The visible grid: static 1px column rules behind the page (the panel and card cover them). */}
        <div aria-hidden="true" className="grid-rules -z-1" />

        <div className="page-grid lg:grid-rows-[auto_auto_auto_1fr]">
          {/* 1. Eyebrow + H1 */}
          <p className="label col-span-full flex items-center gap-2">
            <RegistrationMark className="size-3" />
            {hero.eyebrow}
          </p>
          <RegisteredTitle
            as="h1"
            id="demo-title"
            mode="intro"
            replay
            lines={[demoPage.title]}
            className="fs-page col-span-full mt-4 text-balance lg:col-span-10 lg:mt-6"
          />

          {/* 2. Lead (+ the reassurance on phones and tablets; ≥1024 the expect list says it).
              Below 640 px the lead is 1rem/1.45 instead of 1.0625rem/1.5: at 320–414 px its text area
              was within ±6 % of the H1's, and the H1 must stay the LCP element (measured after the change:
              the H1 is larger by 3 % at 375 px and by 11–38 % at the other phone widths). */}
          <div className="col-span-full mt-6 md:col-span-6 lg:col-span-5 lg:row-start-3 lg:mt-14">
            <p className="fs-lead text-(--fg-2) max-sm:text-base max-sm:leading-[1.45]">{demoPage.lead}</p>
            <Reassurance className="mt-5 lg:hidden" />
          </div>

          {/* 3. The spot panel: full-bleed band below 1024, col 7 → viewport edge above. */}
          <div
            data-surface="spot"
            style={PANEL_STYLE}
            className="relative col-span-full -mx-(--margin) mt-10 px-(--margin) py-12 sm:py-16 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-3 lg:mx-0 lg:mt-14 lg:mr-[calc(-1*var(--bleed))] lg:py-10 lg:pl-10 lg:pr-(--bleed) xl:p-12 xl:pr-(--bleed)"
          >
            <div className="mx-auto max-w-[40rem] lg:max-w-none lg:[@media(min-height:66rem)]:sticky lg:[@media(min-height:66rem)]:top-[calc(var(--header-h)+40px)]">
              {/* CropMarks sit outside the paper card, so they take the spot colours. */}
              <div className="relative">
                <CropMarks className="text-white/60 max-sm:hidden" />
                <div id="demo-card" data-surface="paper" style={CARD_STYLE} className="p-5 sm:p-10">
                  {/* Focus target of the /demo CTAs (tabIndex -1: not in the tab order, no ring). */}
                  <h2
                    id="demo-form-title"
                    tabIndex={-1}
                    className="text-[2rem] font-light leading-[1.05] tracking-[-0.03em] text-balance focus:outline-none sm:text-[2.25rem]"
                  >
                    {demoForm.title}
                  </h2>
                  <p className="mt-3 text-(--fg-2)">{demoForm.subtitle}</p>
                  <div className="mt-8">
                    <DemoForm id="demo-form" headingId="demo-form-title" />
                  </div>
                </div>
              </div>

              <PhoneLine className="mt-6 sm:mt-8" />
            </div>
          </div>

          {/* 4. What to expect, proof, trust */}
          <div className="col-span-full mt-14 min-w-0 md:col-span-6 lg:col-span-5 lg:row-start-4 lg:mt-16 lg:self-start">
            <section aria-labelledby="demo-expect-title">
              <h2 id="demo-expect-title" className="fs-h3">
                {demoPage.expectTitle}
              </h2>
              <ul role="list" className="mt-6">
                {finalCta.expect.map((item, i) => (
                  <li key={item} className="relative flex items-start gap-3 py-4">
                    <span
                      aria-hidden="true"
                      data-inview="rule"
                      style={ruleStyle(i)}
                      className="absolute inset-x-0 top-0 h-px bg-(--rule)"
                    />
                    {i === finalCta.expect.length - 1 ? (
                      <span
                        aria-hidden="true"
                        data-inview="rule"
                        style={ruleStyle(i + 1)}
                        className="absolute inset-x-0 bottom-0 h-px bg-(--rule)"
                      />
                    ) : null}
                    <Icon name="check" className="mt-0.5 size-5 shrink-0 text-(--link)" />
                    <span className="text-[1.0625rem] leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="demo-proof-title" className="mt-14">
              <h2 id="demo-proof-title" className="label">
                {demoPage.proofTitle}
              </h2>
              <ul role="list" className="mt-5 grid grid-cols-3 border-y border-(--rule)">
                {proofLogos.map((logo) => (
                  <li
                    key={logo.name}
                    className="grid h-20 min-w-0 place-items-center border-(--rule) px-2 not-first:border-l sm:h-24 sm:px-4"
                  >
                    <MaskLogo
                      name={logo.name}
                      file={logo.file}
                      w={logo.w}
                      h={logo.h}
                      scale={logo.scale}
                      height={`${Math.round(logoHeight(logo.w, logo.h) * 0.85)}px`}
                      className="text-(--fg)"
                    />
                  </li>
                ))}
              </ul>
            </section>

            {/* Trust: plain text with cobalt icons (as in the cover), not chips or seals. */}
            <ul role="list" className="mt-10 grid grid-cols-2 gap-x-4">
              {hero.trust.map((t) => (
                <li
                  key={t.label}
                  className="relative flex min-h-10 items-center gap-2 py-2 pr-1 text-[0.8125rem] font-semibold leading-tight"
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-(--rule)" />
                  <Icon name={t.icon as IconName} className="size-4 shrink-0 text-(--link)" />
                  {t.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

/** "Prefer to talk first?" + the phone, white on cobalt (the .btn-text underline draws on hover/focus). */
function PhoneLine({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-5 gap-y-1 ${className}`}>
      <p className="text-(--fg-2)">{finalCta.altContact}</p>
      <a href={cta.expert.href} className={btnClass("text", "lg", "tabular text-white")}>
        <Icon name="phone" className="btn-icon size-[1.1em] shrink-0 text-cyan" strokeWidth={1.8} />
        <span className="sr-only">{cta.expert.label}: </span>
        <BtnInner>{cta.expert.value}</BtnInner>
      </a>
    </div>
  );
}
