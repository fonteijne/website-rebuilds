/**
 * Print marks, the only ornament (SPEC §3.12). Both aria-hidden, 1px, at 40 % of the surface's
 * --fg by default (class `mark`); pass a text-* class to recolour. Server components.
 */

type MarkProps = {
  /** Size and placement classes. Default size: 24 px (size-6). */
  className?: string;
};

/** Registration mark: a circle (r 7 of 24) plus a crosshair to the edges. 1px at any size. */
export function RegistrationMark({ className = "size-6" }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      focusable="false"
      className={`mark shrink-0 ${className}`}
    >
      <circle cx="12" cy="12" r="7" vectorEffect="non-scaling-stroke" />
      <path d="M12 0v24M0 12h24" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * Crop marks: four 12 px L-shapes 8 px outside the corners of the nearest positioned ancestor
 * (put it inside a `relative` box, outside any data-surface of that box, so it takes the colour of
 * the surface around it). `className` recolours (e.g. "text-sand/40").
 */
export function CropMarks({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`crop-marks mark ${className}`}>
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}
