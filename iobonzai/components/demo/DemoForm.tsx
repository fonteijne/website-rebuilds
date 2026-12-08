"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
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
  inputClass,
  labelClass,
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

type Props = {
  /** id on the form root (anchor target); also prefixes the field ids. */
  id?: string;
  /** id of a visible heading that names the form (adds aria-labelledby). */
  headingId?: string;
};

/**
 * Demo request form → POST /api/demo (Resend). Fields mirror the live HubSpot form
 * (`demoForm` in lib/content.ts). Interests are real checkboxes styled as pill toggles and
 * can be preselected with `?interest=chat` (read from window.location in an effect, so the
 * page stays static: no useSearchParams). Layout responds to its own width (container
 * queries), so it works in the narrow homepage CTA card and on /demo alike. Pill borders are
 * sand/40, like the inputs (≥ 3:1 against the card, WCAG 1.4.11).
 */
export default function DemoForm({ id, headingId }: Props = {}) {
  const form = useFormEngine({
    endpoint: "/api/demo",
    fields: DEMO_FIELDS,
    order: DEMO_ORDER,
    rules: DEMO_RULES,
    labels: demoForm.fields,
    idPrefix: id,
  });
  const [interests, setInterests] = useState<string[]>([]);

  // Preselect from the CTA that brought the visitor here (e.g. /demo?interest=geo).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = new Set(params.getAll("interest").flatMap((v) => v.split(",")));
    const valid = INTEREST_VALUES.filter((v) => wanted.has(v));
    if (valid.length) setInterests((prev) => [...new Set([...prev, ...valid])]);
  }, []);

  const toggleInterest = (value: string, on: boolean) => {
    setInterests((prev) => (on ? [...new Set([...prev, value])] : prev.filter((v) => v !== value)));
    if (form.errors.interests) form.setErrors((prev) => ({ ...prev, interests: undefined }));
    form.clearAnnounce(); // an edit makes the error summary stale (same as the text fields)
  };

  const { status, errors, values } = form;

  if (status === "success") {
    return (
      <div id={id}>
        <ResultPanel icon="check" title={demoForm.success.title} lead={demoForm.success.body}>
          <div className="border-t border-sand/10 pt-6">
            <p className="eyebrow">{finalCta.nextTitle}</p>
            <ol className="mt-5 grid gap-4">
              {finalCta.next.map((step, i) => (
                <li key={step.n} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ring-1 ${
                      i === 0 ? "bg-sky/15 text-sky ring-sky/40" : "bg-white/[0.04] text-sand/70 ring-sand/15"
                    }`}
                  >
                    {i === 0 ? <Icon name="check" className="size-4" strokeWidth={2} /> : step.n}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold leading-snug text-sand">{step.title}</p>
                    <p className="mt-1 text-sm text-sand/70">{step.body}</p>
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
              className="link-arrow mt-5 min-h-11"
            >
              <Icon name="mail" className="size-4" />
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
      <div className="grid gap-5">
        <div className="grid gap-5 @sm:grid-cols-2">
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
              className={`${inputClass} cursor-pointer appearance-none pr-12 [&>option]:bg-ink [&>option]:text-sand ${
                values.country ? "" : "text-sand/55"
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
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-sand/60"
            >
              <path d="m6.5 9.5 5.5 5.5 5.5-5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </Field>

        <fieldset className="min-w-0" aria-describedby={errors.interests ? interestsErrorId : undefined}>
          <legend className={labelClass}>
            {/* Label + space as one text node, see Field in form-kit (Chrome's accessible name). */}
            {`${f.interests} `}
            <span className="font-normal text-sand/60">{formCopy.optional}</span>
          </legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {demoForm.interests.map((it) => {
              const on = interests.includes(it.value);
              return (
                <label
                  key={it.value}
                  className="group relative inline-flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-full border border-sand/40 bg-white/[0.04] py-2 pl-3.5 pr-4 text-[0.9375rem] font-bold leading-tight text-sand/80 transition-colors duration-200 hover:border-sand/60 hover:text-sand has-[:checked]:border-sky/70 has-[:checked]:bg-sky/[0.12] has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky"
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
                      className="absolute size-4 text-sand/60 transition-[transform,opacity] duration-300 ease-out-expo group-has-[:checked]:rotate-90 group-has-[:checked]:scale-50 group-has-[:checked]:opacity-0"
                    >
                      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="absolute size-4 scale-50 text-cyan opacity-0 transition-[transform,opacity] duration-300 ease-out-expo group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100"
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

        <div className="pt-1">
          <SubmitButton sending={sending} label={demoForm.submit} sendingLabel={demoForm.sending} />
          <p className="mt-4 text-center text-sm leading-relaxed text-sand/65 text-pretty">
            {demoForm.privacy}{" "}
            <Link
              href={demoForm.privacyLink.href}
              className="font-bold text-sand underline decoration-sky/40 underline-offset-4 transition-colors hover:text-sky hover:decoration-sky"
            >
              {demoForm.privacyLink.label}
            </Link>
            .
          </p>
        </div>

        <FormLiveRegion message={sending ? demoForm.sending : form.announce} />
      </div>
    </form>
  );
}
