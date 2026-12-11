import type { CSSProperties } from "react";
import { CLUSTERS, MARK_MASK_RECT, MARK_VIEWBOX, RING_STROKE, TRUNK } from "@/lib/mark";

type Props = {
  /**
   * "scene": a parent drives the registered property --gather (0 = assembled … 1 = scattered),
   *   e.g. the problem scene's stage; this component sets nothing itself.
   * "enter": gathers once when it enters the viewport (data-inview="gather": --gather 1 → 0 over
   *   1.2 s, CSS transition, InViewRoot sets data-in). Starts scattered only under `js` + `fx`.
   * "static": always assembled.
   */
  mode: "scene" | "enter" | "static";
  /** Unique per instance on a page: makes the SVG mask id unique (e.g. "hub", "fig09"). */
  idSuffix: string;
  /** Two colour plates (the sprite logo via <use>, var(--plate-a)/var(--plate-b)) behind the dots, visible only while gathering. */
  plates?: boolean;
  /** Size, colour (currentColor) and placement. The box keeps the mark's aspect ratio (45 / 41.5). */
  className?: string;
};

/** The sprite symbol cropped to the mark (same viewBox): a plate without duplicated path data. */
function Plate({ which }: { which: "a" | "b" }) {
  return (
    <svg viewBox={MARK_VIEWBOX} className={`amark-plate amark-plate-${which}`} aria-hidden="true" focusable="false">
      <use href="#io-logo" width="154" height="64" />
    </svg>
  );
}

/**
 * The iO Bonzai bonsai mark, built from its own dots (SPEC §3.12, data in lib/mark.ts). Server
 * component, 0 JS, always aria-hidden.
 *
 * The 2 trunk paths are static; the 22 dot and ring paths sit in 6 <g class="cluster"> groups
 * (one per AI silo), each with a fixed outward vector --gx/--gy (user units) and rotation --gr.
 * app/styles/registration.css moves every cluster by --gather × its vector:
 *   transform: translate(calc(var(--gather) * var(--gx) * 1px), …) rotate(calc(var(--gather) * var(--gr) * 1deg))
 * --gather is a registered <number> property (inherits, initial 0): 0 = assembled is the resting,
 * reduced-motion and no-JS state. Only transform changes; the ink SVG has overflow: visible, so
 * scattered clusters may leave the box (clip on a parent if needed).
 */
export default function AssemblingMark({ mode, idSuffix, plates = false, className = "" }: Props) {
  const maskId = `amark-mask-${idSuffix}`;
  return (
    <span
      className={`amark ${className}`}
      data-mode={mode}
      data-inview={mode === "enter" ? "gather" : undefined}
      aria-hidden="true"
    >
      {plates ? (
        <>
          <Plate which="a" />
          <Plate which="b" />
        </>
      ) : null}
      <svg viewBox={MARK_VIEWBOX} fill="none" className="amark-ink" overflow="visible" focusable="false">
        <defs>
          <mask id={maskId} style={{ maskType: "luminance" }} maskUnits="userSpaceOnUse" x="11" y="12" width="44" height="40">
            <path d={MARK_MASK_RECT} fill="white" />
          </mask>
        </defs>
        <g mask={`url(#${maskId})`}>
          {TRUNK.map((d) => (
            <path key={d} d={d} fill="currentColor" />
          ))}
        </g>
        {CLUSTERS.map((cluster, i) => (
          <g
            key={i}
            className="cluster"
            style={{ "--gx": cluster.gx, "--gy": cluster.gy, "--gr": cluster.gr } as CSSProperties}
          >
            {cluster.paths.map((p) =>
              p.ring ? (
                <path key={p.d} d={p.d} stroke="currentColor" strokeWidth={RING_STROKE} strokeMiterlimit="10" />
              ) : (
                <path key={p.d} d={p.d} fill="currentColor" />
              ),
            )}
          </g>
        ))}
      </svg>
    </span>
  );
}
