import Link from "next/link";
import type { ReactNode } from "react";
import Icon from "@/components/ui/Icon";

type Variant = "primary" | "secondary" | "ghost";

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: "md" | "sm";
  /** Show the trailing arrow (default for primary). */
  arrow?: boolean;
  className?: string;
  "aria-label"?: string;
  /** Extra data attributes (e.g. for Magnet). */
  [key: `data-${string}`]: string | boolean | undefined;
};

/**
 * Pill button as a link (the site has no in-page actions that need <button> here).
 * Internal paths and hashes use next/link; tel:/mailto:/http(s) use <a>.
 */
export default function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  arrow = variant === "primary",
  className = "",
  ...rest
}: Props) {
  const classes = `btn btn-${variant} ${size === "sm" ? "btn-sm" : ""} ${className}`.trim();
  const content = (
    <>
      <span>{children}</span>
      {arrow ? <Icon name="arrow" className="btn-arrow size-[1.1em]" strokeWidth={2} /> : null}
    </>
  );
  const external = /^(tel:|mailto:|https?:)/.test(href);
  if (external) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  );
}
