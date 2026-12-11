import Link from "next/link";
import type { ReactNode } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";

export type ButtonVariant = "primary" | "outline" | "text";
/** lg = 52 px (default), md = 48 px, compact = 44 px (SPEC §3.12). `text` ignores size (44 px target). */
export type ButtonSize = "lg" | "md" | "compact";

/** The class string for a button-styled element: `btn btn-{variant}` + size class + extra classes. */
export function btnClass(variant: ButtonVariant = "primary", size: ButtonSize = "lg", className = "") {
  const sizeClass = size === "md" ? "btn-md" : size === "compact" ? "btn-compact" : "";
  return `btn btn-${variant} ${sizeClass} ${className}`.replace(/\s+/g, " ").trim();
}

type InnerProps = {
  children: ReactNode;
  /** Trailing icon (default none). "arrow" nudges 4 px on hover/focus. */
  icon?: IconName | null;
  /** Leading icon (e.g. "phone"). */
  leadingIcon?: IconName | null;
  /** Text roll on hover/focus (two stacked labels, the second aria-hidden). Default true. */
  roll?: boolean;
};

/**
 * The inside of a .btn: label (with the CSS text roll) + optional icons. Use it inside any
 * button-styled element (DemoCtaLink, PageLink, <button>) so all CTAs share one structure:
 *   <DemoCtaLink href="/demo" className={btnClass("primary")}><BtnInner icon="arrow">Book my demo</BtnInner></DemoCtaLink>
 * The accessible name stays the visible label (the duplicate is aria-hidden).
 */
export function BtnInner({ children, icon = null, leadingIcon = null, roll = true }: InnerProps) {
  return (
    <>
      {leadingIcon ? <Icon name={leadingIcon} className="btn-icon size-[1.1em] shrink-0" strokeWidth={1.8} /> : null}
      {roll ? (
        <span className="btn-roll">
          <span className="btn-roll-a">{children}</span>
          <span className="btn-roll-b" aria-hidden="true">
            {children}
          </span>
        </span>
      ) : (
        <span>{children}</span>
      )}
      {icon ? <Icon name={icon} className="btn-arrow size-[1.1em] shrink-0" strokeWidth={1.8} /> : null}
    </>
  );
}

type Props = {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Trailing arrow (default: true for primary). */
  arrow?: boolean;
  /** Trailing icon other than the arrow (overrides `arrow`). */
  icon?: IconName;
  roll?: boolean;
  className?: string;
  prefetch?: boolean | null;
  /** View Transition types for an internal navigation (e.g. ["nav-forward"]). */
  transitionTypes?: string[];
  "aria-label"?: string;
  "aria-describedby"?: string;
  /** Extra data attributes (e.g. data-cursor). */
  [key: `data-${string}`]: string | boolean | undefined;
};

/**
 * Pill/outline/text button as a link (site 1 API + variants, SPEC §3.12). Internal paths and
 * hashes use next/link; tel:/mailto:/http(s) use <a>. For the demo CTA use DemoCtaLink with
 * btnClass() + BtnInner (it adds the /demo behaviour, picks and the morph). Server component.
 */
export default function Button({
  href,
  children,
  variant = "primary",
  size = "lg",
  arrow = variant === "primary",
  icon,
  roll = true,
  className = "",
  prefetch,
  transitionTypes,
  ...rest
}: Props) {
  const classes = btnClass(variant, size, className);
  const content = (
    <BtnInner icon={icon ?? (arrow ? "arrow" : null)} roll={roll}>
      {children}
    </BtnInner>
  );
  if (/^(tel:|mailto:|https?:)/.test(href)) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} prefetch={prefetch} transitionTypes={transitionTypes} {...rest}>
      {content}
    </Link>
  );
}
