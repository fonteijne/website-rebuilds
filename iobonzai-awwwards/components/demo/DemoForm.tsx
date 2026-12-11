"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { PageLink } from "@/components/ui/HomeLink";
import { usePicks } from "@/lib/demo-picks";
import { demoForm, finalCta, formCopy, site } from "@/lib/content";
import {
  Field,
  FieldError,
  FormAlert,
  FormLiveRegion,
  Honeypot,
  PhoneCta,
  ResultPanel,
  SubmitButton,
  actionLinkClass,
  inlineLinkClass,
  inputBaseClass,
  inputClass,
  labelClass,
  optionalClass,
  useFormEngine,
  type Rule,
} from "@/components/demo/form-kit";

type DemoField = "firstName" | "lastName" | "email" | "country" | "message";

const DEMO_FIELDS = ["firstName", "lastName", "email", "country", "message"] as const satisfies readonly DemoField[];
const DEMO_ORDER = ["firstName", "lastName", "email", "country", "interests", "message"] as const;
const DEMO_RULES: Record<DemoField, Rule> = {
  firstName: { required: true, max: 80 },
  lastName: { required: true, max: 80 },
  email: { required: true, email: true, max: 254 },
  country: { required: true, select: true, max: 100 },
  message: { max: 4000 },
};
const INTEREST_VALUES: string[] = demoForm.interests.map((i) => i.value);

const sameList = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

type Props = {
  /** id on the form root (anchor target); also prefixes the field ids. */
  id?: string;
  /** id of a visible heading that names the form (adds aria-labelledby). */
  headingId?: string;
  /**
   * Demo picks (SPEC §3.14, P2; the home #demo-form only): pre-check the pills from lib/demo-picks
   * (the use cases marked "Add to my demo"), and keep following the picks until the visitor touches
   * a pill. With nothing picked the form behaves exactly as on site 1.
   */
  syncPicks?: boolean;
};

/**
 * Demo request form → POST /api/demo (Resend). Fields mirror the live HubSpot form
 * (`demoForm` in lib/content.ts). Interests are real checkboxes styled as pill toggles and can be
 * preselected with `?interest=chat` or a comma list `?interest=chat,geo` (read from
 * window.location in an effect, so the page stays static: no useSearchParams). Layout responds to
 * its own width (container queries), so it works in the home card and on /demo alike.
 *
 * Look (paper card, SPEC §4.14): pills have a 1px mauve border and night text; checked = cobalt
 * fill, white text and a check icon (the plus turns into the check: transform/opacity only).
 */
export default function DemoForm({ id, headingId, syncPicks = false }: Props = {}) {
  const form = useFormEngine({
    endpoint: "/api/demo",
    fields: DEMO_FIELDS,
    order: DEMO_ORDER,
    rules: DEMO_RULES,
    labels: demoForm.fields,
    idPrefix: id,
  });
  const [interests, setInterests] = useState<string[]>([]);
  const picks = usePicks();
  /** The visitor toggled a pill: from then on their choice wins over the picks. */
  const touched = useRef(false);
  /** Valid values from ?interest= (kept, so following the picks never drops them). */
  const fromQuery = useRef<string[]>([]);

  // Preselect from the CTA that brought the visitor here (e.g. /demo?interest=geo or ?interest=chat,geo).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = new Set(params.getAll("interest").flatMap((v) => v.split(",")));
    const valid = INTEREST_VALUES.filter((v) => wanted.has(v));
    fromQuery.current = valid;
    if (valid.length) setInterests((prev) => [...new Set([...prev, ...valid])]);
  }, []);

  // Home form: the query preselection plus the current picks, until a pill is touched. Runs after the
  // query effect on mount, and again whenever the picks change (a use case added further up the page).
  useEffect(() => {
    if (!syncPicks || touched.current) return;
    const next = INTEREST_VALUES.filter((v) => fromQuery.current.includes(v) || (picks as readonly string[]).includes(v));
    setInterests((prev) => (sameList(prev, next) ? prev : next));
  }, [syncPicks, picks]);

  const toggleInterest = (value: string, on: boolean) => {
    touched.current = true;
    setInterests((prev) => (on ? [...new Set([...prev, value])] : prev.filter((v) => v !== value)));
    if (form.errors.interests) form.setErrors((prev) => ({ ...prev, interests: undefined }));
    form.clearAnnounce(); // an edit makes the error summary stale (same as the text fields)
  };

  const { status, errors, values } = form;

  if (status === "success") {
    return (
      <div id={id}>
        <ResultPanel icon="check" title={demoForm.success.title} lead={demoForm.success.body}>
          <div className="border-t border-(--rule) pt-6">
            <p className="label">{finalCta.nextTitle}</p>
            <ol role="list" className="mt-5 grid gap-4">
              {finalCta.next.map((step, i) => (
                <li key={step.n} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4">
                  <span
                    aria-hidden="true"
                    className={`fig grid size-8 place-items-center ${
                      i === 0 ? "bg-cobalt text-white" : "border border-mauve text-night"
                    }`}
                  >
                    {i === 0 ? (
                      <svg viewBox="0 0 16 16" fill="none" className="size-4" focusable="false">
                        <path d="m3.2 8.4 3 3 6.6-6.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : (
                      step.n.padStart(2, "0")
                    )}
                  </span>
                  <div className="min-w-0 pt-1">
                    <p className="font-semibold leading-snug text-night">{step.title}</p>
                    <p className="mt-1 text-[0.9375rem] leading-relaxed text-slate">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </ResultPanel>
      </div>
    );
  }

  if (status === "fallback") {
    const mailBody =
      [
        `${values.firstName} ${values.lastName}`.trim(),
        values.email,
        values.country,
        demoForm.interests.filter((i) => interests.includes(i.value)).map((i) => i.label).join(", "),
      ]
        .filter(Boolean)
        .join("\n") + (values.message.trim() ? `\n\n${values.message.trim()}` : "");
    return (
      <div id={id}>
        <ResultPanel icon="phone" lead={demoForm.fallback}>
          <PhoneCta />
          {site.salesEmail ? (
            <a
              href={`mailto:${site.salesEmail}?subject=${encodeURIComponent(demoForm.title)}&body=${encodeURIComponent(mailBody)}`}
              className={`${actionLinkClass} mt-5`}
            >
              <Icon name="mail" className="size-4 shrink-0" />
              {site.salesEmail}
            </a>
          ) : null}
        </ResultPanel>
      </div>
    );
  }

  const sending = status === "sending";
  const f = demoForm.fields;
  const interestsErrorId = form.errorIdFor("interests");

  return (
    <form
      id={id}
      ref={form.formRef}
      noValidate
      onSubmit={(e) => form.onSubmit(e, { interests })}
      aria-labelledby={headingId}
      className="@container"
    >
      <div className="grid gap-6">
        <div className="grid gap-6 @sm:grid-cols-2 @sm:gap-x-4">
          <Field id={form.idFor("firstName")} errorId={form.errorIdFor("firstName")} label={f.firstName} error={errors.firstName}>
            <input {...form.bind("firstName")} type="text" required maxLength={80} autoComplete="given-name" className={inputClass} />
          </Field>
          <Field id={form.idFor("lastName")} errorId={form.errorIdFor("lastName")} label={f.lastName} error={errors.lastName}>
            <input {...form.bind("lastName")} type="text" required maxLength={80} autoComplete="family-name" className={inputClass} />
          </Field>
        </div>

        <Field id={form.idFor("email")} errorId={form.errorIdFor("email")} label={f.email} error={errors.email}>
          <input
            {...form.bind("email")}
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            className={inputClass}
          />
        </Field>

        <Field id={form.idFor("country")} errorId={form.errorIdFor("country")} label={f.country} error={errors.country}>
          <div className="relative">
            <select
              {...form.bind("country")}
              required
              autoComplete="country-name"
              className={`${inputBaseClass} cursor-pointer appearance-none pr-12 [&>option]:bg-white [&>option]:text-night ${
                values.country ? "text-night" : "text-mauve"
              }`}
            >
              <option value="" disabled>
                {formCopy.countryPlaceholder}
              </option>
              {demoForm.countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <Icon
              name="chevron"
              strokeWidth={1.8}
              className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-night"
            />
          </div>
        </Field>

        <fieldset className="min-w-0" aria-describedby={errors.interests ? interestsErrorId : undefined}>
          <legend className={labelClass}>
            {/* Label + space as one text node, see Field in form-kit (Chrome's accessible name). */}
            {`${f.interests} `}
            <span className={optionalClass}>{formCopy.optional}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {demoForm.interests.map((it) => {
              const on = interests.includes(it.value);
              return (
                <label
                  key={it.value}
                  className="group relative inline-flex min-h-11 cursor-pointer select-none [-webkit-tap-highlight-color:transparent] items-center gap-2 rounded-pill border border-mauve bg-white py-2 pl-3.5 pr-4 text-[0.9375rem] font-semibold leading-tight text-night hover:border-night has-[:checked]:border-cobalt has-[:checked]:bg-cobalt has-[:checked]:text-white has-[:checked]:hover:border-cobalt has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--focus)"
                >
                  <input
                    type="checkbox"
                    name="interests"
                    value={it.value}
                    checked={on}
                    onChange={(e) => toggleInterest(it.value, e.target.checked)}
                    className="sr-only"
                  />
                  <span aria-hidden="true" className="relative grid size-4 shrink-0 place-items-center">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="absolute size-4 text-mauve transition-[rotate,scale,opacity] duration-300 ease-out-expo group-has-[:checked]:rotate-90 group-has-[:checked]:scale-50 group-has-[:checked]:opacity-0"
                    >
                      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="absolute size-4 scale-50 text-white opacity-0 transition-[rotate,scale,opacity] duration-300 ease-out-expo group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100"
                    >
                      <path d="m3.2 8.4 3 3 6.6-6.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  {it.label}
                </label>
              );
            })}
          </div>
          <FieldError id={interestsErrorId} message={errors.interests} />
        </fieldset>

        <Field
          id={form.idFor("message")}
          errorId={form.errorIdFor("message")}
          label={f.message}
          optional
          error={errors.message}
        >
          <textarea
            {...form.bind("message")}
            rows={3}
            maxLength={4000}
            className={`${inputClass} min-h-28 resize-y`}
            data-lenis-prevent
          />
        </Field>

        <Honeypot prefix={form.prefix} />

        {status === "error" ? <FormAlert message={demoForm.error} /> : null}

        <div className="pt-2">
          <SubmitButton sending={sending} label={demoForm.submit} sendingLabel={demoForm.sending} />
          <p className="mt-4 text-sm leading-relaxed text-slate">
            {demoForm.privacy}{" "}
            <PageLink href={demoForm.privacyLink.href} className={inlineLinkClass}>
              {demoForm.privacyLink.label}
            </PageLink>
            .
          </p>
        </div>

        <FormLiveRegion message={sending ? demoForm.sending : form.announce} />
      </div>
    </form>
  );
}
