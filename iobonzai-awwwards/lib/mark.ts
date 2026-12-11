/**
 * Bonsai mark data for AssemblingMark (SPEC §3.12), split from the canopy of LogoSprite's
 * `<g mask>` in components/ui/Logo.tsx (same path data, viewBox "10.5 11 45 41.5").
 *
 * - TRUNK: the 2 trunk paths; they never move.
 * - CLUSTERS: the 22 dot and ring paths, grouped into 6 clusters (one per AI silo) by their
 *   angle around the canopy centre MARK_CENTER (sectors of 60° starting at 36°, chosen so every
 *   cluster holds 3-5 paths). gx/gy: the outward offset (user units, 14-22 long) along the
 *   cluster's mean angle; gr: its rotation in degrees (within ±25). The CSS multiplies all three by
 *   --gather (0 = assembled = resting and reduced-motion state, 1 = scattered).
 * - Rings are stroked (strokeWidth RING_STROKE), dots are filled; both use currentColor.
 */

export const MARK_VIEWBOX = "10.5 11 45 41.5";
export const MARK_CENTER = { x: 32.5, y: 25 } as const;
export const RING_STROKE = 1.60128;
/** The luminance mask rect from LogoSprite (crops the canopy box); applied to the trunk group. */
export const MARK_MASK_RECT = "M54.66 12.03h-43.17v39.15h43.17v-39.15z";

export type MarkPath = { d: string; ring: boolean };
export type MarkCluster = { gx: number; gy: number; gr: number; paths: readonly MarkPath[] };

export const TRUNK: readonly string[] = [
  "M32.92 36.74l-.11 14.38 7.21.06.06-7.17c.03-3.98-3.18-7.24-7.16-7.27l0 0z",
  "M25.77 29.48c-.03 3.98 3.17 7.23 7.15 7.26l.06-7.21-7.21-.05h0z",
];

export const CLUSTERS: readonly MarkCluster[] = [
  {
    gx: 9.4,
    gy: 15.3,
    gr: 18,
    paths: [
      { d: "M43.11 32.85c-1.02 0-1.85.83-1.85 1.86 0 1.02.83 1.85 1.85 1.85 1.03 0 1.86-.83 1.86-1.85 0-1.03-.83-1.86-1.86-1.86z", ring: false },
      { d: "M33.06 24.74c-.82 0-1.49.67-1.49 1.49 0 .83.67 1.5 1.49 1.5.82 0 1.49-.67 1.49-1.5 0-.82-.67-1.49-1.49-1.49z", ring: false },
      { d: "M36.78 33.58c-.82 0-1.49.67-1.49 1.5 0 .82.67 1.49 1.49 1.49.83 0 1.5-.67 1.5-1.49 0-.83-.67-1.5-1.5-1.5z", ring: false },
    ],
  },
  {
    gx: -11.9,
    gy: 9.1,
    gr: -22,
    paths: [
      { d: "M18.5 33.03c-1.03 0-1.86.83-1.86 1.86 0 1.03.83 1.86 1.86 1.86 1.02 0 1.86-.83 1.86-1.86 0-1.03-.84-1.86-1.86-1.86z", ring: false },
      { d: "M13.3 33.59c-.83 0-1.49.67-1.49 1.49 0 .83.66 1.5 1.49 1.5.82 0 1.49-.67 1.49-1.5 0-.82-.67-1.49-1.49-1.49z", ring: false },
      { d: "M23.85 33.73c-.83 0-1.5.66-1.5 1.49 0 .82.67 1.49 1.5 1.49.82 0 1.49-.67 1.49-1.49 0-.83-.67-1.49-1.49-1.49z", ring: false },
    ],
  },
  {
    gx: -20.7,
    gy: 3.5,
    gr: 14,
    paths: [
      { d: "M27.57 24.57c-1.02 0-1.86.84-1.86 1.86 0 1.03.84 1.86 1.86 1.86 1.03 0 1.86-.83 1.86-1.86 0-1.02-.83-1.86-1.86-1.86z", ring: false },
      { d: "M15.52 28.92c-1.03 0-1.86.83-1.86 1.86 0 1.02.83 1.85 1.86 1.85 1.02 0 1.85-.83 1.85-1.85 0-1.03-.83-1.86-1.85-1.86z", ring: false },
      { d: "M21.54 27.08c-1.42 0-2.58 1.15-2.58 2.58 0 1.42 1.16 2.58 2.58 2.58 1.43 0 2.58-1.16 2.58-2.58 0-1.43-1.15-2.58-2.58-2.58z", ring: false },
      { d: "M17.37 24.94c-.82 0-1.49.67-1.49 1.49 0 .83.67 1.5 1.49 1.5.83 0 1.5-.67 1.5-1.5 0-.82-.67-1.49-1.5-1.49z", ring: false },
      { d: "M22.54 24.94c1.52 0 2.75-1.23 2.75-2.75 0-1.52-1.23-2.75-2.75-2.75-1.52 0-2.75 1.23-2.75 2.75 0 1.52 1.23 2.75 2.75 2.75z", ring: true },
    ],
  },
  {
    gx: -6.1,
    gy: -14.8,
    gr: -25,
    paths: [
      { d: "M25.34 14.17c-1.03 0-1.86.83-1.86 1.86 0 1.02.83 1.86 1.86 1.86 1.02 0 1.86-.84 1.86-1.86 0-1.03-.84-1.86-1.86-1.86z", ring: false },
      { d: "M29.9 12.03c-.82 0-1.49.67-1.49 1.5 0 .82.67 1.49 1.49 1.49.82 0 1.49-.67 1.49-1.49 0-.83-.67-1.5-1.49-1.5z", ring: false },
      { d: "M31.16 23.09c1.52 0 2.75-1.24 2.75-2.76 0-1.52-1.23-2.75-2.75-2.75-1.52 0-2.75 1.23-2.75 2.75 0 1.52 1.23 2.76 2.75 2.76z", ring: true },
    ],
  },
  {
    gx: 13.8,
    gy: -14.4,
    gr: 22,
    paths: [
      { d: "M35.91 13.02c-1.03 0-1.86.83-1.86 1.85 0 1.03.83 1.86 1.86 1.86 1.02 0 1.86-.83 1.86-1.86 0-1.02-.84-1.85-1.86-1.85z", ring: false },
      { d: "M37.77 20.78c-1.03 0-1.86.83-1.86 1.86 0 1.03.83 1.86 1.86 1.86 1.02 0 1.85-.83 1.85-1.86 0-1.03-.83-1.86-1.85-1.86z", ring: false },
      { d: "M39.52 16.88c-.82 0-1.49.67-1.49 1.49 0 .83.67 1.5 1.49 1.5.83 0 1.49-.67 1.49-1.5 0-.82-.66-1.49-1.49-1.49z", ring: false },
    ],
  },
  {
    gx: 13.4,
    gy: 3.9,
    gr: -16,
    paths: [
      { d: "M45.36 28.3c-1.03 0-1.86.83-1.86 1.86 0 1.02.83 1.86 1.86 1.86 1.03 0 1.86-.84 1.86-1.86 0-1.03-.83-1.86-1.86-1.86z", ring: false },
      { d: "M49.61 25.75c-.82 0-1.49.67-1.49 1.5 0 .82.67 1.49 1.49 1.49.82 0 1.49-.67 1.49-1.49 0-.83-.67-1.5-1.49-1.5z", ring: false },
      { d: "M38.58 32c1.48 0 2.68-1.2 2.68-2.68 0-1.47-1.2-2.67-2.68-2.67-1.48 0-2.67 1.2-2.67 2.67 0 1.48 1.19 2.68 2.67 2.68z", ring: true },
      { d: "M44.4 26.29c1.52 0 2.75-1.24 2.75-2.76 0-1.52-1.23-2.75-2.75-2.75-1.52 0-2.76 1.23-2.76 2.75 0 1.52 1.24 2.76 2.76 2.76z", ring: true },
      { d: "M51.1 35.78c1.52 0 2.75-1.23 2.75-2.75 0-1.52-1.23-2.75-2.75-2.75-1.52 0-2.75 1.23-2.75 2.75 0 1.52 1.23 2.75 2.75 2.75z", ring: true },
    ],
  },
];
