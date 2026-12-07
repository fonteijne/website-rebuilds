/**
 * Shared server helpers for the form routes (/api/demo, /api/contact).
 * Server-only: import this from route handlers, never from a client component
 * (it reads RESEND_API_KEY from process.env).
 *
 * Mail goes out through Resend's REST API (no SDK dependency; pattern from
 * amaezin-design/src/app/api/contact/route.ts, hardened).
 *
 * Env (only in Vercel, never in the repo):
 *   RESEND_API_KEY  required to send
 *   CONTACT_TO      recipient(s), comma separated
 *   CONTACT_FROM    verified sender, e.g. "iO Bonzai website <website@…>"
 * Without RESEND_API_KEY or CONTACT_TO the routes answer 501 { error: "not_configured" }
 * and the client falls back to the phone number.
 */

/** Max request body in bytes (the largest form is ~4 KB of text). */
export const MAX_BODY = 10_000;
/** Faster than this from first render to submit = a bot (humans need longer, even with autofill). */
export const MIN_FILL_MS = 2_000;
/** Pragmatic email check; the client form uses the same rule. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MAX_EMAIL = 254;

/* ------------------------------------------------------------------ */
/* Sanitising                                                          */
/* ------------------------------------------------------------------ */

const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]!);

/**
 * Normalise a string field: trim and cap the length. Single-line fields lose CR/LF/tabs
 * (no header injection via the subject); multiline fields keep \n only. Control
 * characters are always stripped. Non-strings become "".
 */
export function text(v: unknown, max: number, multiline = false): string {
  if (typeof v !== "string") return "";
  let s = v.replace(/\r\n?/g, "\n");
  s = multiline ? s.replace(/\t/g, " ") : s.replace(/[\n\t]+/g, " ");
  s = s.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "");
  return s.trim().slice(0, max);
}

/** JSON response that is never cached. */
export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/* ------------------------------------------------------------------ */
/* Request guards                                                      */
/* ------------------------------------------------------------------ */

/**
 * Same-origin check. Browsers always send Origin on a fetch() POST (also under
 * `Referrer-Policy: no-referrer`, because fetch runs in "cors" mode) and modern ones
 * add Sec-Fetch-Site. Requests without either (curl, server-to-server) pass here and
 * still face the honeypot and fill-time checks. Origin "null" (sandboxed frames,
 * form posts under no-referrer) is rejected: our own forms never send it.
 */
export function isSameOrigin(req: Request): boolean {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;

  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false; // "null" or garbage
  }
}

/** Read the body as text, aborting as soon as it exceeds `max` bytes (no unbounded buffering). */
async function readCapped(req: Request, max: number): Promise<string | null> {
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > max) return null;
  if (!req.body) return "";

  const reader = req.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let out = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel().catch(() => {});
      return null;
    }
    out += decoder.decode(value, { stream: true });
  }
  return out + decoder.decode();
}

export type Fields = Record<string, unknown>;
export type Preflight = { ok: true; body: Fields } | { ok: false; response: Response };

/**
 * Everything a form route checks before looking at the fields:
 * same origin (403), JSON content type (415), size cap (413), valid JSON object (400),
 * and the bot checks. A bot gets a fake 200 so it learns nothing.
 */
export async function preflight(req: Request, maxBytes = MAX_BODY): Promise<Preflight> {
  if (!isSameOrigin(req)) return { ok: false, response: json({ error: "forbidden" }, 403) };

  const type = req.headers.get("content-type") ?? "";
  if (!type.toLowerCase().includes("application/json")) {
    return { ok: false, response: json({ error: "unsupported_media_type" }, 415) };
  }

  const raw = await readCapped(req, maxBytes);
  if (raw === null) return { ok: false, response: json({ error: "too_large" }, 413) };

  let body: Fields;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("shape");
    body = parsed as Fields;
  } catch {
    return { ok: false, response: json({ error: "invalid_json" }, 400) };
  }

  if (isLikelyBot(body)) return { ok: false, response: json({ ok: true }) };
  return { ok: true, body };
}

/** Honeypot filled in, or submitted faster than a human can (or without the timer at all). */
export function isLikelyBot(body: Fields): boolean {
  if (text(body.website, 200)) return true;
  const elapsed = Number(body.elapsed);
  return !(Number.isFinite(elapsed) && elapsed >= MIN_FILL_MS);
}

export const isEmail = (s: string) => s.length <= MAX_EMAIL && EMAIL_RE.test(s);

/* ------------------------------------------------------------------ */
/* Composing + sending                                                 */
/* ------------------------------------------------------------------ */

export type Row = readonly [label: string, value: string];

/** Minimal, escaped HTML + plain-text body: a heading, a label/value table and an optional message. */
export function composeEmail(heading: string, rows: readonly Row[], message = ""): { html: string; text: string } {
  const cell = "padding:6px 16px 6px 0;vertical-align:top;font:14px/1.5 system-ui,sans-serif";
  const html =
    `<h2 style="font:600 18px/1.3 system-ui,sans-serif;margin:0 0 12px">${escapeHtml(heading)}</h2>` +
    `<table role="presentation" cellpadding="0" cellspacing="0">${rows
      .map(
        ([k, v]) =>
          `<tr><td style="${cell};color:#555"><strong>${escapeHtml(k)}</strong></td><td style="${cell}">${escapeHtml(v || "-")}</td></tr>`,
      )
      .join("")}</table>` +
    (message
      ? `<p style="font:14px/1.6 system-ui,sans-serif;margin:16px 0 0;white-space:pre-wrap">${escapeHtml(message).replace(/\n/g, "<br/>")}</p>`
      : "");
  const plain =
    `${heading}\n\n` + rows.map(([k, v]) => `${k}: ${v || "-"}`).join("\n") + (message ? `\n\n${message}` : "");
  return { html, text: plain };
}

type MailConfig = { key: string; to: string[]; from: string };

/** Resend settings from the environment, or null when the form isn't connected yet. */
export function mailConfig(): MailConfig | null {
  const key = process.env.RESEND_API_KEY?.trim();
  const to = (process.env.CONTACT_TO ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!key || !to.length) return null;
  const from = process.env.CONTACT_FROM?.trim() || "iO Bonzai website <onboarding@resend.dev>";
  return { key, to, from };
}

export type SendResult =
  | { ok: true; id: string | null }
  | { ok: false; reason: "not_configured" | "timeout" | "send_failed"; status?: number };

/** Send one email through Resend (8 s timeout). Never throws. */
export async function sendViaResend(
  subject: string,
  html: string,
  plain: string,
  replyTo?: string,
  tag = "form",
): Promise<SendResult> {
  const config = mailConfig();
  if (!config) return { ok: false, reason: "not_configured" };

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${config.key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: config.from,
        to: config.to,
        subject: text(subject, 200),
        html,
        text: plain,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!res.ok) {
      // Resend's error body describes the problem (domain, key); it holds no form data.
      console.error(`[${tag}] resend`, res.status, (await res.text().catch(() => "")).slice(0, 500));
      return { ok: false, reason: "send_failed", status: res.status };
    }
    const data = (await res.json().catch(() => null)) as { id?: unknown } | null;
    return { ok: true, id: typeof data?.id === "string" ? data.id : null };
  } catch (err) {
    const timeout = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
    console.error(`[${tag}] resend`, timeout ? "timeout" : err);
    return { ok: false, reason: timeout ? "timeout" : "send_failed" };
  }
}

/** Map a failed send to the HTTP answer the forms understand (501 = show the phone fallback). */
export function sendFailure(result: Extract<SendResult, { ok: false }>): Response {
  if (result.reason === "not_configured") return json({ error: "not_configured" }, 501);
  return json({ error: result.reason }, result.reason === "timeout" ? 504 : 502);
}
