import { Fragment } from "react";
import { band } from "@/lib/content";
import ScrollBand from "@/components/fx/ScrollBand";
import { RegistrationMark } from "@/components/ui/Marks";

/**
 * Interlude band between 04 and 05 (SPEC §4.7). Decorative: a <div aria-hidden> (content.ts marks
 * the band decorative), no section, no heading. Server component; ScrollBand is the client leaf.
 *
 * - Two rows of band[] in Manrope 200 at clamp(4rem, 2rem + 12vw, 13rem), moving in opposite
 *   directions on one scrub (ScrollBand: one ScrollTrigger, transform only, half travel below 1024).
 * - Words alternate filled night / outlined (1px stroke, transparent fill), with a 0.5em
 *   RegistrationMark between them; the second row starts on the other phase.
 * - The second row only shows ≥1024 with scroll effects on (fxl, app/styles/s-usecases-band.css):
 *   phones, reduced motion, the site toggle and FX_LITE get one static row, clipped.
 */
function Row({ phase, dir }: { phase: 0 | 1; dir?: "right" }) {
  return (
    <p
      data-band-row=""
      data-dir={dir}
      className="band-row flex w-max items-center whitespace-nowrap pl-(--margin) text-[clamp(4rem,2rem+12vw,13rem)] font-extralight leading-none tracking-[-0.04em]"
    >
      {band.map((word, i) => (
        <Fragment key={word}>
          <span className={(i + phase) % 2 === 0 ? "text-(--fg)" : "band-outline"}>{word}</span>
          <RegistrationMark className="mx-[0.3em] size-[0.5em]" />
        </Fragment>
      ))}
    </p>
  );
}

export default function Interlude() {
  return (
    <div aria-hidden="true" data-surface="paper" className="interlude overflow-x-clip py-(--space-block)">
      <ScrollBand className="flex flex-col gap-[clamp(0.5rem,1vw,1.5rem)]" offset={2} distance={12}>
        <Row phase={0} />
        <Row phase={1} dir="right" />
      </ScrollBand>
    </div>
  );
}
