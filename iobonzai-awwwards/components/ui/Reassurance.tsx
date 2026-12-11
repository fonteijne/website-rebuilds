import { cta } from "@/lib/content";
import Icon from "@/components/ui/Icon";

type Props = {
  /** Defaults to the one site-wide line, cta.reassurance ("30-minute walkthrough · No obligation"). */
  text?: string;
  /** Layout/colour of the row: e.g. "justify-center", "text-white". */
  className?: string;
  /** Colour/size of the check icons (default: the surface's link colour, var(--link)). */
  iconClassName?: string;
};

/**
 * The demo reassurance line as two short promises with a check each (site 1), restyled for this
 * site (SPEC §3.12): Manrope 500 0.875rem, check icon in var(--link) of the surface. Each promise
 * is nowrap and the row wraps between them. Never mono (it can wrap). Server component.
 */
export default function Reassurance({
  text = cta.reassurance,
  className = "",
  iconClassName = "text-(--link)",
}: Props) {
  const parts = text.split(" · ");
  return (
    <span
      className={`inline-flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.875rem] font-medium leading-snug ${className}`}
    >
      {parts.map((part) => (
        <span key={part} className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <Icon name="check" className={`size-4 shrink-0 ${iconClassName}`} />
          {part}
        </span>
      ))}
    </span>
  );
}
