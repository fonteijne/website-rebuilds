import type { ReactNode } from "react";
import { CropMarks } from "@/components/ui/Marks";
import { ui } from "@/lib/content";

type Props = {
  /** Figure number shown as "FIG. {n}" (e.g. "01", "2.1", "4.3"). Omit for no caption. */
  n?: string;
  /** The media: next/image, <img>, an SVG or a component (HeroMock). It carries the meaning (alt). */
  children: ReactNode;
  /** Classes on the outer <figure> (placement, width). It is `relative`. */
  className?: string;
  /** Classes on the plate (aspect ratio, padding, overflow). */
  plateClassName?: string;
  /** Classes on the frame around the plate and crop marks (e.g. flex sizing in a sticky sheet). */
  frameClassName?: string;
  /** Plate colour: night (default) or ink-2 (raised); "none" = no plate surface (inherits). */
  tone?: "night" | "ink-2" | "none";
  /** Classes for the crop marks (colour), e.g. "text-sand/40" on a dark surface. */
  cropClassName?: string;
  /** Classes for the caption row. */
  captionClassName?: string;
  /** aria-hidden on the whole figure (decorative image whose meaning is in the text, e.g. Why). */
  decorative?: boolean;
  /** data-cursor on the plate for the registration cursor (P2). Default true. */
  cursor?: boolean;
};

/**
 * A numbered figure plate with crop marks (SPEC §3.12). Server component.
 *
 *   <figure class="figure relative">           ← crop marks + caption use the surrounding surface
 *     <CropMarks/>                             ← 8 px outside the plate corners, aria-hidden
 *     <div data-surface="plate" class="fig-plate">{media}</div>   ← night (or ink-2) plate
 *     <span aria-hidden class="fig">FIG. 01</span>
 *   </figure>
 *
 * The data-surface sits on the inner plate (not on <figure>), so the crop marks and the caption
 * keep the colours of the section around them; inside the plate the plate tokens apply.
 */
export default function Figure({
  n,
  children,
  className = "",
  plateClassName = "",
  frameClassName = "",
  tone = "night",
  cropClassName = "",
  captionClassName = "",
  decorative = false,
  cursor = true,
}: Props) {
  return (
    <figure className={`figure relative ${className}`} aria-hidden={decorative || undefined}>
      <div className={`relative ${frameClassName}`}>
        <CropMarks className={cropClassName} />
        <div
          data-surface={tone === "none" ? undefined : "plate"}
          data-raised={tone === "ink-2" ? "" : undefined}
          data-cursor={cursor ? "" : undefined}
          className={`fig-plate relative ${plateClassName}`}
        >
          {children}
        </div>
      </div>
      {n ? (
        <span aria-hidden="true" className={`fig mt-4 block ${captionClassName}`}>
          {ui.figure} {n}
        </span>
      ) : null}
    </figure>
  );
}
