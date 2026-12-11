"use client";

/*
 * Form kit shared by DemoForm and ContactForm (site 1's engine, restyled for "In Register",
 * SPEC §4.14): validation, submit engine, fields, honeypot, alerts and the success/fallback panel.
 *
 * The logic is site 1's, unchanged: useFormEngine (controlled values, blur/submit validation, the
 * pointer-press hold on blur errors), honeypot + fill time + page in the payload, the 15 s timeout,
 * the status machine idle → sending → success | fallback (HTTP 501, phone) | error (retry), the
 * aria-live error summary and focus on the first invalid field.
 *
 * Look (the form always sits on a paper card, data-surface="paper"): white inputs with a 1px mauve
 * border (5.69:1 on white), radius 0, 48 px, 16 px text; focus = 2px var(--focus) (cobalt) outline
 * with a 2px offset; errors in `error` (#a4161a) with an icon and text; a full-width pill submit with
 * a Magnet at ≥1024. Hover/state changes are instant (only transform and opacity ever animate).
 * The result check is drawn with pathLength="1" + a strokeDashoffset tween (gsap core, no DrawSVG).
 */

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
import type Lenis from "lenis";
import { useLazyGSAP, MQ, durScale, motionAllowed } from "@/lib/motion";
import { useLenis } from "@/components/providers/SmoothScroll";
import Icon from "@/components/ui/Icon";
import { BtnInner, btnClass } from "@/components/ui/Button";
import Magnet from "@/components/fx/Magnet";
import { cta, formCopy, site } from "@/lib/content";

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
 * Inputs without a text colour (the select switches between night and its mauve placeholder colour).
 * 16px text (no iOS zoom), min 48 px, white fill, radius 0. The 1px mauve border is the field
 * boundary: 5.69:1 on white, 4.66:1 against the sand card (WCAG 1.4.11). Hover darkens it to night.
 * Focus: 2px var(--focus) outline (cobalt inside the paper card) with a 2px offset, the same on
 * invalid fields (the error colour stays on the border; the error text with its icon marks the field).
 */
export const inputBaseClass =
  "block w-full min-h-12 rounded-none border border-mauve bg-white px-4 py-2.75 text-base leading-normal " +
  "placeholder:text-mauve hover:border-night focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-(--focus) aria-[invalid=true]:border-error aria-[invalid=true]:hover:border-error";

/** inputBaseClass + night text: text inputs and the textarea. */
export const inputClass = `${inputBaseClass} text-night`;

/** Labels and the interests legend: Manrope 600, 0.9375rem, night. */
export const labelClass = "mb-2 block text-[0.9375rem] font-semibold leading-snug text-night";

/** "(optional)" after a label. */
export const optionalClass = "font-normal text-slate";

/** A link inside running text on the paper card (privacy line): cobalt, underlined. */
export const inlineLinkClass =
  "font-semibold text-cobalt underline decoration-1 underline-offset-4 hover:decoration-2";

/** A standalone action link (retry, phone, mail): 44 px target, cobalt, underlined. */
export const actionLinkClass =
  "inline-flex min-h-11 items-center gap-2 font-semibold text-cobalt underline decoration-1 underline-offset-4 hover:decoration-2";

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
  /** A mouse/touch/pen press is in progress (pointerdown until its click): blur validation waits. */
  const pressing = useRef(false);
  /** Blur validations held back during a press: field → value at blur. */
  const heldBlur = useRef(new Map<K, string>());

  useEffect(() => {
    started.current = Date.now();
  }, []);

  const check = (name: K, value: string) => validateValue(value, opts.rules[name], opts.labels[name]);

  /**
   * Blur validation waits until a pointer press has ended. A press blurs the focused field (on
   * mousedown, or for a tap right before its click); showing its error at that moment pushes
   * everything below it down before the release, so the click on a pill, a checkbox or a link
   * (anywhere below the form too: footer links) landed next to it and was lost. The held errors
   * show right after the click. Keyboard blur (Tab) still validates at once. Passive listeners on
   * document, no state per event.
   */
  useEffect(() => {
    let timer = 0;
    const flush = () => {
      const held = [...heldBlur.current];
      heldBlur.current.clear();
      if (held.length) setErrors((prev) => ({ ...prev, ...Object.fromEntries(held.map(([n, v]) => [n, check(n, v)])) }));
    };
    const end = () => {
      if (!pressing.current) return;
      pressing.current = false;
      window.clearTimeout(timer);
      // After the click's own handlers (a pill toggles, a link navigates), then show the errors.
      timer = window.setTimeout(flush, 0);
    };
    const down = (e: PointerEvent) => {
      // Except on a <select>: it opens its list on press, and the list would not follow a later shift.
      if (e.target instanceof Element && e.target.closest("select")) return;
      window.clearTimeout(timer);
      pressing.current = true;
    };
    // A tap's mousedown/blur/click come after pointerup: wait for the click, or give up after 600 ms
    // (long press, drag, no click).
    const up = () => {
      if (!pressing.current) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(end, 600);
    };
    const listen = { capture: true, passive: true } as const;
    document.addEventListener("pointerdown", down, listen);
    document.addEventListener("pointerup", up, listen);
    document.addEventListener("pointercancel", end, listen);
    document.addEventListener("click", end, listen);
    // A key ends it too (a press whose release never arrived must not hold back Tab's validation).
    document.addEventListener("keydown", end, listen);
    return () => {
      document.removeEventListener("pointerdown", down, listen);
      document.removeEventListener("pointerup", up, listen);
      document.removeEventListener("pointercancel", end, listen);
      document.removeEventListener("click", end, listen);
      document.removeEventListener("keydown", end, listen);
      window.clearTimeout(timer);
    };
    // Mount only: `check` reads the static rules/labels passed in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        // During a mouse/touch press: shown after its click (see the press effect above).
        if (pressing.current) {
          heldBlur.current.set(name, values[name]);
          return;
        }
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

/** The error mark (circle + "!"), always next to error text: never colour alone. */
function ErrorIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`shrink-0 ${className}`} fill="none" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 5.8v5.2M10 13.9v.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Field error: icon + text in `error` (#a4161a, 6.35:1 on sand), linked by aria-describedby. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm font-medium leading-snug text-error">
      <ErrorIcon className="mt-px size-4" />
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
        {/* A real space (not a margin), in the same text node as the label: Chrome drops a separate
            whitespace-only node from the accessible name ("…question(optional)"). A wrapped
            "(optional)" starts flush left. */}
        {optional ? `${label} ` : label}
        {optional ? <span className={optionalClass}>{formCopy.optional}</span> : null}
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

/**
 * Full-width pill submit (.btn-primary, 52 px: cobalt on the paper card) with the CSS text roll and
 * arrow nudge. Magnet at ≥1024 only: below that the inline transform it writes is overridden, so the
 * full-width button never drifts. padding 40 / strength 14 keep the pull of a ~600 px wide button
 * within the 24 px travel cap (SPEC §2.6); Magnet itself only runs on a fine pointer with motion.
 */
export function SubmitButton({ sending, label, sendingLabel }: { sending: boolean; label: string; sendingLabel: string }) {
  return (
    <Magnet padding={40} strength={14} className="w-full align-top max-lg:[&>div]:transform-none!">
      <button
        type="submit"
        onMouseDown={keepFocus}
        className={btnClass("primary", "lg", "w-full aria-disabled:cursor-progress")}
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
          <BtnInner icon="arrow">{label}</BtnInner>
        )}
      </button>
    </Magnet>
  );
}

/**
 * Bring `el` fully into view at the nearest edge, like scrollIntoView({ block: "nearest" }) below the
 * sticky header (html scroll-padding-top), but never pushing its top under the header when it is
 * taller than the viewport. Through Lenis when it runs: a native smooth scroll was cut short ~200 ms
 * in by the ScrollTrigger.refresh that follows the layout change (SmoothScroll's ResizeObserver).
 * No Lenis (reduced motion): instant.
 */
function revealNearest(el: HTMLElement, lenis: Lenis | null) {
  const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const bottom = window.innerHeight - 16;
  const r = el.getBoundingClientRect();
  const delta = r.top < top ? r.top - top : r.bottom > bottom ? Math.min(r.bottom - bottom, r.top - top) : 0;
  if (Math.abs(delta) < 1) return;
  if (lenis) {
    lenis.resize(); // the layout just changed: sync its scroll limit and position first
    lenis.scrollTo(lenis.animatedScroll + delta);
  } else {
    window.scrollBy({ top: delta, behavior: "instant" });
  }
}

/**
 * Send error: message, retry (re-submits with the kept values) and the phone number.
 * It renders above the submit button and pushed that (focused) button out of view near the bottom
 * edge, so on mount it scrolls itself into view (revealNearest) and moves focus to "Try again".
 * role=alert still announces it; the button also carries the message as its description, in case
 * the focus change cuts the alert short.
 */
export function FormAlert({ message }: { message: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  const messageId = useId();
  const lenis = useLenis();

  useEffect(() => {
    const el = ref.current;
    const form = el?.closest("form");
    if (!el || !form) return;
    // Only when focus is still in the form (or was lost when "Try again" unmounted while sending)
    // and the form is still on screen: don't pull back a visitor who moved on during the request
    // (role=alert still announces it), and never put focus on an off-screen "Try again".
    const active = document.activeElement;
    if (active && active !== document.body && !form.contains(active)) return;
    const box = form.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= window.innerHeight) return;
    retryRef.current?.focus({ preventScroll: true });
    revealNearest(el, lenis);
    // Mount only (Lenis is created once, before any submit).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} role="alert" className="border border-error bg-white p-4 sm:p-5">
      <p className="flex items-start gap-2.5 text-[0.9375rem] font-medium leading-snug text-night">
        <ErrorIcon className="mt-0.5 size-4 text-error" />
        <span id={messageId}>{message}</span>
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 pl-6.5">
        <button
          ref={retryRef}
          type="submit"
          onMouseDown={keepFocus}
          aria-describedby={messageId}
          className={`${actionLinkClass} cursor-pointer`}
        >
          {formCopy.retry}
        </button>
        <a href={site.phoneHref} className={`${actionLinkClass} tabular whitespace-nowrap`}>
          <Icon name="phone" className="size-4 shrink-0" />
          {site.phone}
        </a>
      </div>
    </div>
  );
}

/** Big tap target for the phone number (the 501 fallback: the form isn't connected). */
export function PhoneCta() {
  return (
    <div>
      <p className="text-[0.9375rem] font-semibold leading-snug text-slate">{cta.expert.label}</p>
      <a href={site.phoneHref} className={btnClass("primary", "lg", "tabular mt-3 w-full sm:w-auto")}>
        <BtnInner leadingIcon="phone">{site.phone}</BtnInner>
      </a>
    </div>
  );
}

/**
 * Replaces the form after sending (success) or when it isn't connected (fallback).
 * role=status + focus on the heading, so keyboard and screen-reader users land on the result; the
 * whole panel is scrolled into view (revealNearest).
 * Motion (form feedback, the only motion on the card): the badge pops, the check draws (pathLength="1"
 * + strokeDashoffset, gsap core), the items rise (transform/opacity). None with reduced motion or the
 * site toggle off: the resting state is the drawn, visible panel.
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
  const headingId = useId(); // stable id for the focused result heading
  const lenis = useLenis();

  useEffect(() => {
    (headingRef.current ?? leadRef.current)?.focus({ preventScroll: true });
    // The panel replaces a taller form: bring all of it into view, not just the focused text (the
    // fallback's phone button, its only action, was left below the fold at 1440×844).
    if (ref.current) revealNearest(ref.current, lenis);
    // Mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLazyGSAP(
    (_ctx, _contextSafe, gsap) => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // OS allows motion; the site toggle (html[data-motion="off"]) must stop it too.
        if (!motionAllowed()) return;
        const k = durScale();
        // opacity (not autoAlpha): the focused heading must never be visibility:hidden.
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-result-badge]", { scale: 0.6, opacity: 0, duration: 0.6 * k, ease: "back.out(1.7)" });
        // No DrawSVG: the path has pathLength="1" + strokeDasharray="1", so the draw is a strokeDashoffset tween 1 → 0.
        if (icon === "check")
          tl.fromTo(
            "[data-result-draw]",
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, autoRound: false, duration: 0.45 * k, ease: "power2.inOut" },
            "-=0.2",
          );
        tl.from("[data-result-item]", { opacity: 0, y: 14, duration: 0.65 * k, stagger: 0.07 }, "-=0.3");
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} role="status" className="relative">
      {/* Square cobalt plate (radius 0, no glow): the one solid cobalt mark on the card. */}
      <div data-result-badge className="grid size-14 place-items-center bg-cobalt text-white">
        {icon === "check" ? (
          <svg viewBox="0 0 24 24" fill="none" className="size-7" aria-hidden="true" focusable="false">
            <path data-result-draw pathLength={1} strokeDasharray="1" d="m6.5 12.5 3.6 3.6L17.5 8.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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
          className="mt-6 text-[clamp(1.75rem,1.4rem+1vw,2.25rem)] font-light leading-[1.08] tracking-[-0.03em] text-night text-balance focus:outline-none"
        >
          {title}
        </Heading>
      ) : null}
      <p
        ref={leadRef}
        tabIndex={title ? undefined : -1}
        data-result-item
        className={`${title ? "mt-3" : "mt-6"} fs-lead text-slate focus:outline-none`}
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
