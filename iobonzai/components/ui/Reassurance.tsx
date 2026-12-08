import { cta } from "@/lib/content";
import Icon from "@/components/ui/Icon";

type Props = {
  /** Defaults to the one site-wide line, cta.reassurance ("30-minute walkthrough · No obligation"). */
  text?: string;
  /** Layout of the row: e.g. "justify-center" when the line is centred. */
  className?: string;
  /** Colour/size of the check icons. */
  iconClassName?: string;
};

/**
 * The demo reassurance line, rendered as two short promises with a check each instead of one
 * sentence with a " · " separator. Each promise is nowrap and the row wraps between them, so a
 * narrow column never shows "No / obligation", a line starting with "·" or a dangling dot.
 * Server component: usable from client components too.
 */
export default function Reassurance({ text = cta.reassurance, className = "", iconClassName = "text-cyan" }: Props) {
  const parts = text.split(" · ");
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-4 gap-y-1.5 leading-snug ${className}`}>
      {parts.map((part) => (
        <span key={part} className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <Icon name="check" className={`size-4 shrink-0 ${iconClassName}`} />
          {part}
        </span>
      ))}
    </span>
  );
}
