import Reveal from "@/components/fx/Reveal";
import { clients } from "@/lib/content";

/**
 * Social proof directly under the hero (research-cro.md R7). Static grid, no marquee:
 * auto-moving logos need a pause control (WCAG 2.2.2) and hide brands half the time.
 * Logos are normalised by visual weight: wide marks get a lower height than square ones.
 */
export default function Clients() {
  return (
    <section id="customers" aria-labelledby="clients-title" className="relative">
      <div className="container-x">
        <div className="hairline" />
        <div className="py-12 sm:py-14">
          <h2 id="clients-title" className="text-center text-sm font-bold uppercase tracking-[0.16em] text-sand/65">
            {clients.title}
          </h2>
          <Reveal as="ul" className="mt-9 grid grid-cols-3 items-center gap-x-6 gap-y-9 sm:gap-x-10 lg:grid-cols-6" y={16} stagger={0.06}>
            {clients.logos.map((logo) => {
              const ratio = logo.w / logo.h;
              // Square-ish logos need more height to look as big as wide wordmarks.
              const height = ratio < 1.5 ? 44 : ratio > 3.5 ? 26 : 36;
              return (
                <li key={logo.name} data-reveal-item className="flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, no optimisation needed */}
                  <img
                    src={`/img/logos/${logo.file}`}
                    alt={logo.name}
                    width={Math.round(height * ratio)}
                    height={height}
                    loading="lazy"
                    decoding="async"
                    className="max-w-full opacity-70 transition-opacity duration-300 hover:opacity-100"
                    style={{ height, width: "auto" }}
                  />
                </li>
              );
            })}
          </Reveal>
        </div>
        <div className="hairline" />
      </div>
    </section>
  );
}
