import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import Reassurance from "@/components/ui/Reassurance";
import Reveal from "@/components/fx/Reveal";
import Magnet from "@/components/fx/Magnet";
import FloatingOrbs from "@/components/fx/FloatingOrbs";
import { demoBand } from "@/lib/content";

/**
 * Mid-page demo CTA: one cobalt panel, one action. On the cobalt surface the CTA is the
 * blush secondary pill (cobalt text), as on iobonzai.com. Decoration (grid, glows, chat
 * visual, orbs) is aria-hidden and pointer-events-none.
 */
export default function DemoBand() {
  return (
    <section id="see-it" aria-labelledby="see-it-title" className="section-y relative">
      <div className="container-x">
        <div className="card-cobalt relative isolate overflow-hidden rounded-[var(--radius-panel)] px-6 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20">
          {/* Atmosphere */}
          <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-80" />
          <div
            aria-hidden
            className="glow-cyan pointer-events-none absolute -right-[12rem] -top-[14rem] -z-10 size-[34rem] sm:-right-[8rem] sm:size-[44rem]"
          />
          <div
            aria-hidden
            className="glow-cobalt pointer-events-none absolute -bottom-[16rem] -left-[12rem] -z-10 h-[30rem] w-[44rem] opacity-70"
          />

          {/* Decorative chat visual, bleeding off the right edge (desktop only). */}
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[46%] items-center lg:flex">
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative SVG, no optimisation needed */}
            <img
              src="/img/visuals/usp-chat-visual.svg"
              alt=""
              width={383}
              height={204}
              loading="lazy"
              decoding="async"
              className="h-auto w-full opacity-70 [mask-image:linear-gradient(to_right,transparent,#000_35%)]"
            />
          </div>

          {/* The live site's bubbles; positioned clear of the copy, hidden below md. */}
          <FloatingOrbs
            className="-z-10"
            orbs={[
              // md: top-right corner beside the one-line heading; lg: around the chat visual.
              "left-[86%] top-[10%] size-5 lg:left-[62%] lg:top-[24%] lg:size-6",
              "left-[93%] top-[22%] size-2.5 lg:left-[88%] lg:top-[20%]",
              "left-[81%] top-[21%] size-3.5 lg:left-[84%] lg:top-[70%]",
            ]}
          />

          <div className="relative max-w-2xl lg:max-w-[58%]">
            <SectionHeading id="see-it-title" title={demoBand.title} />

            <Reveal y={16} className="mt-6 space-y-4 text-lead text-sand/85">
              {demoBand.body.map((paragraph) => (
                <p key={paragraph} className="text-pretty">
                  {paragraph}
                </p>
              ))}
            </Reveal>

            {/* The chip (~320px) only fits beside the button from xl; below that it takes its own row,
                where it stays on one line from sm. Below sm the two promises may wrap onto two lines,
                so there it is plain text, not a pill (a wrapped pill keeps its full width and leaves
                an empty end). */}
            <Reveal y={16} className="mt-9 flex flex-col items-start gap-5 sm:mt-10 xl:flex-row xl:items-center xl:gap-6">
              <Magnet>
                <Button href={demoBand.cta.href} variant="secondary" arrow>
                  {demoBand.cta.label}
                </Button>
              </Magnet>
              <p className="chip text-sand/90 max-sm:border-0 max-sm:bg-transparent max-sm:p-0">
                <Reassurance text={demoBand.reassurance} />
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
