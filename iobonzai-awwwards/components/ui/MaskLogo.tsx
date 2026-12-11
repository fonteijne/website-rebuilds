import type { CSSProperties } from "react";

type Props = {
  /** Accessible name (the brand). */
  name: string;
  /** File name in /public/img/logos (lib/content: clients.logos[].file, models.logos[].file). */
  file: string;
  /** Intrinsic aspect ratio (the SVG viewBox). */
  w: number;
  h: number;
  /** Optical size correction (clients.logos[].scale). Default 1. */
  scale?: number;
  /** Extra classes: colour via text-* (the logo is painted in currentColor). */
  className?: string;
  /** Base height before `scale` (any CSS length). Default 28px; or set --logo-h on a parent. */
  height?: string;
};

/**
 * A logo on a light surface (SPEC §3.12): the light-only SVG used as a CSS mask over
 * currentColor, so it can be night (or any colour) on sand. role="img" + aria-label carry the name.
 * On dark surfaces use a plain <img alt> of the file instead. Server component.
 */
export default function MaskLogo({ name, file, w, h, scale = 1, className = "", height }: Props) {
  const style = {
    "--logo-src": `url("/img/logos/${file}")`,
    aspectRatio: `${w} / ${h}`,
    height: `calc(${height ?? "var(--logo-h, 28px)"} * ${scale})`,
  } as CSSProperties;
  return <span role="img" aria-label={name} className={`mask-logo ${className}`} style={style} />;
}
