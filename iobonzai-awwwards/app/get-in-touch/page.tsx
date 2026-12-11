import type { Metadata } from "next";
import ContactForm from "@/components/demo/ContactForm";
import PageTransition from "@/components/layout/PageTransition";
import { BtnInner, btnClass } from "@/components/ui/Button";
import DemoCtaLink from "@/components/ui/DemoCtaLink";
import Icon from "@/components/ui/Icon";
import { CropMarks } from "@/components/ui/Marks";
import Reassurance from "@/components/ui/Reassurance";
import RegisteredTitle from "@/components/ui/RegisteredTitle";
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
 * /get-in-touch (SPEC §5), paper. Server component; the only client leaves are the form and the
 * demo link (DemoCtaLink is already in the layout bundle).
 *
 * - ≥1024: cols 1–6 hold the H1 (RegisteredTitle at --fs-page, intro mode with `replay`: the plates
 *   register on every load, CSS only) and the lead (one sentence per line from 768 px); cols 1–5 below
 *   them a night plate card with the phone (sky) and a cobalt card that nudges to the demo (white
 *   pill). Cols 7–12 hold the ContactForm card: paper, 1px --rule frame, crop marks outside the
 *   corners. The form is labelled by the H1 (#contact-title).
 * - Phones (DOM order = visual order = focus order): H1, lead, form, phone card, demo nudge.
 * - Motion: only the H1 plates. The form and the cards never animate. The 501 fallback (form-kit)
 *   shows the phone.
 */
export default function GetInTouchPage() {
  const nudge = contactForm.demoNudge;
  return (
    <PageTransition>
      <div
        data-surface="paper"
        className="relative isolate overflow-x-clip pb-(--space-block) pt-[calc(var(--header-h)+20px)] lg:pt-[calc(var(--header-h)+40px)]"
      >
        {/* The visible grid: static 1px column rules (the cards cover them). */}
        <div aria-hidden="true" className="grid-rules -z-1" />

        <div className="page-grid lg:grid-rows-[auto_1fr]">
          {/* 1. Title + lead */}
          <header className="col-span-full lg:col-span-6 lg:row-start-1">
            <RegisteredTitle as="h1" id="contact-title" mode="intro" replay lines={[contactForm.title]} className="fs-page" />
            <p className="fs-lead mt-6 text-(--fg-2) lg:mt-8">
              {contactForm.lead.map((line, i) => (
                <span key={line} className="md:block">
                  {line}
                  {i < contactForm.lead.length - 1 ? " " : null}
                </span>
              ))}
            </p>
          </header>

          {/* 2. The form card (static). CropMarks sit outside the card and take the page's mark colour. */}
          <div className="relative col-span-full mt-12 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:mt-2 lg:self-start">
            <CropMarks className="max-sm:hidden" />
            <div data-surface="paper" className="border border-(--rule) p-5 sm:p-10">
              <ContactForm id="contact-form" headingId="contact-title" />
            </div>
          </div>

          {/* 3. Phone + demo nudge */}
          <div className="col-span-full mt-12 grid min-w-0 content-start gap-4 sm:grid-cols-2 lg:col-span-5 lg:row-start-2 lg:mt-14 lg:grid-cols-1 lg:self-start">
            <section aria-labelledby="contact-phone-title" data-surface="plate" className="flex flex-col p-6 sm:p-7">
              <Icon name="phone" className="size-6 text-(--link)" />
              <div className="mt-auto pt-10">
                <h2 id="contact-phone-title" className="label">
                  {cta.expert.label}
                </h2>
                <a
                  href={site.phoneHref}
                  className="tabular mt-2 inline-flex min-h-11 w-fit items-center whitespace-nowrap text-[1.375rem] font-light leading-tight tracking-[-0.01em] text-(--link) underline decoration-transparent underline-offset-[0.25em] hover:decoration-current focus-visible:decoration-current"
                >
                  {site.phone}
                </a>
              </div>
            </section>

            <section aria-labelledby="contact-demo-title" data-surface="spot" className="flex flex-col p-6 sm:p-7">
              <h2
                id="contact-demo-title"
                className="text-[1.625rem] font-light leading-[1.1] tracking-[-0.02em] text-balance text-white"
              >
                {nudge.text}
              </h2>
              <Reassurance className="mt-4 text-(--fg-2)" iconClassName="text-cyan" />
              <div className="mt-auto pt-8">
                <DemoCtaLink href={nudge.href} className={btnClass("primary", "md")}>
                  <BtnInner icon="arrow">{nudge.label}</BtnInner>
                </DemoCtaLink>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
