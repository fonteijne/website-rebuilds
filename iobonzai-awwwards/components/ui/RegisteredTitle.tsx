import { Fragment, type ReactNode } from "react";

type Tag = "h1" | "h2" | "p";

export type RegisteredTitleProps = {
  as?: Tag;
  id?: string;
  /** One entry per designed line (0-based indices below). The strings are rendered unchanged. */
  lines: readonly string[];
  /** Classes on the heading: size (e.g. "fs-mega"), colour, grid placement. Never .ink-gradient/.text-gradient here (use `inkClassName`/`accent`). */
  className?: string;
  /**
   * "intro": the two colour plates slide into register once at load (CSS only; skipped once the
   *   cover intro was seen this session, html[data-intro=seen], unless `replay`).
   * "view": the same registration driven by a view() scroll timeline (entry 0% → cover 35%), `fxl` only.
   * "none": no plates.
   */
  mode: "intro" | "view" | "none";
  /** Wrap `text` (a substring of line `line`) in `className` (default "ink-gradient"). */
  accent?: { line: number; text: string; className?: string };
  /** Below 1024 px line `line` breaks before the word `before` (two .reg-line spans: block below 1024, inline above). */
  mobileBreak?: { line: number; before: string };
  /** At ≥1024 this line is indented by two grid columns (needs the heading to span the grid width). */
  indentLine?: number;
  /** Class on every line's ink (e.g. "ink-gradient" / "text-gradient" for a fully gradient title). */
  inkClassName?: string;
  /** Intro mode only: play on every load, ignoring html[data-intro=seen] (/demo, /get-in-touch). */
  replay?: boolean;
  /** Decorative copy (e.g. the 404 numeral): aria-hidden on the element. */
  decorative?: boolean;
};

/** Splits `text` around the accent substring (first occurrence) and wraps it. */
function withAccent(text: string, accent: RegisteredTitleProps["accent"] | undefined): ReactNode {
  if (!accent || !accent.text) return text;
  const at = text.indexOf(accent.text);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className={accent.className ?? "ink-gradient"}>{accent.text}</span>
      {text.slice(at + accent.text.length)}
    </>
  );
}

/**
 * The registration headline (SPEC §3.12): cover H1, final CTA title, /demo and /get-in-touch H1.
 * Server component, 0 JS.
 *
 * Markup: every designed line is <span class="reg-line" data-text="…"> (block, relative,
 * isolation: isolate). Its two plates are ::before (plate A, var(--plate-a)) and ::after
 * (plate B, var(--plate-b)) with `content: attr(data-text) / ""` (empty alt text: screen readers
 * skip them), z-index var(--z-plate): always BEHIND the real ink, which is painted at full
 * opacity at first paint (the LCP element). Plates are display:none by default and only show
 * under the `fx` gate while their animation runs (app/styles/registration.css); reduced motion
 * and data-motion=off show none.
 *
 * Lines are separated by a space text node, so the accessible name reads as one sentence.
 */
export default function RegisteredTitle({
  as: Tag = "h2",
  id,
  lines,
  className = "",
  mode,
  accent,
  mobileBreak,
  indentLine,
  inkClassName,
  replay = false,
  decorative = false,
}: RegisteredTitleProps) {
  const ink = (text: string, lineIndex: number): ReactNode => {
    const content = accent && accent.line === lineIndex ? withAccent(text, accent) : text;
    return inkClassName ? <span className={inkClassName}>{content}</span> : content;
  };

  return (
    <Tag
      id={id}
      className={`reg-title ${className}`}
      data-reg={mode}
      data-replay={replay ? "" : undefined}
      aria-hidden={decorative || undefined}
    >
      {lines.map((line, i) => {
        const indent = indentLine === i ? " reg-indent" : "";
        const sep = i < lines.length - 1 ? " " : null;
        const breakAt = mobileBreak && mobileBreak.line === i ? line.indexOf(` ${mobileBreak.before}`) : -1;
        if (breakAt > 0) {
          const first = line.slice(0, breakAt);
          const second = line.slice(breakAt + 1);
          return (
            <Fragment key={i}>
              <span className={`reg-row${indent}`}>
                <span className="reg-line reg-half" data-text={first}>
                  {ink(first, i)}
                </span>{" "}
                <span className="reg-line reg-half" data-text={second}>
                  {ink(second, i)}
                </span>
              </span>
              {sep}
            </Fragment>
          );
        }
        return (
          <Fragment key={i}>
            <span className={`reg-line${indent}`} data-text={line}>
              {ink(line, i)}
            </span>
            {sep}
          </Fragment>
        );
      })}
    </Tag>
  );
}
