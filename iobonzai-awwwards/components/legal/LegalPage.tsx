import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Script from "next/script";
import { BtnInner, btnClass } from "@/components/ui/Button";
import DemoCtaLink from "@/components/ui/DemoCtaLink";
import HomeLink, { PageLink } from "@/components/ui/HomeLink";
import Icon from "@/components/ui/Icon";
import { RegistrationMark } from "@/components/ui/Marks";
import Reassurance from "@/components/ui/Reassurance";
import { cta, demoBand, legalPages, legalUi, site, type LegalSlug } from "@/lib/content";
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
 * The active ToC item (SPEC §5: one IntersectionObserver, no React state, no scroll listener).
 * Plain DOM code run by next/script after load (lazyOnload, on every mount of a legal page, also
 * after a client-side navigation), because this server component cannot hold a client leaf.
 * The observer's root is the top 35 % of the viewport: whenever a heading crosses that line, the
 * last heading above it is the current section, and every ToC link to it gets
 * aria-current="location" (cobalt + indicator bar, app/styles/s-pages.css). It disconnects itself
 * when its page has gone (and a newer legal page replaces it). No-op without IntersectionObserver.
 */
const TOC_SPY = `(function(){
var nav=document.querySelector("[data-legal-toc]");
if(!nav||!("IntersectionObserver" in window))return;
if(window.__ioLegalToc)window.__ioLegalToc.disconnect();
var links=[].slice.call(document.querySelectorAll("[data-toc-link]")),heads=[],seen={},current;
links.forEach(function(a){var id=a.getAttribute("href").slice(1),h=document.getElementById(id);if(h&&!seen[id]){seen[id]=1;heads.push(h)}});
if(!heads.length)return;
var io=new IntersectionObserver(function(){
if(!nav.isConnected){io.disconnect();return}
var line=innerHeight*.35,id="";
for(var i=0;i<heads.length;i++){if(heads[i].getBoundingClientRect().top>line)break;id=heads[i].id}
if(id===current)return;current=id;
links.forEach(function(a){if(a.getAttribute("href")==="#"+id)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")});
},{rootMargin:"0px 0px -65% 0px"});
heads.forEach(function(h){io.observe(h)});
window.__ioLegalToc=io;
})();`;

/** Rule draw-in stagger (--stagger-rule, 40 ms). */
const ruleStyle = (i: number) => ({ "--i": i, "--stagger": "var(--stagger-rule)" }) as CSSProperties;

/**
 * A legal page (SPEC §5): verbatim Markdown from content/legal/<slug>.md, read at build time (SSG).
 * Server component; no SplitText, no useScrollFx. The only script is the ToC spy above.
 *
 * - Paper. Header: back link, .label eyebrow, the H1 at --fs-legal 300 (static, no plates) and,
 *   where the document's own title differs, its title as subtitle. Grid rules behind the header only.
 * - ≥1024: a sticky "On this page" ToC in cols 1–3 (Manrope 0.9375rem; the active item in cobalt),
 *   the text in cols 5–11 at max 68ch, Manrope 1.0625rem/1.7; h2 600 1.5rem with a 1px rule above;
 *   tables with mono header cells, 1px rules and site 1's scroll cue (in their own scroll region at
 *   320). The look of lib/markdown's output (written for dark surfaces) is set in
 *   app/styles/s-pages.css under .legal-prose.
 * - <1024: the ToC is a native <details> above the text.
 * - Then "More legal documents" as a ruled index list and the legal CTA as a cobalt spot band
 *   (demoBand.title, reassurance, white pill "Book my demo", white text link "Get in touch").
 * - Motion: only the index list's rules draw in (data-inview="rule"). The text never animates.
 */
export default async function LegalPage({ slug }: { slug: LegalSlug }) {
  const page = legalPages[slug];
  const source = await readFile(path.join(process.cwd(), "content/legal", `${slug}.md`), "utf8");
  const { body, subtitle } = splitTitle(parseMarkdown(source), page.title);
  const toc = outline(body).filter((h) => h.level === 2);
  const hasToc = toc.length > 2;
  const others = (Object.keys(legalPages) as LegalSlug[]).filter((s) => s !== slug);

  return (
    <div data-surface="paper" className="relative isolate overflow-x-clip">
      <header
        id="legal-top"
        className="relative isolate pb-12 pt-[calc(var(--header-h)+20px)] lg:pb-16 lg:pt-[calc(var(--header-h)+40px)]"
      >
        <div aria-hidden="true" className="grid-rules -z-1" />
        <div className="page-grid">
          <div className="col-span-full lg:col-span-10">
            <HomeLink href="/" className={btnClass("text", "lg", "text-(--fg-2)")}>
              <Icon name="arrow" className="size-[1.1em] shrink-0 rotate-180 text-(--link)" strokeWidth={1.8} />
              <BtnInner>{legalUi.back}</BtnInner>
            </HomeLink>

            <p className="label mt-10 flex items-center gap-2 sm:mt-14">
              <RegistrationMark className="size-3" />
              {legalUi.eyebrow}
            </p>
            <hgroup>
              <h1 id="legal-title" className="fs-legal mt-4 text-balance lg:mt-6">
                {page.title}
              </h1>
              {subtitle ? <p className="fs-lead mt-4 text-(--fg-2) lg:mt-6">{subtitle}</p> : null}
            </hgroup>
          </div>
        </div>
      </header>

      <div className="page-grid">
        <div aria-hidden="true" className="col-span-full h-px bg-(--rule)" />

        {hasToc ? (
          <div className="col-span-full lg:col-span-3 lg:mt-14">
            <Contents items={toc} />
          </div>
        ) : null}

        <article aria-labelledby="legal-title" className="col-span-full mt-10 min-w-0 lg:col-span-7 lg:col-start-5 lg:mt-14">
          <Markdown blocks={body} className="legal-prose" />
          <p className="mt-14 max-w-[68ch] border-t border-(--rule) pt-6">
            <a href="#legal-top" className={btnClass("text", "lg")}>
              <BtnInner>{legalUi.backToTop}</BtnInner>
              <Icon name="arrow-down" className="size-[1.1em] shrink-0 rotate-180 text-(--link)" strokeWidth={1.8} />
            </a>
          </p>
        </article>
      </div>

      <MoreLegal slugs={others} />
      <LegalCta />

      {hasToc ? <Script strategy="lazyOnload" dangerouslySetInnerHTML={{ __html: TOC_SPY }} /> : null}
    </div>
  );
}

/** Table of contents: a native <details> below 1024, a sticky side column from 1024. */
function Contents({ items }: { items: OutlineItem[] }) {
  return (
    <>
      {/* Right under the full-width rule, which is its top edge. */}
      <details className="group border-b border-(--rule) lg:hidden">
        <summary className="flex min-h-14 cursor-pointer items-center gap-3">
          <span className="label text-(--fg)">{legalUi.toc}</span>
          <span className="fig">{String(items.length).padStart(2, "0")}</span>
          <Icon
            name="chevron"
            className="ml-auto size-5 text-(--link) transition-transform duration-300 ease-out-expo group-open:rotate-180"
          />
        </summary>
        <nav aria-label={legalUi.toc} className="pb-4">
          <ol role="list" className="border-l border-(--rule)">
            {items.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  data-toc-link
                  className="legal-toc-link flex min-h-11 items-center py-2 pl-4 text-[0.9375rem] leading-snug text-(--fg-2) hover:text-(--fg)"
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
        data-legal-toc
        data-lenis-prevent
        className="sticky top-[calc(var(--header-h)+32px)] hidden max-h-[calc(100svh-var(--header-h)-64px)] overflow-y-auto overscroll-contain pb-4 pr-2 lg:block"
      >
        <p className="label">{legalUi.toc}</p>
        <ol role="list" className="mt-5 border-l border-(--rule)">
          {items.map((h) => (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                data-toc-link
                className="legal-toc-link block py-1.5 pl-4 text-[0.9375rem] leading-snug text-(--fg-2) hover:text-(--fg)"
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

/** Cross-links to the other legal documents as a ruled index (titles and descriptions from lib/content). */
function MoreLegal({ slugs }: { slugs: LegalSlug[] }) {
  return (
    <nav aria-labelledby="legal-more-title" className="page-grid mt-(--space-block)">
      <h2 id="legal-more-title" className="label col-span-full lg:col-span-3 lg:pt-7">
        {legalUi.more}
      </h2>
      <ul role="list" className="col-span-full mt-5 lg:col-span-7 lg:col-start-5 lg:mt-0">
        {slugs.map((s, i) => (
          <li key={s} className="relative">
            <span
              aria-hidden="true"
              data-inview="rule"
              style={ruleStyle(i)}
              className="absolute inset-x-0 top-0 h-px bg-(--rule)"
            />
            {i === slugs.length - 1 ? (
              <span
                aria-hidden="true"
                data-inview="rule"
                style={ruleStyle(i + 1)}
                className="absolute inset-x-0 bottom-0 h-px bg-(--rule)"
              />
            ) : null}
            <PageLink
              href={`/${s}`}
              className="group grid grid-cols-[2rem_minmax(0,1fr)_auto] items-baseline gap-x-3 py-6 sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-x-4"
            >
              <span aria-hidden="true" className="fig">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="block text-[1.375rem] font-light leading-tight tracking-[-0.015em] text-balance group-hover:text-(--link) sm:text-[1.625rem]">
                  {legalPages[s].title}
                </span>
                <span className="mt-2 block max-w-[52ch] text-[0.9375rem] leading-relaxed text-(--fg-2)">
                  {legalPages[s].description}
                </span>
              </span>
              <Icon
                name="arrow"
                className="size-5 shrink-0 self-center text-(--link) transition-transform duration-300 ease-out-expo group-hover:translate-x-1 group-focus-visible:translate-x-1"
              />
            </PageLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Closing demo CTA: a cobalt spot band (copy from the homepage demo band). */
function LegalCta() {
  return (
    <section data-surface="spot" aria-labelledby="legal-cta-title" className="mt-(--space-block) py-(--space-block)">
      <div className="page-grid gap-y-10 lg:items-end">
        <h2 id="legal-cta-title" className="fs-h2 col-span-full text-white lg:col-span-7">
          {demoBand.title}
        </h2>
        <div className="col-span-full lg:col-span-4 lg:col-start-9">
          <Reassurance text={demoBand.reassurance} className="text-white" iconClassName="text-cyan" />
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
            <DemoCtaLink href={demoBand.cta.href} className={btnClass("primary")}>
              <BtnInner icon="arrow">{demoBand.cta.label}</BtnInner>
            </DemoCtaLink>
            <PageLink href={cta.contact.href} className={btnClass("text", "lg", "text-white")}>
              <BtnInner>{cta.contact.label}</BtnInner>
            </PageLink>
          </div>
        </div>
      </div>
    </section>
  );
}
