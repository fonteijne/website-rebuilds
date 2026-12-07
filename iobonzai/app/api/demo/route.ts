import { demoForm } from "@/lib/content";
import { composeEmail, isEmail, json, preflight, sendFailure, sendViaResend, text, type Row } from "@/lib/mail";

/**
 * Demo request → email via Resend (see lib/mail.ts for env vars and the shared guards:
 * same-origin, JSON + size cap, honeypot `website`, minimum fill time `elapsed`).
 *
 * Responses the form understands:
 *   200 { ok: true }                         sent (or silently dropped bot)
 *   422 { error: "invalid", fields: [...] }  field names to highlight
 *   501 { error: "not_configured" }          no RESEND_API_KEY/CONTACT_TO → phone fallback
 *   502/504                                  send failed / timed out → retry message
 */

const COUNTRIES = new Set<string>(demoForm.countries);
const INTERESTS = new Map<string, string>(demoForm.interests.map((i) => [i.value, i.label]));

export async function POST(req: Request) {
  const pre = await preflight(req);
  if (!pre.ok) return pre.response;
  const { body } = pre;

  // Read with a little headroom so over-long values fail validation instead of being cut silently.
  const firstName = text(body.firstName, 200);
  const lastName = text(body.lastName, 200);
  const email = text(body.email, 400);
  const country = text(body.country, 100);
  const message = text(body.message, 4_500, true);
  const page = text(body.page, 200);

  const rawInterests = body.interests ?? [];
  const interestsOk =
    Array.isArray(rawInterests) &&
    rawInterests.length <= INTERESTS.size &&
    rawInterests.every((v) => typeof v === "string" && INTERESTS.has(v));
  const picked = interestsOk ? [...new Set(rawInterests as string[])] : [];

  const invalid: string[] = [];
  if (!firstName || firstName.length > 80) invalid.push("firstName");
  if (!lastName || lastName.length > 80) invalid.push("lastName");
  if (!isEmail(email)) invalid.push("email");
  if (!COUNTRIES.has(country)) invalid.push("country");
  if (!interestsOk) invalid.push("interests");
  if (message.length > 4_000) invalid.push("message");
  if (invalid.length) return json({ error: "invalid", fields: invalid }, 422);

  const rows: Row[] = [
    ["First name", firstName],
    ["Last name", lastName],
    ["Email", email],
    ["Country", country],
    ["Interested in", picked.map((v) => INTERESTS.get(v)!).join(", ")],
    ["Page", page],
  ];
  const { html, text: plain } = composeEmail("New demo request", rows, message);

  const result = await sendViaResend(
    `Demo request: ${firstName} ${lastName} (${country})`,
    html,
    plain,
    email,
    "demo",
  );
  if (!result.ok) return sendFailure(result);
  return json({ ok: true });
}
