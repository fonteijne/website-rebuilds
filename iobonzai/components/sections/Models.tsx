import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/fx/Reveal";
import { models } from "@/lib/content";

/**
 * Model choice: a compact proof strip. Static tiles instead of the live site's marquee
 * (auto-moving content needs a pause control, WCAG 2.2.2, and hides logos half the time).
 */
export default function Models() {
  const lastIndex = models.logos.length - 1;
  return (
    <section id="models" aria-labelledby="models-title" className="relative py-16 sm:py-20 lg:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <SectionHeading
            id="models-title"
            eyebrow={models.eyebrow}
            title={models.title}
            className="lg:col-span-7"
          />
          <Reveal y={16} className="lg:col-span-5 lg:pb-2">
            <p className="max-w-xl text-pretty text-sand/80 lg:text-[1.0625rem]">{models.body}</p>
          </Reveal>
        </div>

        <Reveal as="ul" y={20} stagger={0.07} className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 md:grid-cols-5">
          {models.logos.map((logo, i) => {
            const ratio = logo.w / logo.h;
            // The SVGs carry ~40% vertical padding, so a 60px box shows a ~30px mark.
            // Wide wordmarks (Anthropic, DeepSeek) read bigger than compact ones: trim them a little.
            const wide = ratio > 2.2;
            const height = wide ? 54 : 60;
            return (
              <li
                key={logo.name}
                data-reveal-item
                className={`card-night group relative grid h-24 place-items-center overflow-hidden px-4 sm:h-28 lg:h-32 xl:h-36 ${
                  i === lastIndex ? "col-span-2 md:col-span-1" : ""
                }`}
              >
                {/* Hover sheen (opacity only). */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_70%_at_50%_0%,rgb(174_206_248/0.12),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, no optimisation needed */}
                <img
                  src={`/img/logos/${logo.file}`}
                  alt={logo.name}
                  width={Math.round(height * ratio)}
                  height={height}
                  loading="lazy"
                  decoding="async"
                  className={`relative w-auto max-w-full object-contain opacity-75 transition-opacity duration-300 group-hover:opacity-100 ${
                    wide ? "h-[42px] md:h-9 lg:h-[50px] xl:h-[54px]" : "h-12 md:h-10 lg:h-14 xl:h-[60px]"
                  }`}
                />
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
