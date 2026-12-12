import { cta, demoBand } from "@/lib/content";
import DemoCtaLink from "@/components/ui/DemoCtaLink";
import Magnet from "@/components/fx/Magnet";
import { btnClass, BtnInner } from "@/components/ui/Button";

/** Ring geometry (viewBox units = px at ≥1024; the ring scales to 0.8 on md). */
const VIEW = 300;
const R = 138;
/** One full turn of the baseline circle; the text (twice the line) is spaced to fill it exactly. */
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * The demo band's CTA (SPEC §4.8). Server component; client leaves: Magnet and DemoCtaLink.
 *
 * - ≥768: the demo link is a white circle (200 px, 160 on md) with cobalt "Book my demo" and an
 *   arrow, in a Magnet (≥1024, fine pointer + motion only; below 1024 it writes nothing, so the
 *   160 px circle on md and the full-width pill stay put), morphing into the /demo form card on click
 *   (DemoCtaLink `morph`). Around it an aria-hidden SVG ring repeats
 *   `${cta.primary.label} · ${cta.reassurance} ·\u00a0` along a textPath, uppercase mono, cyan.
 *   The ring turns once over the whole page scroll (CSS animation-timeline: scroll(root), fxl,
 *   compositor; app/styles/s-usecases-band.css). Static under reduced motion / toggle / FX_LITE.
 * - <768: the same link is a full-width white pill (52 px); the ring is hidden.
 * - The visible label is the accessible name ("Book my demo"; the roll copy and ring are aria-hidden).
 * - data-cursor on the ring area (white mark on cobalt) and on the circle (cobalt mark on white:
 *   the link sets --focus to cobalt for the cursor and keeps a white focus outline itself).
 */
export default function RingCta({ className = "" }: { className?: string }) {
  // Ends in a no-break space: SVG collapses a trailing plain space, which closed the seam ("·BOOK").
  const line = `${cta.primary.label} · ${cta.reassurance} ·\u00a0`;

  return (
    <div
      data-cursor=""
      className={`ring-cta relative md:grid md:size-60 md:place-items-center lg:size-75 ${className}`}
    >
      <svg
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        aria-hidden="true"
        focusable="false"
        className="ring-text pointer-events-none absolute inset-0 hidden size-full md:block"
      >
        <defs>
          <path
            id="ring-cta-path"
            d={`M${VIEW / 2},${VIEW / 2} m-${R},0 a${R},${R} 0 1,1 ${2 * R},0 a${R},${R} 0 1,1 -${2 * R},0`}
          />
        </defs>
        <text className="ring-label">
          <textPath href="#ring-cta-path" textLength={CIRCUMFERENCE.toFixed(1)} lengthAdjust="spacing">
            {line}
            {line}
          </textPath>
        </text>
      </svg>
      <Magnet desktopOnly className="max-md:block max-md:w-full">
        <DemoCtaLink
          href={demoBand.cta.href}
          morph
          data-cursor=""
          className={btnClass(
            "primary",
            "lg",
            "ring-link w-full [--focus:var(--color-cobalt)] focus-visible:outline-white md:size-40 md:flex-col md:gap-2 md:rounded-full md:p-0 lg:size-50",
          )}
        >
          <BtnInner icon="arrow">{demoBand.cta.label}</BtnInner>
        </DemoCtaLink>
      </Magnet>
    </div>
  );
}
