import type { CSSProperties } from "react";
import ChapterOpener from "@/components/ui/ChapterOpener";
import Figure from "@/components/ui/Figure";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import ProductTabs from "@/components/fx/ProductTabs";
import { platform } from "@/lib/content";

type Product = (typeof platform.products)[number];

/** Intrinsic sizes of public/img/visuals/usp-{visual}-visual.svg (apps is 1px wider). */
const VISUAL_W: Record<string, number> = { chat: 383, apps: 384, connect: 383 };

/** Figure / tab index: "2.1", "2.2", "2.3" (presentational, aria-hidden). */
const indexOf = (i: number) => `2.${i + 1}`;

/** Stagger slot of a [data-tab-item] (s-platform-how.css: delay = --tab-i × 60 ms). */
const slot = (n: number) => ({ "--tab-i": n }) as CSSProperties;

/**
 * 02 Platform (SPEC §4.4), plate surface. Server component; only the tab mechanics
 * (ProductTabs) run on the client, and the panels below are passed in as server-rendered nodes.
 *
 * - ChapterOpener 02: light gradient, numeral, split layout; lead in steel (cols 4–8).
 * - ProductTabs: horizontal tablist at every width (three 4-column index tabs ≥1024, 48 px
 *   segments below), CSS indicator, panels parked with `hidden`.
 * - Panel: cols 1–5 tagline (Manrope 600 cyan; it wraps, so not mono), outcome (h3, Manrope 300),
 *   body (steel), ruled bullets, the per-product outline CTA (keeps its ?interest= href);
 *   cols 6–12 Figure on ink-2 with the usp visual and FIG. 2.n. Stacks below 1024.
 * - Six [data-tab-item] per panel rise on a switch; the `.tab-sweep` bar crosses the figure
 *   (transform only). Both CSS, s-platform-how.css.
 */
export default function Platform() {
  return (
    <section
      id="platform"
      data-surface="plate"
      data-chapter="02"
      aria-labelledby="platform-title"
      className="section-pad relative"
    >
      <ChapterOpener
        n="02"
        label={platform.eyebrow}
        titleId="platform-title"
        title={platform.title}
        gradient="light"
        numeral
        layout="split"
      >
        <p className="fs-lead text-(--fg-2)">{platform.lead}</p>
      </ChapterOpener>

      <div className="page-grid mt-(--space-block)">
        <ProductTabs
          className="col-span-full"
          idPrefix="platform"
          labelledBy="platform-title"
          tabs={platform.products.map((p, i) => ({
            id: p.id,
            index: indexOf(i),
            name: p.name,
            nameStrong: p.nameStrong,
          }))}
          panels={platform.products.map((p, i) => (
            <ProductPanel key={p.id} product={p} n={indexOf(i)} />
          ))}
        />
      </div>
    </section>
  );
}

function ProductPanel({ product: p, n }: { product: Product; n: string }) {
  return (
    <div className="grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-x-(--gutter)">
      <div className="col-span-full lg:col-span-5 lg:pr-6">
        <p data-tab-item style={slot(0)} className="text-[0.9375rem] font-semibold leading-snug text-cyan">
          {p.tagline}
        </p>
        <h3
          data-tab-item
          style={slot(1)}
          className="mt-4 text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] font-light leading-[1.15] tracking-[-0.02em] text-sand"
        >
          {p.outcome}
        </h3>
        <p data-tab-item style={slot(2)} className="fs-body mt-6 text-steel">
          {p.body}
        </p>
        <ul data-tab-item style={slot(3)} role="list" className="mt-8 border-t border-(--rule)">
          {p.bullets.map((b) => (
            <li
              key={b}
              className="flex items-start gap-3 border-b border-(--rule) py-3.5 text-[0.9375rem] font-semibold leading-snug text-sand"
            >
              <Icon name="check" className="mt-px size-5 shrink-0 text-sky" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <div data-tab-item style={slot(4)} className="mt-10">
          <Button href={p.cta.href} variant="outline" size="md" arrow transitionTypes={["nav-forward"]}>
            {p.cta.label}
          </Button>
        </div>
      </div>

      <div data-tab-item style={slot(5)} className="col-span-full mt-14 lg:col-span-7 lg:col-start-6 lg:mt-0">
        {/*
          The visual is abstract (the panel text carries the meaning): decorative figure, empty alt.
          The usp visuals are drawn to bleed off their right (and apps' bottom) edge, so the plate
          pads only the top and left and the image runs flush into the crop.
        */}
        <Figure
          n={n}
          tone="ink-2"
          decorative
          plateClassName="overflow-clip pl-6 pt-6 sm:pl-10 sm:pt-10 lg:pl-12 lg:pt-12"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG, no optimisation needed */}
          <img
            src={`/img/visuals/usp-${p.visual}-visual.svg`}
            alt=""
            width={VISUAL_W[p.visual] ?? 383}
            height={204}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
          <span aria-hidden="true" className="tab-sweep" />
        </Figure>
      </div>
    </div>
  );
}
