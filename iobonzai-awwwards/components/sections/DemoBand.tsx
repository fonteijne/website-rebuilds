import type { CSSProperties } from "react";
import { demoBand } from "@/lib/content";
import SplitHeading from "@/components/fx/SplitHeading";
import Reassurance from "@/components/ui/Reassurance";
import RingCta from "@/components/ui/RingCta";
import { RegistrationMark } from "@/components/ui/Marks";

/**
 * 05 See it `#see-it` (spot), the mid-page demo band (SPEC §4.8). Server component; client leaves:
 * SplitHeading, Magnet and DemoCtaLink (inside RingCta).
 *
 * - Label "05" (aria-hidden: the chapter name equals the H2), the H2 demoBand.title at
 *   --fs-statement with .text-gradient (cols 1–8), the two body paragraphs in white 75 % (cols 1–6).
 * - Spot flood (≥1024, scroll effects on, CSS scroll-driven): the section itself is transparent
 *   and ONE background layer (.see-it-flood) opens from clip-path inset(0 3.33vw) to inset(0) on a
 *   view() timeline during the entry. Phones, reduced motion, the site toggle, FX_LITE and browsers
 *   without view timelines: the layer is simply full-bleed (app/styles/s-usecases-band.css).
 * - The ring CTA in cols 9–12 (≥768; a full-width pill below), Reassurance below it in white with
 *   cyan checks.
 */
export default function DemoBand() {
  return (
    <section
      id="see-it"
      data-surface="spot"
      data-chapter="05"
      aria-labelledby="see-it-title"
      className="see-it section-pad relative isolate overflow-x-clip"
    >
      <div aria-hidden="true" className="see-it-flood absolute inset-0 -z-1" />

      <div className="page-grid">
        <div className="relative col-span-full">
          <span aria-hidden="true" data-inview="rule" className="block h-px bg-(--rule)" />
          <RegistrationMark className="absolute -left-3 -top-3 size-6" />
        </div>
        <p aria-hidden="true" className="label col-span-full mt-6">
          05
        </p>

        <div className="col-span-full mt-10 lg:col-span-8 lg:mt-16">
          <SplitHeading as="h2" id="see-it-title" className="fs-statement text-gradient max-w-[12ch]">
            {demoBand.title}
          </SplitHeading>
        </div>

        <div className="fs-lead col-span-full mt-8 space-y-4 text-(--fg-2) md:col-span-5 lg:col-span-6 lg:row-start-4">
          {demoBand.body.map((p, i) => (
            <p key={i} data-inview="rise" style={{ "--i": i } as CSSProperties}>
              {p}
            </p>
          ))}
        </div>

        <div className="col-span-full mt-10 flex flex-col items-stretch gap-5 md:col-span-3 md:col-start-6 md:mt-8 md:items-center md:self-center lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-3 lg:mt-10">
          <RingCta />
          <Reassurance className="justify-center text-white" iconClassName="text-cyan" />
        </div>
      </div>
    </section>
  );
}
