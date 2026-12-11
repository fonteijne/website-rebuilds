import type { CSSProperties } from "react";
import Link from "next/link";
import ChapterOpener from "@/components/ui/ChapterOpener";
import DemoCtaLink from "@/components/ui/DemoCtaLink";
import { btnClass, BtnInner } from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import DrawIcons from "@/components/fx/DrawIcons";
import Decode from "@/components/fx/Decode";
import { cta, security } from "@/lib/content";

/** Split off the last word so the arrow wraps together with it (site 1's ArrowLink). */
const head = (text: string) => text.slice(0, Math.max(0, text.lastIndexOf(" ")));
const tail = (text: string) => text.slice(text.lastIndexOf(" ") + 1);

/**
 * Text link in --link (sky), underlined, 44 px target, the arrow inline after the last word so a
 * wrapped label keeps it on its last line. The head and its trailing space are one text node
 * (Chrome drops a whitespace-only node from the accessible name; site 1).
 */
function ArrowLink({ href, label }: { href: string; label: string }) {
  const first = head(label);
  return (
    <Link
      href={href}
      transitionTypes={["nav-forward"]}
      className="mt-1 inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-(--link) underline decoration-1 underline-offset-[0.3em] hover:decoration-2"
    >
      <span>
        {first ? `${first} ` : null}
        <span className="whitespace-nowrap">
          {tail(label)}
          <Icon name="arrow" className="ml-1.5 inline-block size-4 align-[-0.15em]" strokeWidth={2} />
        </span>
      </span>
    </Link>
  );
}

/**
 * 08 Security (SPEC §4.11), plate surface: the data sheet. Server component; client leaves are
 * SplitHeading (opener), Decode (the chapter label, P2), DrawIcons and the DemoCtaLink.
 *
 * - ChapterOpener 08 (light gradient): H2 in cols 1–7, the body in steel in cols 1–5.
 * - Badges: one plain mono line, security.badges.join(" / "), steel; no seals. It sits under the
 *   body, far (≥ 24 px; in practice --space-block) from any link.
 * - Points: <ul> of six. Below 768 one column in content order; from 768 two columns filled
 *   column-first (grid-auto-flow: column, 3 rows): GDPR (DPA link), EU-hosted (sub-processors
 *   link), Full visibility | ISO 27001, training, EU AI Act. So at no width does an ISO, training
 *   or AI Act claim sit directly under a DPA or sub-processors link (README open questions 3/5/7).
 * - Each point: a 1px rule (data-inview="rule", 80 ms stagger), its sky line icon drawn once by
 *   DrawIcons, the title (sand 600), the body (steel), the link (sky, underlined, 44 px).
 * - CTA after a rule: DemoCtaLink morph + .btn-primary (the morph into the /demo form card).
 * - Reduced motion: icons drawn, rules static, label not scrambled (all foundation behaviour).
 */
export default function Security() {
  return (
    <section
      id="security"
      data-surface="plate"
      data-chapter="08"
      aria-labelledby="security-title"
      className="section-pad relative"
    >
      <ChapterOpener
        n="08"
        label={security.eyebrow}
        labelNode={<Decode text={security.eyebrow} />}
        titleId="security-title"
        title={security.title}
        gradient="light"
        layout="stack"
        titleClassName="col-span-full lg:col-span-7"
        leadClassName="col-span-full md:col-span-6 lg:col-span-5 lg:col-start-1"
      >
        <p className="fs-lead text-(--fg-2)">{security.body}</p>
        <p className="label mt-8">{security.badges.join(" / ")}</p>
      </ChapterOpener>

      <div className="page-grid mt-(--space-block)">
        <DrawIcons
          as="ul"
          className="col-span-full grid gap-x-(--gutter) md:grid-flow-col md:grid-cols-2 md:grid-rows-[repeat(3,auto)]"
        >
          {security.points.map((point, i) => (
            <li key={point.title} className="relative pb-10 pt-8 md:pb-12">
              <span
                aria-hidden="true"
                data-inview="rule"
                style={{ "--i": i, "--stagger": "80ms" } as CSSProperties}
                className="absolute inset-x-0 top-0 h-px bg-(--rule)"
              />
              <div data-draw-item className="flex gap-5 lg:gap-6">
                <Icon
                  name={point.icon as IconName}
                  className={`shrink-0 text-sky ${point.icon === "eu" ? "size-9 -m-0.5" : "size-8"}`}
                />
                <div className="min-w-0 max-w-[40ch]">
                  <h3 className="text-[1.25rem] font-semibold leading-snug text-(--fg)">{point.title}</h3>
                  <p className="mt-2 text-(--fg-2)">{point.body}</p>
                  {point.link ? <ArrowLink href={point.link.href} label={point.link.label} /> : null}
                </div>
              </div>
            </li>
          ))}
        </DrawIcons>

        <span aria-hidden="true" data-inview="rule" className="col-span-full block h-px bg-(--rule)" />
        <div className="col-span-full mt-10 lg:mt-12">
          <DemoCtaLink href={cta.primary.href} morph className={btnClass("primary", "lg", "w-full sm:w-auto")}>
            <BtnInner icon="arrow">{cta.primary.label}</BtnInner>
          </DemoCtaLink>
        </div>
      </div>
    </section>
  );
}
