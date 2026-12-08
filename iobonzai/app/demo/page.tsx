import type { Metadata } from "next";
import type { CSSProperties } from "react";
import DemoForm from "@/components/demo/DemoForm";
import Reveal from "@/components/fx/Reveal";
import Icon, { type IconName } from "@/components/ui/Icon";
import { clients, cta, demoForm, demoPage, finalCta, hero, site } from "@/lib/content";
import { OG_IMAGE } from "@/lib/seo";

const ogTitle = `${demoPage.metaTitle} | ${site.name}`;

/** Optical logo sizing: equal visual area, so square marks don't look tiny next to wide wordmarks. */
const logoHeight = (w: number, h: number) => Math.min(44, Math.round(Math.sqrt(2640 / (w / h))));

/** Only the brands the live /demo names under proofTitle, in that order. */
const proofLogos = demoPage.proofLogos.flatMap((name) => clients.logos.filter((logo) => logo.name === name));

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
 * /demo: a focused conversion page (server component; only the form is client-side).
 *
 * Mobile order: intro → form → what to expect → proof logos → trust chips.
 * Desktop (lg): intro + expect + proof on the left, the form card on the right. The card is
 * sticky only when the viewport is tall enough to show all of it (otherwise sticky would hide
 * the submit button while stuck).
 *
 * Motion: the H1 and the form are static (visible before hydration, LCP-safe). The expect list
 * uses the CSS `hero-fade` (no JS dependency); proof logos and trust chips use Reveal (below the
 * fold). Reduced motion: everything static via globals.css / Reveal's matchMedia branch.
 */
export default function DemoPage() {
  return (
    // overflow-x-clip (not hidden): clips the card halo at 360px without breaking position: sticky.
    <div className="relative isolate overflow-x-clip">
      <Backdrop />

      <div className="container-x pb-20 pt-28 sm:pb-28 lg:pt-36">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,35rem)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-14 xl:gap-x-24">
          {/* 1. Intro */}
          <header className="max-w-2xl lg:col-start-1 lg:row-start-1">
            {/* Wraps at 320px: balanced lines with leading, so they don't touch (.eyebrow is line-height 1). */}
            <p className="eyebrow text-balance leading-snug">{hero.eyebrow}</p>
            <h1 id="demo-title" className="text-h2 text-gradient mt-5 text-balance">
              {demoPage.title}
            </h1>
            <p className="text-lead mt-6 text-pretty text-sand/80">{demoPage.lead}</p>
            {/* Mobile: reassurance before the form (desktop shows the full list next to it). */}
            <p className="mt-6 flex items-start gap-2.5 text-[0.9375rem] leading-snug text-sand/75 lg:hidden">
              <Icon name="check" className="mt-px size-5 shrink-0 text-sky" />
              <span>{cta.reassurance}</span>
            </p>
          </header>

          {/* 2. Form */}
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="lg:top-28 lg:[@media(min-height:66rem)]:sticky">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="glow-cobalt pointer-events-none absolute -inset-x-10 -top-20 bottom-1/3 -z-10 opacity-60 sm:-inset-x-20"
                />
                {/* #demo-card: in-page target of the header/footer demo CTAs on /demo (they focus the
                    heading, not an input, so no mobile keyboard pops up). html's scroll-padding-top
                    (globals.css, also read by Lenis) keeps it below the fixed header: no scroll-margin here. */}
                <div id="demo-card" className="card-night p-6 sm:p-8">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky/70 to-transparent"
                  />
                  {/* tabIndex -1: focus target only (not in the tab order); no ring on a heading. */}
                  <h2 id="demo-form-title" tabIndex={-1} className="text-h3 text-gradient text-balance focus:outline-none">
                    {demoForm.title}
                  </h2>
                  <p className="mt-2 text-sand/70">{demoForm.subtitle}</p>
                  <div className="mt-6 sm:mt-7">
                    <DemoForm id="demo-form" headingId="demo-form-title" />
                  </div>
                </div>
              </div>
              <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[0.9375rem] text-sand/70">
                <span>{finalCta.altContact}</span>
                <a
                  href={site.phoneHref}
                  className="inline-flex min-h-11 items-center gap-1.5 font-bold text-sand underline decoration-sky/40 underline-offset-4 transition-colors hover:text-sky hover:decoration-sky"
                >
                  <Icon name="phone" className="size-4 text-sky" />
                  <span className="whitespace-nowrap">{site.phone}</span>
                </a>
              </p>
            </div>
          </div>

          {/* 3. Expectations, proof, trust */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <section aria-labelledby="demo-expect-title" className="hero-fade max-w-xl">
              <h2 id="demo-expect-title" className="text-h3 text-gradient">
                {demoPage.expectTitle}
              </h2>
              <ul className="mt-6 border-t border-sand/10">
                {finalCta.expect.map((item) => (
                  <li key={item} className="flex items-start gap-3.5 border-b border-sand/10 py-3.5 sm:py-4">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sky/10 text-sky ring-1 ring-sky/30">
                      <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden="true">
                        <path d="m3.4 8.4 3 3 6.2-6.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="text-sand/85">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <Reveal as="section" aria-labelledby="demo-proof-title" className="mt-14 sm:mt-16" y={20}>
              <h2 id="demo-proof-title" className="text-xs font-bold uppercase tracking-[0.16em] text-sand/65">
                {demoPage.proofTitle}
              </h2>
              <ul className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                {proofLogos.map((logo) => {
                  // `scale` (content.ts) corrects marks with small type or internal padding, as on the home page.
                  const height = Math.round(logoHeight(logo.w, logo.h) * logo.scale);
                  const width = Math.round((height * logo.w) / logo.h);
                  return (
                    <li
                      key={logo.name}
                      data-reveal-item
                      className="grid h-18 place-items-center rounded-2xl border border-sand/10 bg-white/[0.025] px-3 sm:h-20 sm:px-5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- tiny SVG, no optimisation needed */}
                      <img
                        src={`/img/logos/${logo.file}`}
                        alt={logo.name}
                        width={width}
                        height={height}
                        loading="lazy"
                        decoding="async"
                        // Width drives the size (78% below sm); max-w-full + h-auto shrink it in a narrow
                        // cell (390px, or the lg column) without distortion or overflow.
                        style={{ "--logo-w": `${width}px` } as CSSProperties}
                        className="h-auto w-[calc(var(--logo-w)*0.78)] max-w-full opacity-80 sm:w-(--logo-w)"
                      />
                    </li>
                  );
                })}
              </ul>
            </Reveal>

            <Reveal className="mt-8" y={16}>
              <ul className="flex flex-wrap gap-2">
                {hero.trust.map((t) => (
                  <li key={t.label} data-reveal-item className="chip">
                    <Icon name={t.icon as IconName} className="size-4 text-sky" />
                    {t.label}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Calm, static backdrop: faint grid + cobalt glow behind the form (radial gradients, no blur). */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[64rem] overflow-hidden">
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div className="glow-cobalt absolute -top-72 left-1/2 h-[44rem] w-[60rem] -translate-x-1/2 opacity-70 lg:left-auto lg:right-[-16rem] lg:translate-x-0" />
      <div className="glow-cyan absolute -left-48 top-48 size-[30rem] opacity-50" />
      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-b from-transparent to-night" />
    </div>
  );
}
