import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import Magnet from "@/components/fx/Magnet";
import Reveal from "@/components/fx/Reveal";
import Button from "@/components/ui/Button";
import HomeLink from "@/components/ui/HomeLink";
import Icon from "@/components/ui/Icon";
import Reassurance from "@/components/ui/Reassurance";
import { cta, demoBand, finalCta, legalPages, legalUi, site, type LegalSlug } from "@/lib/content";
import { OG_IMAGE } from "@/lib/seo";
import { Markdown, outline, parseMarkdown, plainText, type MdBlock, type OutlineItem } from "@/lib/markdown";

/** Shared metadata for the legal routes (same shape as /demo and /get-in-touch). */
export function legalMetadata(slug: LegalSlug): Metadata {
  const { title, description } = legalPages[slug];
  const url = `/${slug}`;
  const ogTitle = `${title} | ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // openGraph/twitter replace the layout's objects (shallow merge), so repeat the shared fields,
    // including the image: a route-level openGraph drops the file-based opengraph-image.
    openGraph: { type: "website", locale: "en_US", siteName: site.name, url, title: ogTitle, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", site: "@io_digital", title: ogTitle, description, images: [OG_IMAGE] },
  };
}

const normalize = (md: string) => plainText(md).toLowerCase();

/**
 * Scroll cue for the Markdown tables (lib/markdown renders each in a focusable, horizontally
 * scrolling role=region). Pure CSS "scroll shadows": a faint sky glow sits at each edge of the
 * visible area (attachment scroll) and an opaque cover in the region's own colour sits at each end
 * of the content (attachment local). While more columns hide to the right (360px: the Annex 2
 * "Location of data processing" column) the glow shows; at the end the cover hides it, and a table
 * that fits shows nothing. --table-cover is night + 2% white, the colour of the former
 * bg-white/[0.02], so nothing else changes. No JS, no layout shift; browsers without
 * `background-attachment: local` simply show no cue.
 */
const TABLE_SCROLL_CUE = [
  "[&_[role=region]]:[--table-cover:color-mix(in_srgb,var(--color-night)_98%,white)]",
  "[&_[role=region]]:[--table-cue:color-mix(in_srgb,var(--color-sky)_35%,transparent)]",
  // One literal per class (Tailwind scans the source text, so a class must not be split up).
  "[&_[role=region]]:[background:linear-gradient(to_right,var(--table-cover)_50%,transparent)_left_center/2.5rem_100%_no-repeat_local,linear-gradient(to_left,var(--table-cover)_50%,transparent)_right_center/2.5rem_100%_no-repeat_local,radial-gradient(farthest-side_at_0_50%,var(--table-cue),transparent)_left_center/1.25rem_100%_no-repeat_scroll,radial-gradient(farthest-side_at_100%_50%,var(--table-cue),transparent)_right_center/1.25rem_100%_no-repeat_scroll,var(--table-cover)]",
].join(" ");

/**
 * Drop the document's own title when it repeats the page title (the page owns the h1).
 * A different top-level title (e.g. "Terms of Use" on /terms-conditions) becomes the subtitle,
 * so the verbatim text stays complete without a second h1.
 */
function splitTitle(blocks: MdBlock[], title: string): { body: MdBlock[]; subtitle?: string } {
  const index = blocks.findIndex((b) => b.type === "heading");
  const first = blocks[index];
  if (!first || first.type !== "heading") return { body: blocks };
  if (normalize(first.text) === normalize(title)) return { body: blocks.filter((_, i) => i !== index) };
  if (index === 0 && first.level === 1) return { body: blocks.slice(1), subtitle: plainText(first.text) };
  return { body: blocks };
}

/**
 * A legal page: verbatim Markdown from content/legal/<slug>.md, read at build time (SSG).
 *
 * Layout (mobile first): back link, eyebrow + h1, a collapsible "On this page" (native
 * <details>), then the text. From lg the contents become a sticky side column next to a
 * 48rem reading column. Below the text: links to the other legal documents and a demo CTA.
 *
 * Motion is deliberately quiet: the h1 uses the CSS `hero-line` rise, the eyebrow and subtitle
 * `hero-fade` (no JS, visible before hydration). The long text itself never animates. The
 * related links and the CTA use Reveal (batched fade-up, once) and the CTA button Magnet
 * (fine pointers only). Reduced motion: all static via globals.css and the components'
 * matchMedia branches.
 */
export default async function LegalPage({ slug }: { slug: LegalSlug }) {
  const page = legalPages[slug];
  const source = await readFile(path.join(process.cwd(), "content/legal", `${slug}.md`), "utf8");
  const { body, subtitle } = splitTitle(parseMarkdown(source), page.title);
  const toc = outline(body).filter((h) => h.level === 2);
  const hasToc = toc.length > 2;
  const others = (Object.keys(legalPages) as LegalSlug[]).filter((s) => s !== slug);

  return (
    // overflow-x-clip (not hidden): clips the glows at 360px without breaking position: sticky.
    <div className="relative isolate overflow-x-clip">
      <Backdrop />

      <div className="container-x pb-20 pt-28 sm:pb-28 lg:pt-36">
        <header id="legal-top" className="max-w-4xl">
          <HomeLink
            href="/"
            className="group -ml-1 inline-flex min-h-11 items-center gap-2.5 rounded-full px-1 text-[0.9375rem] font-bold text-sand/75 transition-colors hover:text-white"
          >
            <Icon
              name="arrow"
              strokeWidth={2}
              className="size-4 rotate-180 text-sky transition-transform duration-300 group-hover:-translate-x-1"
            />
            {legalUi.back}
          </HomeLink>

          <p className="eyebrow hero-fade mt-10 flex w-fit sm:mt-14">{legalUi.eyebrow}</p>
          <hgroup>
            {/* w-fit: the white→blush gradient spans the text, not the full column. */}
            <h1 id="legal-title" className="text-h2 text-gradient hero-line mt-5 w-fit max-w-full text-balance">
              {page.title}
            </h1>
            {subtitle ? <p className="text-lead hero-fade mt-4 text-sand/75">{subtitle}</p> : null}
          </hgroup>
        </header>

        <div aria-hidden="true" className="hairline mt-12 sm:mt-16" />

        <div
          className={`mt-10 grid gap-10 sm:mt-14 ${hasToc ? "lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-24" : ""}`}
        >
          {hasToc ? (
            <div className="min-w-0">
              <Contents items={toc} />
            </div>
          ) : null}

          <article aria-labelledby="legal-title" className={`min-w-0 ${TABLE_SCROLL_CUE}`}>
            <Markdown blocks={body} />
            <p className="mt-14 border-t border-sand/10 pt-8">
              <a href="#legal-top" className="link-arrow min-h-11 text-[0.9375rem]">
                {legalUi.backToTop}
                <Icon name="arrow-down" strokeWidth={2} className="size-4 rotate-180" />
              </a>
            </p>
          </article>
        </div>

        <MoreLegal slugs={others} />
        <DemoStrip />
      </div>
    </div>
  );
}

/** Table of contents: a native <details> on phones/tablets, a sticky side column from lg. */
function Contents({ items }: { items: OutlineItem[] }) {
  return (
    <>
      <details className="card-night group lg:hidden">
        <summary className="flex min-h-14 cursor-pointer items-center gap-3 rounded-[var(--radius-card)] px-5 font-bold text-white">
          <span>{legalUi.toc}</span>
          <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-xs font-bold tabular-nums text-sand/70">
            {items.length}
          </span>
          <Icon name="plus" className="ml-auto size-5 text-sky transition-transform duration-300 group-open:rotate-45" />
        </summary>
        <nav aria-label={legalUi.toc} className="border-t border-sand/10 px-2 pb-3 pt-2">
          <ol>
            {items.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  className="flex min-h-11 items-center rounded-xl px-3 py-2 leading-snug text-sand/75 transition-colors hover:bg-white/[0.04] hover:text-white"
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>

      {/* data-lenis-prevent: a long list scrolls natively inside its own column. */}
      <nav
        aria-label={legalUi.toc}
        data-lenis-prevent
        className="sticky top-28 hidden max-h-[calc(100svh-9rem)] overflow-y-auto pb-4 pr-2 lg:block"
      >
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-sand/60">{legalUi.toc}</p>
        <ol className="mt-5 border-l border-sand/10 text-[0.9375rem] leading-snug">
          {items.map((h) => (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sand/65 transition-colors hover:border-sky hover:text-white"
              >
                {h.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/** Cross-links to the other legal documents (titles and descriptions from lib/content). */
function MoreLegal({ slugs }: { slugs: LegalSlug[] }) {
  return (
    <Reveal as="nav" aria-labelledby="legal-more-title" className="mt-24 sm:mt-32" y={20}>
      <h2 id="legal-more-title" className="text-xs font-bold uppercase tracking-[0.16em] text-sand/65">
        {legalUi.more}
      </h2>
      <ul className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-3 md:gap-5">
        {slugs.map((s) => (
          <li key={s} data-reveal-item className="h-full">
            <Link
              href={`/${s}`}
              className="card group flex h-full items-start gap-4 p-5 transition-transform duration-300 hover:-translate-y-1 sm:p-6"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-lg leading-snug text-white">{legalPages[s].title}</span>
                <span className="mt-2 block text-[0.9375rem] leading-relaxed text-sand/70">
                  {legalPages[s].description}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-full border border-sand/15 text-sky transition-colors duration-300 group-hover:border-sky/60 group-hover:bg-sky/10"
              >
                <Icon name="arrow" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

/** Closing demo CTA (copy from the homepage demo band). */
function DemoStrip() {
  return (
    <Reveal className="mt-16 sm:mt-20" y={24}>
      <section aria-labelledby="legal-cta-title" className="card-cobalt relative overflow-hidden px-6 py-10 sm:px-12 sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-grid absolute inset-0 opacity-40" />
          <div className="glow-cobalt absolute -right-48 -top-56 h-[30rem] w-[44rem] opacity-90" />
          <div className="glow-cyan absolute -bottom-40 -left-32 size-[24rem] opacity-40" />
          <span className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky/70 to-transparent" />
        </div>
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <p className="eyebrow">{finalCta.eyebrow}</p>
            <h2 id="legal-cta-title" className="text-h3 text-gradient mt-4 w-fit max-w-full text-balance">
              {demoBand.title}
            </h2>
            <p className="mt-3 text-sand/80">
              <Reassurance text={demoBand.reassurance} />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Magnet>
              <Button href={demoBand.cta.href}>{demoBand.cta.label}</Button>
            </Magnet>
            <Button href={cta.contact.href} variant="ghost">
              {cta.contact.label}
            </Button>
          </div>
        </div>
      </section>
    </Reveal>
  );
}

/** Calm, static backdrop: faint grid and a cobalt glow behind the title (radial gradients, no blur). */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] overflow-hidden">
      <div className="bg-grid absolute inset-0 opacity-50" />
      <div className="glow-cobalt absolute -top-80 left-1/2 h-[40rem] w-[56rem] -translate-x-1/2 opacity-60 lg:left-[28%]" />
      <div className="glow-cyan absolute -right-40 top-24 size-[26rem] opacity-30" />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-night" />
    </div>
  );
}
