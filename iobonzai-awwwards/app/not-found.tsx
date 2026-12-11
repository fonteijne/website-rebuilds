import type { Metadata } from "next";
import PageTransition from "@/components/layout/PageTransition";
import { BtnInner, btnClass } from "@/components/ui/Button";
import HomeLink from "@/components/ui/HomeLink";
import Icon from "@/components/ui/Icon";
import { RegistrationMark } from "@/components/ui/Marks";
import RegisteredTitle from "@/components/ui/RegisteredTitle";
import { notFound } from "@/lib/content";

export const metadata: Metadata = { title: notFound.title };

/**
 * 404 (SPEC §5), paper, laid out like a chapter opener: a full-width rule with a registration
 * mark, the numeral in cols 1–3 and the H1 in cols 4–11 (stacked below 1024), then the text and
 * the way home.
 *
 * Server only on purpose: the root not-found is sent with every route, so it adds no client JS
 * beyond the layout (HomeLink is already in the layout bundle via the masthead and footer).
 * - The aria-hidden "404" is a RegisteredTitle line (.reg-line with data-text) at --fs-page,
 *   weight 200, in intro mode: its cobalt/sky plates register once in CSS (skipped once the cover
 *   intro was seen this session, html[data-intro=seen]); none under reduced motion.
 * - Next adds noindex.
 */
export default function NotFound() {
  return (
    <PageTransition>
      <section
        data-surface="paper"
        aria-labelledby="not-found-title"
        className="relative isolate flex min-h-[80svh] flex-col justify-center overflow-x-clip pb-(--space-block) pt-[calc(var(--header-h)+40px)]"
      >
        <div aria-hidden="true" className="grid-rules -z-1" />

        <div className="page-grid lg:items-baseline">
          <div aria-hidden="true" className="relative col-span-full mb-8 h-px bg-(--rule) lg:mb-12">
            <RegistrationMark className="absolute -left-3 -top-3 hidden size-6 lg:block" />
          </div>

          <RegisteredTitle
            as="p"
            decorative
            mode="intro"
            lines={["404"]}
            className="fs-page tabular col-span-full font-extralight lg:col-span-3"
          />

          <div className="col-span-full mt-6 lg:col-span-8 lg:col-start-4 lg:mt-0">
            <h1 id="not-found-title" className="fs-h2">
              {notFound.title}
            </h1>
            <p className="fs-lead mt-6 text-(--fg-2) lg:mt-8">{notFound.text}</p>
            <HomeLink href="/" className={btnClass("primary", "lg", "mt-10")}>
              <Icon name="arrow" className="size-[1.1em] shrink-0 rotate-180" strokeWidth={1.8} />
              <BtnInner>{notFound.home}</BtnInner>
            </HomeLink>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
