import type { CSSProperties } from "react";
import { clients } from "@/lib/content";
import MaskLogo from "@/components/ui/MaskLogo";
import { brand } from "@/components/ui/BrandText";

/**
 * Optical size per logo in this strip, over clients.logos[].scale (lib/content.ts stays identical to
 * site 1). The compact marks with small type read as specks at 1.3–1.35 next to Essent and Miele
 * (BIV 38 px at 1440, its letters ≈ 7 px); site 1 shows them at 47–59 px. The cells are 96 px tall
 * and the logos scale down inside their cell (max-width 100 %, mask contain), so nothing shifts.
 */
const STRIP_SCALE: Record<string, number> = { "Port of Antwerp": 1.5, Sibelga: 1.5, BIV: 1.9 };

/**
 * Clients `#customers` (SPEC §4.2). Server component, 0 JS.
 *
 * - The H2 has the label look, but in Manrope 600 (not mono): it wraps to 2–3 lines at ≥1024,
 *   and mono text may only be used single-line (mono swap rule, §2.1).
 * - Below 1024: a 3×2 table of 96 px cells; at ≥1024 the title takes cols 1–3 and cols 4–12 hold
 *   one row of 6 cells with vertical rules. Logos are MaskLogo (light-only SVGs as masks) in night.
 * - Motion (InViewRoot, CSS only): the table rules draw in (data-inview rule / rule-y), then the
 *   logos rise through their masks (stagger 60 ms). Static under reduced motion. Not links, no
 *   hover, no marquee.
 */
export default function Clients() {
  const { logos } = clients;
  return (
    <section
      id="customers"
      data-surface="paper"
      aria-labelledby="customers-title"
      className="relative pb-(--space-block) pt-6 lg:pt-10"
    >
      <div className="page-grid gap-y-6 lg:items-center">
        <h2
          id="customers-title"
          className="col-span-full max-w-[34ch] text-[0.875rem] font-semibold uppercase leading-[1.45] tracking-[0.06em] text-(--fg-3) lg:col-span-3 lg:pr-4"
        >
          {brand(clients.title)}
        </h2>

        <div className="relative col-span-full lg:col-span-9 lg:col-start-4">
          {/* Horizontal table rules: top, middle (3×2 only) and bottom. */}
          <span aria-hidden="true" data-inview="rule" className="absolute inset-x-0 top-0 h-px bg-(--rule)" />
          <span
            aria-hidden="true"
            data-inview="rule"
            style={{ "--i": 1 } as CSSProperties}
            className="absolute inset-x-0 top-1/2 h-px bg-(--rule) lg:hidden"
          />
          <span
            aria-hidden="true"
            data-inview="rule"
            style={{ "--i": 2 } as CSSProperties}
            className="absolute inset-x-0 bottom-0 h-px bg-(--rule)"
          />

          <ul className="grid grid-cols-3 [--logo-h:22px] sm:[--logo-h:26px] lg:grid-cols-6 lg:[--logo-h:28px]">
            {logos.map((logo, i) => (
              <li key={logo.name} className="relative grid h-24 place-items-center px-3">
                {/* Vertical rule on the cell's left edge, except where a row starts (3×2: cells 1 and 4; 6×1: cell 1). */}
                {i % 3 !== 0 || i === 3 ? (
                  <span
                    aria-hidden="true"
                    data-inview="rule-y"
                    style={{ "--i": i % 3, "--stagger": "40ms" } as CSSProperties}
                    className={`absolute inset-y-0 left-0 w-px bg-(--rule) ${i === 3 ? "max-lg:hidden" : ""}`}
                  />
                ) : null}
                {/* min-w-0 + max-w-full: the grid item may shrink below the logo's width, so a wide
                    wordmark scales down inside its cell (MaskLogo: max-width 100 %, mask contain)
                    instead of crossing the cell rule (Essent/Miele at 1024 and 320). */}
                <div data-inview="mask" style={{ "--i": i + 2 } as CSSProperties} className="min-w-0 max-w-full">
                  <span data-mask>
                    <MaskLogo
                      name={logo.name}
                      file={logo.file}
                      w={logo.w}
                      h={logo.h}
                      scale={STRIP_SCALE[logo.name] ?? logo.scale}
                      className="block text-night"
                    />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
