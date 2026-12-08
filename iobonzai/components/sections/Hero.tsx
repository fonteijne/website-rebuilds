import Image from "next/image";
import Link from "next/link";
import { hero } from "@/lib/content";
import { images } from "@/lib/images";
import Icon, { type IconName } from "@/components/ui/Icon";
import Magnet from "@/components/fx/Magnet";
import HeroMock from "@/components/fx/HeroMock";
import HeroParallax from "@/components/fx/HeroParallax";
import Reassurance from "@/components/ui/Reassurance";

/**
 * Hero: clarity in five seconds (research-cro.md R1-R5).
 * - H1 + lead + primary CTA are server-rendered and visible on first paint; the H1 only
 *   gets the CSS `.hero-line` keyframe (never GSAP) so the LCP is not held back by hydration.
 * - The bonsai visual is the brand image of iobonzai.com; it is the only `preload` image.
 * - HeroMock (client) recreates the real Bonzai Chat UI and animates once.
 * - Short laptop viewports (661-720 px tall inside a browser): less top padding so the CTAs stay
 *   above the fold. A second tier up to 660 px (1366x768 with taskbar + bookmarks bar ≈ 1366x617,
 *   1280x649, 1280x720 screens ≈ 1280x577, 1024x600 netbooks/tablets): less padding, tighter gaps
 *   and a slightly smaller H1; the primary CTA then ends at 557-583 px. The ranges don't overlap,
 *   so the result doesn't depend on the CSS order of the variants.
 */
export default function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-36 lg:[@media(min-height:661px)_and_(max-height:720px)]:pt-28 lg:[@media(max-height:660px)]:pt-24"
    >
      {/* Atmosphere: faint grid + cobalt glow (radial gradients, no blur filters). */}
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-x-0 top-0 h-[52rem] opacity-60" />
      <div
        aria-hidden
        className="glow-cobalt pointer-events-none absolute -right-[20rem] top-[8rem] h-[44rem] w-[64rem] opacity-70 lg:-right-[8rem] lg:top-[2rem]"
      />

      <div className="container-x relative grid items-center gap-14 pb-16 sm:pb-20 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-10 lg:pb-28">
        <div className="relative z-10 max-w-2xl">
          <p className="chip hero-fade mb-7 text-[0.8rem] text-sand/85 lg:[@media(max-height:660px)]:mb-5">
            <span aria-hidden className="size-1.5 rounded-full bg-cyan shadow-[0_0_0_4px_rgb(143_224_255/0.15)]" />
            {hero.eyebrow}
          </p>

          {/* Own clamps so the designed 3-line break holds: below 376px (320-375 phones) and at lg+,
              where it also keeps the CTAs above the fold on laptops. */}
          <h1
            id="hero-title"
            className="text-display text-balance max-[23.5rem]:text-[clamp(2rem,10.6vw,2.6rem)] lg:text-[clamp(3.4rem,0.6rem+4.4vw,4.75rem)] lg:[@media(max-height:660px)]:text-[clamp(3rem,0.6rem+3.9vw,4.25rem)]"
          >
            {hero.titleLines.map((line) => (
              <span key={line} className="hero-line text-gradient">
                {line}
              </span>
            ))}
          </h1>

          <p className="text-lead hero-fade mt-7 max-w-xl text-pretty text-sand/80 lg:[@media(max-height:660px)]:mt-5">{hero.lead}</p>

          <div className="hero-fade mt-9 flex flex-col gap-3 sm:flex-row sm:items-center lg:[@media(max-height:660px)]:mt-6">
            <Magnet className="w-full sm:w-auto">
              <Link href={hero.primary.href} className="btn btn-primary w-full sm:w-auto">
                <span>{hero.primary.label}</span>
                <Icon name="arrow" className="btn-arrow size-[1.1em]" strokeWidth={2} />
              </Link>
            </Magnet>
            {/* Same-page anchor: a plain <a>, not next/link, so "/" doesn't prefetch itself and the
                native fragment navigation moves keyboard focus to #platform (Lenis anchors still
                smooth-scroll it; html scroll-padding-top covers reduced motion). */}
            <a href={hero.secondary.href} className="btn btn-ghost w-full sm:w-auto">
              <span>{hero.secondary.label}</span>
              <Icon name="arrow-down" className="size-[1.05em] text-sky" strokeWidth={2} />
            </a>
          </div>
          <p className="hero-fade mt-4 text-sm text-sand/65">
            <Reassurance text={hero.reassurance} />
          </p>

          {/* Below 360px two columns are too narrow ("GDPR-by-" / "design"): one per row. */}
          <ul className="hero-fade mt-10 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-sand/10 pt-7 max-[22.5rem]:grid-cols-1 sm:flex sm:flex-wrap sm:gap-x-7">
            {hero.trust.map((t) => (
              <li key={t.label} className="flex items-center gap-2.5 text-sm text-sand/80">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-sky ring-1 ring-sand/10">
                  <Icon name={t.icon as IconName} className="size-[1.1rem]" />
                </span>
                {t.label}
              </li>
            ))}
          </ul>
        </div>

        {/* Visual: brand bonsai behind the animated product mock. Phones: max-sm:mt-14 keeps the
            crown >= 12px below the trust list at 320-430 (mt-12 left only ~10px at 320). */}
        <HeroParallax className="relative mx-auto w-full max-w-[34rem] max-sm:mt-14 lg:max-w-none">
          <div data-parallax="tree" className="pointer-events-none absolute -inset-x-[18%] -top-[22%] bottom-[18%] sm:-top-[30%]">
            <Image
              src={images.heroBonzai}
              alt=""
              preload
              fetchPriority="high"
              quality={75}
              // The box is 1.36x the column (-inset-x-[18%]): ~59vw on lg, 800px once the container
              // stops growing. Below lg unchanged (110vw), so phones fetch the same file as before.
              sizes="(min-width: 1360px) 800px, (min-width: 1024px) 59vw, 110vw"
              className="hero-fade h-full w-full object-contain opacity-90 max-sm:object-top"
            />
          </div>
          <div data-parallax="mock" className="relative mt-[48%] sm:mt-[30%] lg:mt-[26%]">
            <HeroMock />
          </div>
        </HeroParallax>
      </div>
    </section>
  );
}
