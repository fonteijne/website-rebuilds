import { Fragment, type CSSProperties } from "react";
import ScrollBand from "@/components/fx/ScrollBand";
import { band } from "@/lib/content";

/**
 * Decorative typographic band between Use cases and the demo band (aria-hidden: the words are
 * brand claims already stated elsewhere on the page). Two giant rows: a faint ghost one and a
 * gradient one, moving in opposite directions only while the page scrolls (ScrollBand).
 *
 * Each row repeats the word sequence COPIES times: at the clamp's maximum size one sequence is
 * roughly 4,000px wide, so two copies cover the viewport over the full travel even on 4K screens.
 * The wrapper clips horizontally, so the page never scrolls sideways (also at 360px).
 */
const COPIES = 2;

/**
 * Row 1: ghost type as a faint fill. A text stroke showed the variable font's overlapping
 * glyph contours (a box inside the "e", seams in n/b/a/d). The fill is a clipped background,
 * like the gradient row: the band is aria-hidden decoration (exempt from WCAG 1.4.3), and a
 * plain low-alpha `color` made contrast checkers flag it.
 */
const OUTLINE: CSSProperties = {
  color: "transparent",
  backgroundImage: "linear-gradient(rgb(235 232 227 / 0.08), rgb(235 232 227 / 0.08))",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
};

/** Small four-point star, cobalt to cyan (clip-path on a gradient: no font glyph needed). */
function Star() {
  return (
    <span className="inline-block size-[0.24em] shrink-0 bg-linear-to-br from-cobalt-bright to-cyan [clip-path:polygon(50%_0%,61%_39%,100%_50%,61%_61%,50%_100%,39%_61%,0%_50%,39%_39%)]" />
  );
}

function Row({ words, dir, outline = false }: { words: readonly string[]; dir: "left" | "right"; outline?: boolean }) {
  const sequence = Array.from({ length: COPIES }, () => words).flat();
  return (
    <div
      data-band-row
      data-dir={dir}
      className={`flex w-max items-center gap-[0.4em] whitespace-nowrap ${
        outline ? "font-normal tracking-[-0.01em]" : "font-light tracking-[-0.035em]"
      }`}
      style={outline ? OUTLINE : undefined}
    >
      {sequence.map((word, i) => (
        <Fragment key={i}>
          <span className={outline ? undefined : "text-gradient"}>{word}</span>
          <Star />
        </Fragment>
      ))}
    </div>
  );
}

export default function TextBand() {
  // Second row starts further along the sequence, so the rows never line up word for word.
  const shifted = [...band.slice(2), ...band.slice(0, 2)];

  return (
    <div aria-hidden="true" className="pointer-events-none relative select-none overflow-hidden bg-night py-6 sm:py-10 lg:py-14">
      <ScrollBand className="flex flex-col gap-[0.04em] text-[length:clamp(3.5rem,1.5rem_+_8vw,9rem)] leading-[1.1]">
        <Row words={band} dir="left" outline />
        <Row words={shifted} dir="right" />
      </ScrollBand>
      {/* Soft edges: static gradients (no mask on the moving layers). */}
      <div className="absolute inset-y-0 left-0 w-[12vw] bg-linear-to-r from-night to-transparent" />
      <div className="absolute inset-y-0 right-0 w-[12vw] bg-linear-to-l from-night to-transparent" />
    </div>
  );
}
