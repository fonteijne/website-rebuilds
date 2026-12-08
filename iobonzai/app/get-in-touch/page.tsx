import type { Metadata } from "next";
import ContactForm from "@/components/demo/ContactForm";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Reassurance from "@/components/ui/Reassurance";
import { contactForm, cta, site } from "@/lib/content";
import { OG_IMAGE } from "@/lib/seo";

/** Same sentence as the visible lead. */
const description = contactForm.lead.join(" ");
const ogTitle = `${contactForm.title} | ${site.name}`;

export const metadata: Metadata = {
  title: contactForm.title,
  description,
  alternates: { canonical: "/get-in-touch" },
  // openGraph/twitter replace the layout's objects (shallow merge), so repeat the shared fields,
  // including the image: overriding them drops the inherited file-based opengraph-image.
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    url: "/get-in-touch",
    title: ogTitle,
    description,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", site: "@io_digital", title: ogTitle, description, images: [OG_IMAGE] },
};

/**
 * /get-in-touch (server component; only the form is client-side).
 * Mobile: title + lead → form card → phone → demo nudge. Desktop: text and the two
 * secondary cards on the left, the form card on the right.
 * Motion: H1 and form are static; the secondary cards use the CSS `hero-fade` (no JS dependency,
 * off under reduced motion via globals.css).
 */
export default function GetInTouchPage() {
  const nudge = contactForm.demoNudge;
  return (
    // overflow-x-clip (not hidden): clips the card halo at 360px without breaking position: sticky.
    <div className="relative isolate overflow-x-clip">
      <Backdrop />

      <div className="container-x pb-20 pt-28 sm:pb-28 lg:pt-36">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,35rem)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-12 xl:gap-x-24">
          {/* 1. Intro */}
          <header className="max-w-xl lg:col-start-1 lg:row-start-1">
            <h1 id="contact-title" className="text-h2 text-gradient text-balance">
              {contactForm.title}
            </h1>
            <p className="text-lead mt-6 text-pretty text-sand/80">
              {contactForm.lead.map((line, i) => (
                <span key={line} className="sm:block">
                  {line}
                  {i < contactForm.lead.length - 1 ? " " : null}
                </span>
              ))}
            </p>
          </header>

          {/* 2. Form */}
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="relative">
              <div
                aria-hidden="true"
                className="glow-cobalt pointer-events-none absolute -inset-x-10 -top-20 bottom-1/3 -z-10 opacity-60 sm:-inset-x-20"
              />
              <div className="card-night p-6 sm:p-8">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky/70 to-transparent"
                />
                <ContactForm id="contact-form" headingId="contact-title" />
              </div>
            </div>
          </div>

          {/* 3. Phone + demo nudge */}
          <div className="hero-fade grid min-w-0 content-start gap-4 sm:grid-cols-2 lg:col-start-1 lg:row-start-2 lg:max-w-xl lg:grid-cols-1 xl:grid-cols-2">
            <section aria-labelledby="contact-phone-title" className="card flex flex-col p-6 sm:p-7">
              <span className="grid size-11 place-items-center rounded-full bg-white/[0.05] text-sky ring-1 ring-sand/15">
                <Icon name="phone" className="size-5" />
              </span>
              <div className="mt-auto pt-8">
                <h2 id="contact-phone-title" className="text-xs font-bold uppercase tracking-[0.16em] text-sand/65">
                  {cta.expert.label}
                </h2>
                <a
                  href={site.phoneHref}
                  className="mt-2 inline-flex min-h-11 w-fit items-center whitespace-nowrap text-xl leading-tight text-sand underline decoration-sky/30 underline-offset-[0.3em] transition-colors hover:text-sky hover:decoration-sky"
              >
                  {site.phone}
                </a>
              </div>
            </section>

            <section aria-labelledby="contact-demo-title" className="card-cobalt flex flex-col p-6 sm:p-7">
              <h2 id="contact-demo-title" className="text-h3 text-gradient text-balance">
                {nudge.text}
              </h2>
              <p className="mt-2 text-[0.9375rem] text-sand/75">
                <Reassurance text={cta.reassurance} />
              </p>
              <div className="mt-auto pt-6">
                <Button href={nudge.href} variant="secondary" size="sm" arrow>
                  {nudge.label}
                </Button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Calm, static backdrop: faint grid + cobalt glow behind the form (radial gradients, no blur). */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[56rem] overflow-hidden">
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div className="glow-cobalt absolute -top-72 left-1/2 h-[40rem] w-[56rem] -translate-x-1/2 opacity-70 lg:left-auto lg:right-[-14rem] lg:translate-x-0" />
      <div className="glow-cyan absolute -left-48 top-40 size-[28rem] opacity-40" />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-b from-transparent to-night" />
    </div>
  );
}
