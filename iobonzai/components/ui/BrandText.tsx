import { Fragment, type ReactNode } from "react";

/**
 * Keeps the brand's lower-case "i" in "iO" inside uppercase labels (eyebrows, kickers) and
 * keeps "iO Bonzai" on one line. Server-safe, no client JS.
 */
export function brand(text: string): ReactNode {
  if (!text.includes("iO")) return text;
  return text
    .replace(/iO Bonzai/g, "iO Bonzai")
    .split(/(iO)/)
    .map((part, i) =>
      part === "iO" ? (
        <span key={i} className="normal-case">
          iO
        </span>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    );
}
