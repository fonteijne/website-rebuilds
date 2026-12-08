import "server-only";
import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Tiny, dependency-free Markdown → React renderer for the legal pages (content/legal/*.md).
 * Server-only: it runs at build time (SSG) and ships no JavaScript to the browser.
 *
 * Supported (enough for the verbatim legal texts, roughly CommonMark + GFM tables):
 * - ATX headings (# … ######) with unique slug ids (for the table of contents);
 * - paragraphs, soft breaks, hard breaks (two trailing spaces or a backslash before the newline);
 * - **bold** / __bold__, *italic* / _italic_ (no intraword underscores), `code`;
 * - [links](url "title") and <https://autolinks>: internal "/…" via next/link, "#…" as plain
 *   anchors, http(s) with rel="noopener noreferrer", mailto:/tel:. Any other scheme
 *   (javascript:, data:, …) is rendered as plain text;
 * - unordered and ordered lists, nested by indentation, tight and loose;
 * - GFM tables (in a focusable, horizontally scrollable region with a right-edge fade while
 *   columns are hidden), blockquotes, horizontal rules, fenced code blocks;
 * - HTML comments are dropped. Any other HTML is shown as text: everything goes through
 *   React's escaping, there is no dangerouslySetInnerHTML.
 */

/* ------------------------------------------------------------------ */
/* Block model                                                         */
/* ------------------------------------------------------------------ */

export type MdHeading = { type: "heading"; level: number; text: string; id: string };

type Align = "left" | "center" | "right" | null;

export type MdBlock =
  | MdHeading
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; start: number; loose: boolean; items: MdBlock[][] }
  | { type: "table"; align: Align[]; head: string[]; rows: string[][]; label: string }
  | { type: "blockquote"; children: MdBlock[] }
  | { type: "code"; text: string }
  | { type: "hr" };

type ParseCtx = { slugs: Map<string, number>; lastHeading: string };

const BLANK = /^\s*$/;
const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
const HR = /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const QUOTE = /^ {0,3}> ?(.*)$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const LIST_ITEM = /^( *)([-*+]|\d{1,9}[.)])(?:( +)(.*))?$/;

const indentOf = (line: string) => line.length - line.trimStart().length;

/** Parse Markdown source into blocks. Heading ids are unique per call. */
export function parseMarkdown(src: string): MdBlock[] {
  const text = src
    .replace(/\r\n?/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    // Leading tabs count as 4 spaces (indentation is what nests lists).
    .replace(/^\t+/gm, (tabs) => "    ".repeat(tabs.length));
  return parseBlocks(text.split("\n"), { slugs: new Map(), lastHeading: "" });
}

function parseBlocks(lines: string[], ctx: ParseCtx): MdBlock[] {
  const blocks: MdBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (BLANK.test(line)) {
      i++;
      continue;
    }

    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1];
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith(marker)) body.push(lines[i++]);
      i++; // closing fence (or end of input)
      blocks.push({ type: "code", text: body.join("\n") });
      continue;
    }

    const heading = ATX.exec(line);
    if (heading) {
      const raw = (heading[2] ?? "").trim();
      const id = uniqueSlug(plainText(raw), ctx);
      ctx.lastHeading = plainText(raw);
      blocks.push({ type: "heading", level: heading[1].length, text: raw, id });
      i++;
      continue;
    }

    if (HR.test(line)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    if (QUOTE.test(line)) {
      const inner: string[] = [];
      while (i < lines.length && QUOTE.test(lines[i])) inner.push(QUOTE.exec(lines[i++])![1]);
      blocks.push({ type: "blockquote", children: parseBlocks(inner, ctx) });
      continue;
    }

    if (isTableStart(lines, i)) {
      const head = splitRow(line);
      const align = splitRow(lines[i + 1]).map(toAlign);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && !BLANK.test(lines[i]) && lines[i].includes("|")) {
        const cells = splitRow(lines[i++]);
        rows.push(head.map((_, c) => cells[c] ?? ""));
      }
      blocks.push({ type: "table", align, head, rows, label: ctx.lastHeading || "Table" });
      continue;
    }

    if (LIST_ITEM.test(line)) {
      const [list, next] = parseList(lines, i, ctx);
      blocks.push(list);
      i = next;
      continue;
    }

    // Paragraph: runs until a blank line or a block that may interrupt it.
    const para: string[] = [line.trimStart()];
    i++;
    while (i < lines.length && !BLANK.test(lines[i]) && !interruptsParagraph(lines[i])) {
      para.push(lines[i++].trimStart());
    }
    blocks.push({ type: "paragraph", text: para.join("\n").trimEnd() });
  }

  return blocks;
}

function interruptsParagraph(line: string): boolean {
  if (ATX.test(line) || HR.test(line) || QUOTE.test(line) || FENCE.test(line)) return true;
  const item = LIST_ITEM.exec(line);
  // As in CommonMark: a bullet always interrupts, an ordered list only when it starts at 1.
  return !!item && item[4] !== undefined && item[4].trim() !== "" && (/^[-*+]$/.test(item[2]) || /^1[.)]$/.test(item[2]));
}

function parseList(lines: string[], start: number, ctx: ParseCtx): [MdBlock, number] {
  const first = LIST_ITEM.exec(lines[start])!;
  const baseIndent = first[1].length;
  const ordered = /\d/.test(first[2]);
  const delimiter = first[2].slice(-1);
  const startNumber = ordered ? parseInt(first[2], 10) : 1;

  const isSibling = (line: string | undefined) => {
    const m = line === undefined ? null : LIST_ITEM.exec(line);
    return !!m && m[1].length <= baseIndent + 1 && /\d/.test(m[2]) === ordered && m[2].slice(-1) === delimiter;
  };

  const items: MdBlock[][] = [];
  let loose = false;
  let i = start;

  while (i < lines.length) {
    if (BLANK.test(lines[i])) {
      // A blank line between two items makes the list loose; otherwise the list ends here.
      let j = i;
      while (j < lines.length && BLANK.test(lines[j])) j++;
      if (!isSibling(lines[j])) break;
      loose = true;
      i = j;
      continue;
    }
    if (!isSibling(lines[i])) break;

    const m = LIST_ITEM.exec(lines[i])!;
    const pad = m[3]?.length ?? 1;
    const contentIndent = m[1].length + m[2].length + (pad >= 1 && pad <= 4 ? pad : 1);
    const itemLines: string[] = [m[4] ?? ""];
    i++;

    while (i < lines.length) {
      const line = lines[i];
      if (BLANK.test(line)) {
        let j = i;
        while (j < lines.length && BLANK.test(lines[j])) j++;
        if (j < lines.length && indentOf(lines[j]) > baseIndent + 1) {
          loose = loose || !LIST_ITEM.test(lines[j]);
          for (; i < j; i++) itemLines.push("");
          continue;
        }
        break;
      }
      const indent = indentOf(line);
      if (indent > baseIndent + 1) {
        // Nested content (sub-lists, extra paragraphs).
        itemLines.push(line.slice(Math.min(indent, contentIndent)));
        i++;
        continue;
      }
      if (LIST_ITEM.test(line) || interruptsParagraph(line) || isTableStart(lines, i)) break;
      // Lazy continuation of the item's paragraph.
      if (itemLines[itemLines.length - 1] === "") break;
      itemLines.push(line.trimStart());
      i++;
    }

    items.push(parseBlocks(itemLines, ctx));
  }

  return [{ type: "list", ordered, start: startNumber, loose, items }, i];
}

function isTableStart(lines: string[], i: number): boolean {
  const head = lines[i];
  const delim = lines[i + 1];
  if (!head || !delim || !head.includes("|") || !delim.includes("-")) return false;
  const cells = splitRow(delim);
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c)) && cells.length === splitRow(head).length;
}

/** Split a table row on unescaped pipes; escaped pipes stay escaped for the inline parser. */
function splitRow(line: string): string[] {
  let row = line.trim();
  if (row.startsWith("|")) row = row.slice(1);
  if (row.endsWith("|") && !row.endsWith("\\|")) row = row.slice(0, -1);
  const cells: string[] = [];
  let cell = "";
  for (let i = 0; i < row.length; i++) {
    if (row[i] === "\\" && row[i + 1] === "|") {
      cell += "\\|";
      i++;
    } else if (row[i] === "|") {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += row[i];
    }
  }
  cells.push(cell.trim());
  return cells;
}

function toAlign(cell: string): Align {
  const left = cell.startsWith(":");
  const right = cell.endsWith(":");
  return left && right ? "center" : right ? "right" : left ? "left" : null;
}

function uniqueSlug(text: string, ctx: ParseCtx): string {
  const base =
    text
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "section";
  const seen = ctx.slugs.get(base) ?? 0;
  ctx.slugs.set(base, seen + 1);
  return seen ? `${base}-${seen + 1}` : base;
}

/* ------------------------------------------------------------------ */
/* Inline model                                                        */
/* ------------------------------------------------------------------ */

type InlineNode =
  | { k: "text"; v: string }
  | { k: "br" }
  | { k: "code"; v: string }
  | { k: "strong" | "em"; c: InlineNode[] }
  | { k: "link"; href: string; title?: string; c: InlineNode[] };

const ASCII_PUNCT = /[!-/:-@[-`{-~]/;
const WORD_CHAR = /[\p{L}\p{N}]/u;

function parseInline(src: string): InlineNode[] {
  const out: InlineNode[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ k: "text", v: buf });
    buf = "";
  };

  let i = 0;
  while (i < src.length) {
    const ch = src[i];

    if (ch === "\\") {
      const next = src[i + 1];
      if (next === "\n") {
        flush();
        out.push({ k: "br" });
        i += 2;
        while (src[i] === " ") i++;
        continue;
      }
      if (next && ASCII_PUNCT.test(next)) {
        buf += next;
        i += 2;
        continue;
      }
      buf += ch;
      i++;
      continue;
    }

    if (ch === "\n") {
      // Two or more trailing spaces: hard break. Otherwise a soft break is a space.
      if (/ {2,}$/.test(buf)) {
        buf = buf.replace(/ +$/, "");
        flush();
        out.push({ k: "br" });
      } else {
        buf = `${buf.replace(/ +$/, "")} `;
      }
      i++;
      while (src[i] === " ") i++;
      continue;
    }

    if (ch === "`") {
      const span = matchCodeSpan(src, i);
      if (span) {
        flush();
        out.push({ k: "code", v: span.text });
        i = span.end;
        continue;
      }
      let n = 1;
      while (src[i + n] === "`") n++;
      buf += src.slice(i, i + n);
      i += n;
      continue;
    }

    if (ch === "<") {
      const auto = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/i.exec(src.slice(i));
      if (auto) {
        flush();
        out.push({ k: "link", href: auto[1], c: [{ k: "text", v: auto[1].replace(/^mailto:/i, "") }] });
        i += auto[0].length;
        continue;
      }
    }

    if (ch === "[") {
      const link = matchLink(src, i);
      if (link) {
        flush();
        const children = parseInline(link.text);
        out.push({
          k: "link",
          href: link.href,
          title: link.title,
          c: children.length ? children : [{ k: "text", v: link.href }],
        });
        i = link.end;
        continue;
      }
    }

    if (ch === "*" || ch === "_") {
      const em = matchEmphasis(src, i);
      if (em) {
        flush();
        out.push(em.node);
        i = em.end;
        continue;
      }
      let n = 1;
      while (src[i + n] === ch) n++;
      buf += src.slice(i, i + n);
      i += n;
      continue;
    }

    buf += ch;
    i++;
  }

  flush();
  return out;
}

function matchCodeSpan(src: string, start: number): { text: string; end: number } | null {
  let n = 0;
  while (src[start + n] === "`") n++;
  const fence = "`".repeat(n);
  let j = src.indexOf(fence, start + n);
  while (j !== -1) {
    // The closing run must have exactly the same length.
    if (src[j + n] !== "`" && src[j - 1] !== "`") {
      return { text: src.slice(start + n, j).replace(/\n/g, " "), end: j + n };
    }
    j = src.indexOf(fence, j + n);
  }
  return null;
}

function matchLink(
  src: string,
  start: number,
): { text: string; href: string; title?: string; end: number } | null {
  let depth = 0;
  let j = start;
  for (; j < src.length; j++) {
    const c = src[j];
    if (c === "\\") {
      j++;
      continue;
    }
    if (c === "[") depth++;
    else if (c === "]" && --depth === 0) break;
  }
  if (j >= src.length || src[j + 1] !== "(") return null;
  const text = src.slice(start + 1, j);

  let k = j + 2;
  const skipSpace = () => {
    while (src[k] === " " || src[k] === "\n") k++;
  };
  skipSpace();

  let href: string;
  if (src[k] === "<") {
    const close = src.indexOf(">", k);
    if (close === -1) return null;
    href = src.slice(k + 1, close);
    k = close + 1;
  } else {
    const from = k;
    let parens = 0;
    while (k < src.length) {
      const c = src[k];
      if (c === "\\") {
        k += 2;
        continue;
      }
      if (/\s/.test(c)) break;
      if (c === "(") parens++;
      else if (c === ")") {
        if (parens === 0) break;
        parens--;
      }
      k++;
    }
    href = src.slice(from, k);
  }
  skipSpace();

  let title: string | undefined;
  const quote = src[k];
  if (quote === '"' || quote === "'") {
    const close = src.indexOf(quote, k + 1);
    if (close === -1) return null;
    title = src.slice(k + 1, close);
    k = close + 1;
    skipSpace();
  }
  if (src[k] !== ")") return null;
  return { text, href: href.replace(/\\([!-/:-@[-`{-~])/g, "$1"), title, end: k + 1 };
}

/** Simplified CommonMark emphasis: left-flanking opener, right-flanking closer, no intraword `_`. */
function matchEmphasis(src: string, start: number): { node: InlineNode; end: number } | null {
  const ch = src[start];
  let run = 0;
  while (src[start + run] === ch) run++;
  const prev = start > 0 ? src[start - 1] : " ";
  const next = src[start + run];
  if (!next || /\s/.test(next)) return null;
  if (ch === "_" && WORD_CHAR.test(prev)) return null;

  const size = run >= 3 ? 3 : run;
  const delim = ch.repeat(size);

  for (let j = start + size + 1; j <= src.length - size; j++) {
    const c = src[j];
    if (c === "\\") {
      j++;
      continue;
    }
    if (c === "`") {
      const span = matchCodeSpan(src, j);
      if (span) j = span.end - 1;
      continue;
    }
    if (c === "[") {
      const link = matchLink(src, j);
      if (link) j = link.end - 1;
      continue;
    }
    if (c !== ch) continue;

    let closeRun = 0;
    while (src[j + closeRun] === ch) closeRun++;
    const before = src[j - 1];
    const after = src[j + closeRun];
    const rightFlanking = !/\s/.test(before);
    const okUnderscore = ch !== "_" || !after || !WORD_CHAR.test(after);

    if (closeRun === size && rightFlanking && okUnderscore) {
      const inner = parseInline(src.slice(start + size, j));
      const node: InlineNode =
        size === 1 ? { k: "em", c: inner } : size === 2 ? { k: "strong", c: inner } : { k: "strong", c: [{ k: "em", c: inner }] };
      return { node, end: j + size };
    }
    // A run of another length belongs to nested emphasis: skip it as a whole.
    j += closeRun - 1;
  }
  return null;
}

/** Plain text of an inline Markdown string (for ids, the table of contents and comparisons). */
export function plainText(md: string): string {
  const walk = (nodes: InlineNode[]): string =>
    nodes
      .map((n) => (n.k === "text" || n.k === "code" ? n.v : n.k === "br" ? " " : walk(n.c)))
      .join("");
  return walk(parseInline(md)).replace(/\s+/g, " ").trim();
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

/** Only these targets become links; anything else (javascript:, data:, …) stays plain text. */
function safeHref(href: string): { href: string; kind: "internal" | "hash" | "external" | "contact" } | null {
  const h = href.trim();
  if (/^https?:\/\//i.test(h)) return { href: h, kind: "external" };
  if (/^(mailto|tel):/i.test(h)) return { href: h, kind: "contact" };
  if (h.startsWith("/") && !h.startsWith("//")) return { href: h, kind: "internal" };
  if (h.startsWith("#")) return { href: h, kind: "hash" };
  return null;
}

const LINK_CLASS =
  "text-sky underline decoration-sky/40 underline-offset-[0.22em] transition-colors [overflow-wrap:anywhere] hover:text-white hover:decoration-sky";

function renderInline(nodes: InlineNode[]): ReactNode[] {
  return nodes.map((n, i) => {
    switch (n.k) {
      case "text":
        return n.v;
      case "br":
        return <br key={i} />;
      case "code":
        return (
          <code key={i} className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.9em] text-sand">
            {n.v}
          </code>
        );
      case "strong":
        return (
          <strong key={i} className="font-bold text-sand">
            {renderInline(n.c)}
          </strong>
        );
      case "em":
        return (
          <em key={i} className="italic">
            {renderInline(n.c)}
          </em>
        );
      case "link": {
        const target = safeHref(n.href);
        const children = renderInline(n.c);
        if (!target) return <span key={i}>{children}</span>;
        if (target.kind === "internal") {
          return (
            <Link key={i} href={target.href} title={n.title} className={LINK_CLASS}>
              {children}
            </Link>
          );
        }
        return (
          <a
            key={i}
            href={target.href}
            title={n.title}
            rel={target.kind === "external" ? "noopener noreferrer" : undefined}
            className={LINK_CLASS}
          >
            {children}
          </a>
        );
      }
    }
  });
}

const inline = (md: string) => renderInline(parseInline(md));

type RenderCtx = { shift: number; minLevel: number; depth: number; tight: boolean };

const HEADING_CLASS: Record<number, string> = {
  2: "mt-14 border-t border-sand/10 pt-10 text-2xl leading-tight tracking-[-0.015em] text-white text-balance first:border-t-0 first:pt-0",
  3: "mt-10 text-xl leading-snug tracking-[-0.01em] text-white/95 text-balance",
  4: "mt-8 text-[1.0625rem] font-bold leading-snug text-sand",
  5: "mt-6 font-bold text-sand/90",
  6: "mt-6 font-bold text-sand/80",
};

const alignClass = (align: Align | undefined) =>
  align === "center" ? "text-center" : align === "right" ? "text-right" : "";

function renderBlocks(blocks: MdBlock[], ctx: RenderCtx): ReactNode[] {
  return blocks.map((b, i) => renderBlock(b, i, ctx));
}

function renderBlock(b: MdBlock, key: number, ctx: RenderCtx): ReactNode {
  switch (b.type) {
    case "heading": {
      const level = Math.min(6, Math.max(ctx.minLevel, b.level + ctx.shift));
      const Tag = `h${level}` as "h2" | "h3" | "h4" | "h5" | "h6";
      return (
        <Tag key={key} id={b.id} className={HEADING_CLASS[level] ?? HEADING_CLASS[6]}>
          {inline(b.text)}
        </Tag>
      );
    }

    case "paragraph":
      // Paragraphs in a tight list item render inline (no extra spacing around the text).
      if (ctx.tight) return <span key={key}>{inline(b.text)}</span>;
      return (
        <p key={key} className="mt-5 text-pretty">
          {inline(b.text)}
        </p>
      );

    case "list": {
      const nested = ctx.depth > 0;
      const itemCtx: RenderCtx = { ...ctx, depth: ctx.depth + 1, tight: !b.loose };
      const items = b.items.map((children, i) => (
        <li key={i} className={b.loose ? "pl-1.5 [&>p:first-child]:mt-0" : "pl-1.5"}>
          {renderBlocks(children, itemCtx)}
        </li>
      ));
      const spacing = `${nested ? "mt-3" : "mt-5"} pl-6 ${b.loose ? "space-y-4" : "space-y-2.5"}`;
      return b.ordered ? (
        <ol
          key={key}
          start={b.start !== 1 ? b.start : undefined}
          className={`${spacing} list-decimal marker:font-bold marker:text-sky`}
        >
          {items}
        </ol>
      ) : (
        <ul key={key} className={`${spacing} ${nested ? "list-[circle]" : "list-disc"} marker:text-sky/80`}>
          {items}
        </ul>
      );
    }

    case "table":
      return (
        // Scrolls on its own at 360px instead of widening the page; focusable for keyboard scrolling.
        // Narrower than the table (container query on the region, < 40rem): a fade sticks to the right
        // edge, so the cut-off column reads as "more to the right" (the sky glow from LegalPage alone
        // was too faint). The table gets 2.5rem more room, all of it as right padding in the last
        // column, so at the end of the scroll the fade lies on that padding and no text is faded.
        // Decorative, no JS, no layout shift.
        <div
          key={key}
          role="region"
          aria-label={b.label}
          tabIndex={0}
          className="@container mt-6 flex overflow-x-auto rounded-2xl border border-sand/15 bg-white/[0.02]"
        >
          <table className="w-full min-w-[40rem] shrink-0 border-collapse text-left text-[0.9375rem] leading-relaxed @max-[40rem]:min-w-[42.5rem] @max-[40rem]:[&_tr>:last-child]:pr-14">
            <thead>
              <tr className="bg-white/[0.04]">
                {b.head.map((cell, c) => (
                  <th
                    key={c}
                    scope="col"
                    className={`border-b border-sand/15 px-4 py-3 align-bottom font-bold text-white [&_strong]:text-inherit ${alignClass(b.align[c])}`}
                  >
                    {inline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r} className="border-t border-sand/15 first:border-t-0">
                  {row.map((cell, c) => (
                    <td key={c} className={`px-4 py-3 align-top ${alignClass(b.align[c])}`.trimEnd()}>
                      {inline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <span
            aria-hidden="true"
            className="pointer-events-none sticky right-0 -ml-10 hidden w-10 shrink-0 bg-linear-to-l from-[color-mix(in_srgb,var(--color-night)_98%,white)] from-15% to-transparent @max-[40rem]:block"
          />
        </div>
      );

    case "blockquote":
      return (
        <blockquote key={key} className="mt-6 border-l-2 border-sky/40 pl-5 text-sand/80 [&>:first-child]:mt-0">
          {renderBlocks(b.children, { ...ctx, tight: false })}
        </blockquote>
      );

    case "code":
      return (
        <pre
          key={key}
          tabIndex={0}
          className="mt-6 overflow-x-auto rounded-2xl border border-sand/15 bg-white/[0.03] p-5 font-mono text-sm leading-relaxed text-sand"
        >
          <code>{b.text}</code>
        </pre>
      );

    case "hr":
      return <hr key={key} className="hairline my-12 border-0" />;
  }
}

/** Heading level shift so the highest heading in `blocks` renders as `baseLevel` (h2 under the page's h1). */
function levelShift(blocks: MdBlock[], baseLevel: number): number {
  const levels = blocks.filter((b): b is MdHeading => b.type === "heading").map((b) => b.level);
  return levels.length ? baseLevel - Math.min(...levels) : 0;
}

export type OutlineItem = { id: string; text: string; level: number };

/** Top-level headings with the levels they render at (for a table of contents). */
export function outline(blocks: MdBlock[], baseLevel = 2): OutlineItem[] {
  const shift = levelShift(blocks, baseLevel);
  return blocks
    .filter((b): b is MdHeading => b.type === "heading")
    .map((b) => ({ id: b.id, text: plainText(b.text), level: Math.min(6, Math.max(baseLevel, b.level + shift)) }));
}

type MarkdownProps = {
  blocks: MdBlock[];
  /** Level the highest heading renders at (the page itself owns the h1). */
  baseLevel?: number;
  className?: string;
};

/** Long-form reading styles for dark backgrounds. Long words and URLs wrap (no overflow at 360px). */
export function Markdown({ blocks, baseLevel = 2, className = "" }: MarkdownProps) {
  const ctx: RenderCtx = { shift: levelShift(blocks, baseLevel), minLevel: baseLevel, depth: 0, tight: false };
  return (
    <div
      className={`max-w-3xl break-words text-base leading-[1.75] text-sand/85 sm:text-[1.0625rem] [&>:first-child]:mt-0 ${className}`}
    >
      {renderBlocks(blocks, ctx)}
    </div>
  );
}
