import type { ReactNode } from "react";
import SplitHeading from "@/components/fx/SplitHeading";
import { RegistrationMark } from "@/components/ui/Marks";
import { brand } from "@/components/ui/BrandText";

export type ChapterOpenerProps = {
  /** Chapter number, "01" … "11". */
  n: string;
  /** Chapter label (the section eyebrow from lib/content). Rendered as `.label`, "iO" kept lower-case. */
  label: string;
  /** Optional replacement for the rendered label text (e.g. <Decode text={label} /> on 08). The "{n} — " prefix stays. */
  labelNode?: ReactNode;
  /** id of the H2 (the section's aria-labelledby). */
  titleId: string;
  /**
   * The H2 content (split=true, default): rendered inside SplitHeading as
   * <h2 id={titleId} class="fs-h2 {gradient}">. With split={false}: a ready heading element with
   * id={titleId}, rendered as is (09: the H2 wrapped in ScrollWords).
   */
  title: ReactNode;
  /** "ink" = .ink-gradient (paper, tint), "light" = .text-gradient (plate, deep, spot), "none". */
  gradient?: "ink" | "light" | "none";
  /** Giant aria-hidden numeral (--fs-numeral; cols 1–3 at ≥1024 in split layout, 4.5rem above the H2 below 1024). */
  numeral?: boolean;
  /** "split": numeral cols 1–3, H2 cols 4–11, lead cols 4–8. "stack": H2 cols 1–8, lead cols 1–8 (≥1024). */
  layout?: "split" | "stack";
  /** false: `title` is already a heading element (see `title`). Default true. */
  split?: boolean;
  /** The lead slot (paragraphs). Placed per layout; override with leadClassName. */
  children?: ReactNode;
  /** Classes on the root (it is a .page-grid; add padding/margins here). */
  className?: string;
  /** Replaces the default grid placement of the H2 wrapper (e.g. "col-span-full lg:col-span-7"). */
  titleClassName?: string;
  /** Replaces the default grid placement of the lead wrapper (e.g. "col-span-full lg:col-start-8 lg:col-span-5 lg:row-start-3 lg:self-end"). */
  leadClassName?: string;
  /** Extra classes on the H2 itself (split=true), e.g. "max-w-[18ch]". */
  headingClassName?: string;
};

const GRADIENT = { ink: "ink-gradient", light: "text-gradient", none: "" } as const;

/**
 * Chapter opener (SPEC §3.12). Server component; the only client part is SplitHeading.
 *
 * Renders, as a .page-grid:
 * 1. a full-width 1px rule (data-inview="rule") with a RegistrationMark on the top-left grid crossing;
 * 2. the chapter label `<p class="label"><span aria-hidden>{n} — </span>{label}</p>` in a
 *    data-inview="wipe" box;
 * 3. optionally the giant numeral {n} (aria-hidden, .fs-numeral, data-inview="mask");
 * 4. the H2 (SplitHeading, id titleId, .fs-h2 + gradient class) — or `title` as is with split={false};
 * 5. the lead slot (children).
 * Rows (≥1024): rule+label, numeral+H2, lead. Below 1024 everything stacks.
 */
export default function ChapterOpener({
  n,
  label,
  labelNode,
  titleId,
  title,
  gradient = "none",
  numeral = false,
  layout = "split",
  split = true,
  children,
  className = "",
  titleClassName,
  leadClassName,
  headingClassName = "",
}: ChapterOpenerProps) {
  const splitLayout = layout === "split";
  const titlePlace =
    titleClassName ??
    (splitLayout ? "col-span-full lg:col-start-4 lg:col-end-12 lg:row-start-3" : "col-span-full lg:col-span-8");
  const leadPlace =
    leadClassName ?? (splitLayout ? "col-span-full lg:col-start-4 lg:col-span-5" : "col-span-full lg:col-span-8");

  return (
    <div className={`chapter-opener page-grid relative ${className}`} data-layout={layout}>
      <div className="relative col-span-full">
        <span aria-hidden="true" data-inview="rule" className="block h-px bg-(--rule)" />
        <RegistrationMark className="absolute -left-3 -top-3 size-6" />
      </div>

      <div data-inview="wipe" className="col-span-full mt-6 lg:col-span-8">
        <p className="label" data-mask>
          <span aria-hidden="true">{n} — </span>
          {labelNode ?? brand(label)}
        </p>
      </div>

      {numeral ? (
        <div
          aria-hidden="true"
          data-inview="mask"
          className={`chapter-numeral mt-10 col-span-full lg:mt-16 ${
            splitLayout ? "lg:col-span-3 lg:row-start-3 lg:self-start" : ""
          }`}
        >
          <span data-mask className="block">
            {n}
          </span>
        </div>
      ) : null}

      <div className={`${numeral && !splitLayout ? "mt-6" : numeral ? "mt-6 lg:mt-16" : "mt-10 lg:mt-16"} ${titlePlace}`}>
        {split ? (
          <SplitHeading as="h2" id={titleId} className={`fs-h2 ${GRADIENT[gradient]} ${headingClassName}`.trim()}>
            {title}
          </SplitHeading>
        ) : (
          title
        )}
      </div>

      {children ? <div className={`mt-8 ${leadPlace}`}>{children}</div> : null}
    </div>
  );
}
