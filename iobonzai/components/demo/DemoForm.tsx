"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { interests, site } from "@/lib/content";

type Status = "idle" | "sending" | "sent" | "fallback" | "error";

const field =
  "w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-base text-sand outline-none transition-colors placeholder:text-sand/40 focus:border-sky aria-[invalid=true]:border-red-400";
const label = "mb-2 block text-sm font-semibold text-sand/80";

/**
 * Demo-formulier → POST /api/demo (Resend). Patroon van amaezin-design ContactForm, uitgebreid met:
 * - honeypot (`website`) + invultijd (`elapsed`) tegen spam;
 * - veldfouten van de server (422) met aria-invalid;
 * - 501 (geen RESEND_API_KEY): mailto-fallback als site.salesEmail bestaat, anders bel-/later-melding;
 * - focus naar de bevestiging na verzenden.
 * Inputs ≥16px (geen iOS-zoom), knoppen ≥44px.
 */
export default function DemoForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [invalid, setInvalid] = useState<string[]>([]);
  const started = useRef(0);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  useEffect(() => {
    if (status === "sent" || status === "fallback") done.current?.focus();
  }, [status]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      company: String(fd.get("company") ?? ""),
      role: String(fd.get("role") ?? ""),
      message: String(fd.get("message") ?? ""),
      interests: fd.getAll("interests").map(String),
      website: String(fd.get("website") ?? ""),
      elapsed: Date.now() - started.current,
    };
    setStatus("sending");
    setInvalid([]);

    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setStatus("sent");
        form.reset();
        return;
      }
      if (res.status === 422) {
        const body = (await res.json().catch(() => ({}))) as { fields?: string[] };
        setInvalid(body.fields ?? []);
        setStatus("error");
        return;
      }
      if (res.status === 501) {
        if (site.salesEmail) {
          const lines = [payload.message, "", `${payload.name} — ${payload.company}`, payload.email];
          window.location.href = `mailto:${site.salesEmail}?subject=${encodeURIComponent(
            "Demo request via iobonzai.com",
          )}&body=${encodeURIComponent(lines.join("\n"))}`;
        }
        setStatus("fallback");
        return;
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent" || status === "fallback") {
    return (
      <div ref={done} tabIndex={-1} role="status" className="rounded-3xl bg-cobalt p-8 text-white outline-none md:p-12">
        <p className="text-2xl font-bold md:text-3xl">
          {status === "sent" ? "Thanks, your request is in." : "Almost there."}
        </p>
        <p className="mt-3 text-lg text-white/85">
          {status === "sent" ? (
            "We'll get back to you to schedule your demo."
          ) : (
            <>
              {site.salesEmail ? "Your mail app should open with your request. " : ""}
              Prefer to talk now? Call{" "}
              <a className="underline" href={site.phoneHref}>
                {site.phone}
              </a>
              .
            </>
          )}
        </p>
      </div>
    );
  }

  const err = (name: string) => (invalid.includes(name) ? { "aria-invalid": true as const } : {});

  return (
    <form onSubmit={onSubmit} className="grid gap-5" aria-describedby="demo-form-note">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="df-name" className={label}>Full name</label>
          <input id="df-name" name="name" required minLength={2} autoComplete="name" className={field} {...err("name")} />
        </div>
        <div>
          <label htmlFor="df-email" className={label}>Work email</label>
          <input id="df-email" name="email" type="email" required autoComplete="email" inputMode="email" className={field} {...err("email")} />
        </div>
        <div>
          <label htmlFor="df-company" className={label}>Company</label>
          <input id="df-company" name="company" required minLength={2} autoComplete="organization" className={field} {...err("company")} />
        </div>
        <div>
          <label htmlFor="df-role" className={label}>Role (optional)</label>
          <input id="df-role" name="role" autoComplete="organization-title" className={field} />
        </div>
      </div>

      <fieldset>
        <legend className={label}>Interested in</legend>
        <div className="flex flex-wrap gap-2">
          {interests.map((i) => (
            <label
              key={i.value}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/15 px-4 has-[:checked]:border-sky has-[:checked]:bg-sky/10"
            >
              <input type="checkbox" name="interests" value={i.value} className="size-4 accent-sky" />
              <span className="text-sm font-semibold">{i.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="df-message" className={label}>What would you like to see? (optional)</label>
        <textarea id="df-message" name="message" rows={4} className={`${field} resize-y`} data-lenis-prevent />
      </div>

      {/* Honeypot: onzichtbaar voor mensen en screenreaders. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="df-website">Website</label>
        <input id="df-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-cobalt px-8 font-bold text-white transition-transform active:scale-95 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Book a demo"}
          <span aria-hidden="true">→</span>
        </button>
        <p id="demo-form-note" aria-live="polite" className="text-sm text-sand/60">
          {status === "error" ? (
            <span className="text-red-300">
              {invalid.length ? "Please check the highlighted fields." : "Something went wrong. Please try again or call "}
              {!invalid.length && <a className="underline" href={site.phoneHref}>{site.phone}</a>}
            </span>
          ) : (
            "30-minute conversation, no commitment."
          )}
        </p>
      </div>
    </form>
  );
}
