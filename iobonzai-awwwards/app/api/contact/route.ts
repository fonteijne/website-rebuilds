import { composeEmail, isEmail, json, preflight, sendFailure, sendViaResend, text, type Row } from "@/lib/mail";

/**
 * Contact message → email via Resend (see lib/mail.ts for env vars and the shared guards:
 * same-origin, JSON + size cap, honeypot `website`, minimum fill time `elapsed`).
 *
 * Responses: 200 { ok } · 422 { error: "invalid", fields } · 501 { error: "not_configured" }
 * (phone fallback in the form) · 502/504 send failed / timed out.
 */
export async function POST(req: Request) {
  const pre = await preflight(req);
  if (!pre.ok) return pre.response;
  const { body } = pre;

  // Read with a little headroom so over-long values fail validation instead of being cut silently.
  const firstName = text(body.firstName, 200);
  const lastName = text(body.lastName, 200);
  const email = text(body.email, 400);
  const message = text(body.message, 4_500, true);
  const page = text(body.page, 200);

  const invalid: string[] = [];
  if (!firstName || firstName.length > 80) invalid.push("firstName");
  if (!lastName || lastName.length > 80) invalid.push("lastName");
  if (!isEmail(email)) invalid.push("email");
  if (!message || message.length > 4_000) invalid.push("message");
  if (invalid.length) return json({ error: "invalid", fields: invalid }, 422);

  const rows: Row[] = [
    ["First name", firstName],
    ["Last name", lastName],
    ["Email", email],
    ["Page", page],
  ];
  const { html, text: plain } = composeEmail("New contact message", rows, message);

  const result = await sendViaResend(`Contact message: ${firstName} ${lastName}`, html, plain, email, "contact");
  if (!result.ok) return sendFailure(result);
  return json({ ok: true });
}
