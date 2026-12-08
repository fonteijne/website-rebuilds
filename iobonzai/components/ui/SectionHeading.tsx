import type { ReactNode } from "react";
import { brand } from "@/components/ui/BrandText";
import SplitHeading from "@/components/fx/SplitHeading";
import Reveal from "@/components/fx/Reveal";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  id?: string;
  align?: "left" | "center";
  /** Heading level; sections use h2. */
  as?: "h2" | "h3";
  className?: string;
};

/**
 * Eyebrow + gradient heading (SplitText line reveal) + optional lead paragraph.
 * Pass `id` and point the section's aria-labelledby at it.
 */
export default function SectionHeading({ eyebrow, title, lead, id, align = "left", as = "h2", className = "" }: Props) {
  const center = align === "center";
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {eyebrow ? (
        <Reveal y={12}>
          {/* One flex item: brand() returns several nodes, and each would get .eyebrow's 0.6rem gap. */}
          <p className="eyebrow mb-5">
            <span>{brand(eyebrow)}</span>
          </p>
        </Reveal>
      ) : null}
      <SplitHeading as={as} id={id} className="text-h2 text-gradient text-balance">
        {title}
      </SplitHeading>
      {lead ? (
        <Reveal y={16}>
          <p className={`text-lead mt-6 text-sand/75 ${center ? "mx-auto" : ""} max-w-2xl text-pretty`}>{lead}</p>
        </Reveal>
      ) : null}
    </div>
  );
}
