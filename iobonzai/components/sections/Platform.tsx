import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import Icon, { type IconName } from "@/components/ui/Icon";
import Reveal from "@/components/fx/Reveal";
import ProductTabs from "@/components/fx/ProductTabs";
import { platform, useCases, type ProductId } from "@/lib/content";
import { images, type ImageKey } from "@/lib/images";

type Product = (typeof platform.products)[number];

const ICON: Record<ProductId, IconName> = { chat: "chat", apps: "grid", connect: "layers" };
const VISUAL: Record<ProductId, ImageKey> = { chat: "useChat", apps: "useGeo", connect: "useCms" };

/**
 * Panel surfaces follow the live-site USP cards (to bottom right): chat night→deep,
 * apps deep→mauve, connect mauve→night. Connect starts on a mauve/night mix (#443e47)
 * instead of pure mauve so body copy keeps ≥ 4.5:1 (sand/80 on pure mauve is ~3.6:1).
 * Opaque colours only: the border-box hairline layer sits underneath.
 */
const SURFACE: Record<ProductId, string> = {
  chat: "linear-gradient(to bottom right, var(--color-night) 10%, var(--color-deep))",
  apps: "linear-gradient(to bottom right, var(--color-deep) 15%, var(--color-mauve))",
  connect: "linear-gradient(to bottom right, #443e47, var(--color-night) 85%)",
};
const HAIRLINE =
  "linear-gradient(135deg, rgb(220 200 194 / 0.5), rgb(220 200 194 / 0.06) 45%, rgb(174 206 248 / 0.22))";

/** Alt text comes from the use-case copy that describes the same screenshot. */
const altFor = (key: ImageKey) => useCases.items.find((item) => item.image === key)?.alt ?? "";

/**
 * "Introducing iO Bonzai": the three building blocks as accessible tabs.
 * Server component; only the tab mechanics (ProductTabs) run on the client.
 */
export default function Platform() {
  return (
    <section id="platform" aria-labelledby="platform-title" className="section-y relative isolate">
      {/* Cobalt glow behind the heading (live site: blurred ellipse; here a cheap radial gradient). */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[46rem] overflow-hidden">
        <Reveal y={0} className="absolute left-1/2 top-[2rem] -translate-x-1/2 sm:top-[3rem]">
          <div className="glow-cobalt h-[22rem] w-[46rem] sm:h-[28rem] sm:w-[76rem]" />
        </Reveal>
      </div>

      <div className="container-x">
        <SectionHeading
          id="platform-title"
          align="center"
          eyebrow={platform.eyebrow}
          title={platform.title}
          lead={platform.lead}
        />

        <ProductTabs
          className="mt-12 sm:mt-16 lg:mt-20"
          idPrefix="platform"
          labelledBy="platform-title"
          tabs={platform.products.map((p) => ({
            id: p.id,
            name: p.name,
            nameStrong: p.nameStrong,
            tagline: p.tagline,
            icon: <Icon name={ICON[p.id]} className="size-[1.35rem]" />,
          }))}
          panels={platform.products.map((p) => (
            <ProductPanel key={p.id} product={p} />
          ))}
        />
      </div>
    </section>
  );
}

function ProductPanel({ product: p }: { product: Product }) {
  const image = images[VISUAL[p.id]];
  return (
    <div
      className="relative isolate overflow-hidden rounded-[var(--radius-panel)] border border-transparent p-6 sm:p-10 lg:p-12"
      style={{ background: `${SURFACE[p.id]} padding-box, ${HAIRLINE} border-box` }}
    >
      {/* Soft top-right highlight. */}
      <div aria-hidden className="glow-cyan pointer-events-none absolute -right-28 -top-36 -z-10 size-[26rem] opacity-70" />

      {/* Tagline lives in the tab on lg; on phones the pill only says "Chat", so repeat it here. */}
      <p data-tab-item className="mb-4 text-sm font-bold text-sky lg:hidden">
        {p.tagline}
      </p>

      {/* lg min-heights = the longest copy (Connect), so switching tabs never makes the panel jump. */}
      <h3 data-tab-item className="text-h3 text-gradient max-w-[34ch] pb-[0.1em] text-balance lg:min-h-[2.54em]">
        {p.outcome}
      </h3>

      <p data-tab-item className="mt-4 max-w-2xl text-pretty text-sand/80 lg:min-h-[6.8em] xl:min-h-[5.1em]">
        {p.body}
      </p>

      <ul data-tab-item className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4 lg:min-h-[2.6rem]">
        {p.bullets.map((b) => (
          <li key={b} className="flex items-start gap-2.5 text-[0.9375rem] font-bold leading-snug text-sand/90">
            <Icon name="check" className="mt-px size-5 shrink-0 text-cyan" />
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <div data-tab-item className="mt-7">
        <Link href={p.cta.href} className="link-arrow group">
          {p.cta.label}
          <Icon name="arrow" strokeWidth={2} className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Product visual: one consistent frame (soft gradient, hairline, contained image) for all three. */}
      <div
        data-tab-item
        className="relative mt-9 aspect-[16/10] overflow-hidden rounded-2xl border border-sand/12 bg-[radial-gradient(120%_85%_at_50%_0%,rgb(174_206_248/0.12),transparent_62%),linear-gradient(180deg,rgb(255_255_255/0.05),rgb(255_255_255/0.01))] sm:aspect-[2/1] lg:mt-10"
      >
        {p.id === "connect" ? (
          <>
            {/* Decorative: tool "pills" wired together, to the right of the content-tools grid. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative SVG, no optimisation needed */}
            <img
              src="/img/visuals/usp-connect-visual.svg"
              alt=""
              aria-hidden
              width={383}
              height={204}
              loading="lazy"
              decoding="async"
              className="absolute right-0 top-1/2 h-auto w-[58%] -translate-y-1/2 opacity-80 [mask-image:linear-gradient(to_right,transparent,#000_28%)]"
            />
            <div className="relative flex h-full items-center pl-[7%]">
              <Image
                src={image}
                alt={altFor(VISUAL[p.id])}
                placeholder="blur"
                quality={75}
                sizes="(min-width: 1280px) 380px, (min-width: 1024px) 270px, 48vw"
                className="h-auto w-[50%] object-contain"
              />
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center p-3 sm:p-5 lg:p-6">
            <Image
              src={image}
              alt={altFor(VISUAL[p.id])}
              placeholder="blur"
              quality={75}
              sizes="(min-width: 1280px) 680px, (min-width: 1024px) 56vw, 88vw"
              className="h-full w-auto max-w-full object-contain"
            />
          </div>
        )}
      </div>
    </div>
  );
}
