"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { gsap, useGSAP, MQ, prefersReducedMotion } from "@/lib/gsap";
import Icon from "@/components/ui/Icon";
import { cta, demoForm, finalCta, formCopy, site } from "@/lib/content";

/*
 * Form kit shared by DemoForm and ContactForm: validation, submit engine, fields,
 * honeypot, alerts and the success/fallback panel.
 */

/** Same rule as the server (lib/mail.ts). */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type Rule = { required?: boolean; email?: boolean; max: number; select?: boolean };
export type Status = "idle" | "sending" | "success" | "fallback" | "error";

export function validateValue(value: string, rule: Rule, label: string): string | undefined {
  const v = value.trim();
  if (!v) return rule.required ? (rule.select ? formCopy.select(label) : formCopy.required(label)) : undefined;
  if (rule.email && !EMAIL_RE.test(v)) return formCopy.email;
  if (v.length > rule.max) return formCopy.tooLong(rule.max);
  return undefined;
}

const timeoutSignal = (ms: number) =>
  typeof AbortSignal !== "undefined" && "timeout" in AbortSignal ? AbortSignal.timeout(ms) : undefined;

/**
 * Inputs: 16px text (no iOS zoom), 48px+ high, dark fill, sky focus ring, red border when invalid.
 * Border at sand/40 keeps the field boundary ≥ 3:1 against the night card (WCAG 1.4.11).
 * Focus looks the same on invalid fields (sky border + ring, ≥ 3:1): a red ring was only 2.1:1, and a
 * failed submit moves focus into exactly that state. The red error text below still marks the field.
 */
export const inputClass =
  "block w-full min-h-12 rounded-xl border border-sand/40 bg-white/[0.04] px-4 py-3 text-base leading-normal text-sand " +
  "placeholder:text-sand/40 transition-[border-color,background-color] duration-200 hover:border-sand/60 " +
  "focus:border-sky/80 focus:bg-white/[0.06] focus:ring-2 focus:ring-sky/45 focus-visible:outline-none " +
  "aria-[invalid=true]:border-red-300/70 aria-[invalid=true]:focus:border-sky/80 sm:min-h-13";

export const labelClass = "mb-2 block text-[0.9375rem] font-bold leading-snug text-sand/90";

type EngineOptions<K extends string> = {
  endpoint: string;
  /** Validated text fields, in DOM order. */
  fields: readonly K[];
  /** Every named control in DOM order (incl. non-text ones like checkboxes), for focusing the first error. */
  order?: readonly string[];
  rules: Record<K, Rule>;
  labels: Record<K, string>;
  idPrefix?: string;
};

/**
 * Small form engine: controlled values, validation on blur (once a field was edited) and on
 * submit, live re-validation of fields that show an error, focus on the first invalid field,
 * honeypot + fill time in the payload, and the status machine
 * idle → sending → success | fallback (HTTP 501) | error. No state in animation loops.
 */
export function useFormEngine<K extends string>(opts: EngineOptions<K>) {
  const uid = useId();
  const prefix = opts.idPrefix ?? `f${uid.replace(/[^\w-]/g, "")}`;
  const [values, setValues] = useState(
    () => Object.fromEntries(opts.fields.map((f) => [f, ""])) as Record<K, string>,
  );
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [status, setStatus] = useState<Status>("idle");
  /** Text for the form's sr-only live region after a failed submit (see FormLiveRegion). */
  const [announce, setAnnounce] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const started = useRef(0);
  const sending = useRef(false);
  const dirty = useRef(new Set<string>());

  useEffect(() => {
    started.current = Date.now();
  }, []);

  const check = (name: K, value: string) => validateValue(value, opts.rules[name], opts.labels[name]);

  const focusFirst = (names: string[]) => {
    const first = (opts.order ?? opts.fields).find((n) => names.includes(n));
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  /**
   * Announce a failed submit: the field errors in DOM order, read out by the live region.
   * Needed when focus can't move (Enter in the already-focused invalid field announces nothing).
   * The generic server message gets its field label, so it isn't ambiguous out of context.
   * Live regions ignore an identical update, so a repeated identical failure toggles a trailing
   * no-break space to make screen readers read it again.
   */
  const announceErrors = (found: Record<string, string>) => {
    const order: readonly string[] = opts.order ?? opts.fields;
    const rank = (n: string) => (order.includes(n) ? order.indexOf(n) : order.length);
    const labels = opts.labels as Record<string, string | undefined>;
    const msg = Object.keys(found)
      .sort((a, b) => rank(a) - rank(b))
      .map((n) => {
        const label = labels[n]?.replace(/:\s*$/, ""); // "…a demo about:" → no double colon
        return found[n] === formCopy.invalid && label ? `${label}: ${found[n]}` : found[n];
      })
      .join(" ");
    setAnnounce((prev) => (prev === msg ? `${msg}\u00a0` : msg));
  };

  /**
   * The summary describes the last submit: once the user edits, it is stale, so empty the live region
   * (an empty update is not spoken; the next failed submit fills it again). For non-text controls
   * (DemoForm's interest checkboxes) too.
   */
  const clearAnnounce = () => {
    if (announce) setAnnounce("");
  };

  const idFor = (name: string) => `${prefix}-${name}`;
  const errorIdFor = (name: string) => `${prefix}-${name}-error`;

  /** Props for an input/select/textarea bound to `name`. */
  const bind = (name: K) => {
    const error = errors[name];
    return {
      id: idFor(name),
      name,
      value: values[name],
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const v = e.target.value;
        dirty.current.add(name);
        setValues((prev) => ({ ...prev, [name]: v }));
        clearAnnounce();
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: check(name, v) }));
      },
      onBlur: () => {
        if (!dirty.current.has(name) && !errors[name]) return;
        setErrors((prev) => ({ ...prev, [name]: check(name, values[name]) }));
      },
      "aria-invalid": error ? (true as const) : undefined,
      "aria-describedby": error ? errorIdFor(name) : undefined,
    };
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>, extra: Record<string, unknown> = {}) {
    e.preventDefault();
    if (sending.current) return;

    const found: Record<string, string> = {};
    for (const f of opts.fields) {
      const err = check(f, values[f]);
      if (err) found[f] = err;
    }
    if (Object.keys(found).length) {
      setErrors(found);
      setStatus("idle");
      announceErrors(found);
      focusFirst(Object.keys(found));
      return;
    }

    // Read the honeypot before the first await (currentTarget is gone afterwards).
    const website = String(new FormData(e.currentTarget).get("website") ?? "");
    const payload = {
      ...Object.fromEntries(opts.fields.map((f) => [f, values[f].trim()])),
      ...extra,
      website,
      elapsed: Date.now() - started.current,
      page: window.location.pathname,
    };

    sending.current = true;
    setErrors({});
    // Clear the error summary, or the live region would show it again after a send error.
    setAnnounce("");
    setStatus("sending");
    try {
      const res = await fetch(opts.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: timeoutSignal(15_000),
      });
      if (res.ok) return setStatus("success");
      if (res.status === 501) return setStatus("fallback");
      if (res.status === 422) {
        const data = (await res.json().catch(() => ({}))) as { fields?: unknown };
        const fields = Array.isArray(data.fields) ? data.fields.filter((f): f is string => typeof f === "string") : [];
        if (fields.length) {
          const next: Record<string, string> = {};
          for (const f of fields) {
            const local = f in opts.rules ? check(f as K, values[f as K] ?? "") : undefined;
            next[f] = local ?? formCopy.invalid;
          }
          setErrors(next);
          setStatus("idle");
          announceErrors(next);
          focusFirst(fields);
          return;
        }
      }
      setStatus("error");
    } catch {
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  return { prefix, values, errors, setErrors, status, announce, clearAnnounce, formRef, bind, onSubmit, idFor, errorIdFor };
}

/* ---------- presentational pieces ---------- */

/**
 * Always-mounted sr-only live region: "Sending…" while sending, the error summary after a
 * failed submit. Mounted with the form (empty), so the first update is announced.
 */
export function FormLiveRegion({ message }: { message: string }) {
  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {message}
    </p>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm leading-snug text-red-300">
      <svg viewBox="0 0 20 20" className="mt-px size-4 shrink-0" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10 5.8v5.2M10 13.9v.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span>{message}</span>
    </p>
  );
}

export function Field({
  id,
  label,
  optional,
  error,
  errorId,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  errorId: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClass}>
        {label}
        {/* A real space (not a margin): the accessible name reads "… question (optional)" and a wrapped
            "(optional)" starts flush left. */}
        {optional ? (
          <>
            {" "}
            <span className="font-normal text-sand/60">{formCopy.optional}</span>
          </>
        ) : null}
      </label>
      {children}
      <FieldError id={errorId} message={error} />
    </div>
  );
}

/** Spam trap: invisible to people and screen readers, never focusable. Bots fill it in. */
export function Honeypot({ prefix }: { prefix: string }) {
  return (
    <div aria-hidden="true" className="sr-only">
      <label htmlFor={`${prefix}-website`}>Website</label>
      <input id={`${prefix}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
    </div>
  );
}

/**
 * Keeps focus in the current field on mouse/touch press. Otherwise that field blurs on pointerdown, its
 * error renders and pushes the button down before pointerup: the click lands next to it and is lost.
 * onSubmit then validates every field, announces the errors and focuses the first invalid one.
 */
const keepFocus = (e: MouseEvent<HTMLButtonElement>) => e.preventDefault();

export function SubmitButton({ sending, label, sendingLabel }: { sending: boolean; label: string; sendingLabel: string }) {
  return (
    <button
      type="submit"
      onMouseDown={keepFocus}
      className="btn btn-primary w-full aria-disabled:cursor-progress"
      aria-busy={sending || undefined}
      aria-disabled={sending || undefined}
    >
      {sending ? (
        <>
          <svg viewBox="0 0 24 24" fill="none" className="size-5 animate-spin" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span>{sendingLabel}</span>
        </>
      ) : (
        <>
          <span>{label}</span>
          <Icon name="arrow" className="btn-arrow size-[1.1em]" strokeWidth={2} />
        </>
      )}
    </button>
  );
}

/**
 * Send error: message, retry (re-submits with the kept values) and the phone number.
 * It renders above the submit button and pushed that (focused) button out of view near the bottom
 * edge, so on mount it scrolls itself into view (nearest edge, instant under reduced motion) and
 * moves focus to "Try again". role=alert still announces it; the button also carries the message
 * as its description, in case the focus change cuts the alert short.
 */
export function FormAlert({ message }: { message: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const messageId = useId();

  useEffect(() => {
    // Only when focus is still in the form (or was lost when "Try again" unmounted while sending):
    // don't pull back a visitor who moved on during the request.
    const active = document.activeElement;
    const form = ref.current?.closest("form");
    if (active && active !== document.body && !form?.contains(active)) return;
    retryRef.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  return (
    <div ref={ref} role="alert" className="rounded-2xl border border-red-300/25 bg-red-400/[0.06] p-4 sm:p-5">
      <p className="flex items-start gap-2.5 text-[0.9375rem] leading-snug text-sand/90">
        <svg viewBox="0 0 20 20" className="mt-0.5 size-4 shrink-0 text-red-300" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
          <path d="M10 5.8v5.2M10 13.9v.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span id={messageId}>{message}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 pl-6.5">
        <button
          ref={retryRef}
          type="submit"
          onMouseDown={keepFocus}
          aria-describedby={messageId}
          className="link-arrow min-h-11"
        >
          {formCopy.retry}
        </button>
        <a href={site.phoneHref} className="link-arrow min-h-11">
          <Icon name="phone" className="size-4" />
          {site.phone}
        </a>
      </div>
    </div>
  );
}

/** Big tap target for the phone number (fallback when the form isn't connected). */
export function PhoneCta() {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.14em] text-sky">{cta.expert.label}</p>
      <a href={site.phoneHref} className="btn btn-primary mt-3 w-full text-lg sm:w-auto sm:text-xl">
        <Icon name="phone" className="size-5" />
        <span>{site.phone}</span>
      </a>
    </div>
  );
}

/**
 * Replaces the form after sending (success) or when it isn't connected (fallback).
 * role=status + focus on the heading, so keyboard and screen-reader users land on the result.
 * Motion: badge pops, check mark draws, items rise (opacity/transform only); none with reduced motion.
 */
export function ResultPanel({
  icon,
  title,
  lead,
  children,
  headingAs: Heading = "h3",
}: {
  icon: "check" | "phone";
  title?: string;
  lead: string;
  children?: ReactNode;
  /** h3 inside a card/section with its own h2 (default); h2 when the form sits right under the page h1. */
  headingAs?: "h2" | "h3";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const headingId = useId(); // stable id for the focused result heading (html scroll-padding-top keeps it clear of the header)

  useEffect(() => {
    (headingRef.current ?? leadRef.current)?.focus();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // opacity (not autoAlpha): the focused heading must never be visibility:hidden.
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-result-badge]", { scale: 0.6, opacity: 0, duration: 0.6, ease: "back.out(1.7)" });
        if (icon === "check") tl.from("[data-result-draw]", { drawSVG: "0%", duration: 0.45, ease: "power2.inOut" }, "-=0.2");
        tl.from("[data-result-item]", { opacity: 0, y: 14, duration: 0.65, stagger: 0.07 }, "-=0.3");
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="status" className="relative isolate">
      <div data-result-badge className="relative grid size-14 place-items-center rounded-full bg-cobalt text-white ring-1 ring-white/25">
        <span aria-hidden="true" className="glow-cobalt pointer-events-none absolute -inset-8 -z-10 rounded-full" />
        {icon === "check" ? (
          <svg viewBox="0 0 24 24" fill="none" className="size-7" aria-hidden="true">
            <path data-result-draw d="m6.5 12.5 3.6 3.6L17.5 8.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <Icon name="phone" className="size-6" />
        )}
      </div>
      {title ? (
        <Heading
          ref={headingRef}
          id={headingId}
          tabIndex={-1}
          data-result-item
          className="text-h3 text-gradient mt-6 text-balance focus:outline-none"
        >
          {title}
        </Heading>
      ) : null}
      <p
        ref={leadRef}
        tabIndex={title ? undefined : -1}
        data-result-item
        className={`${title ? "mt-3" : "mt-6"} text-lead text-pretty text-sand/80 focus:outline-none`}
      >
        {lead}
      </p>
      {children ? (
        <div data-result-item className="mt-8">
          {children}
        </div>
      ) : null}
    </div>
  );
}
