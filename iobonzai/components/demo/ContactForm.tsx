"use client";

import Link from "next/link";
import { contactForm, demoForm } from "@/lib/content";
import {
  Field,
  FormAlert,
  Honeypot,
  PhoneCta,
  ResultPanel,
  SubmitButton,
  inputClass,
  useFormEngine,
  type Rule,
} from "@/components/demo/form-kit";

type ContactField = "firstName" | "lastName" | "email" | "message";

const FIELDS = ["firstName", "lastName", "email", "message"] as const satisfies readonly ContactField[];
const RULES: Record<ContactField, Rule> = {
  firstName: { required: true, max: 80 },
  lastName: { required: true, max: 80 },
  email: { required: true, email: true, max: 254 },
  message: { required: true, max: 4000 },
};

type Props = {
  /** id on the form root; also prefixes the field ids. */
  id?: string;
  /** id of a visible heading that names the form (adds aria-labelledby). */
  headingId?: string;
  /** Level of the success heading: h2 when the form sits directly under the page h1 (default). */
  resultHeadingAs?: "h2" | "h3";
};

/**
 * Contact form → POST /api/contact (Resend). Same engine and patterns as DemoForm:
 * inline validation, honeypot + fill time, 501 → phone fallback, other errors → retry.
 */
export default function ContactForm({ id, headingId, resultHeadingAs = "h2" }: Props = {}) {
  const form = useFormEngine({
    endpoint: "/api/contact",
    fields: FIELDS,
    rules: RULES,
    labels: contactForm.fields,
    idPrefix: id,
  });
  const { status, errors } = form;
  const f = contactForm.fields;

  if (status === "success") {
    return (
      <div id={id}>
        <ResultPanel icon="check" title={contactForm.success.title} lead={contactForm.success.body} headingAs={resultHeadingAs} />
      </div>
    );
  }

  if (status === "fallback") {
    return (
      <div id={id}>
        <ResultPanel icon="phone" lead={contactForm.fallback}>
          <PhoneCta />
        </ResultPanel>
      </div>
    );
  }

  const sending = status === "sending";

  return (
    <form
      id={id}
      ref={form.formRef}
      noValidate
      onSubmit={(e) => form.onSubmit(e)}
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

        <Field id={form.idFor("message")} errorId={form.errorIdFor("message")} label={f.message} error={errors.message}>
          <textarea
            {...form.bind("message")}
            required
            rows={5}
            maxLength={4000}
            className={`${inputClass} min-h-36 resize-y`}
            data-lenis-prevent
          />
        </Field>

        <Honeypot prefix={form.prefix} />

        {status === "error" ? <FormAlert message={contactForm.error} /> : null}

        <div className="pt-1">
          <SubmitButton sending={sending} label={contactForm.submit} sendingLabel={contactForm.sending} />
          <p className="mt-4 text-center text-sm leading-relaxed text-sand/65 text-pretty">
            {contactForm.privacyLead}{" "}
            <Link
              href={demoForm.privacyLink.href}
              className="font-bold text-sand underline decoration-sky/40 underline-offset-4 transition-colors hover:text-sky hover:decoration-sky"
            >
              {demoForm.privacyLink.label}
            </Link>
            .
          </p>
        </div>

        <p className="sr-only" aria-live="polite">
          {sending ? contactForm.sending : ""}
        </p>
      </div>
    </form>
  );
}
