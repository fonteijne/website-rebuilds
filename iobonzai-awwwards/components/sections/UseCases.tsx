import { getImageProps } from "next/image";
import { useCases } from "@/lib/content";
import { images, type ImageKey } from "@/lib/images";
import ChapterOpener from "@/components/ui/ChapterOpener";
import UseCaseIndex, { type UseCaseItem } from "@/components/fx/UseCaseIndex";

/**
 * Old anchors that must keep working (the live site links to "#cms-intigration", a typo).
 * Structural, not copy, so it lives here rather than in lib/content.ts (site 1).
 */
const LEGACY_ANCHORS: Partial<Record<string, readonly string[]>> = {
  "cms-integration": ["cms-intigration"],
};

/**
 * Optical centring ([x, y] in % of the image box): the search bar and the CMS tile grid sit
 * off-centre in their transparent source canvases (site 1, measured from the alpha channel).
 */
const NUDGE: Partial<Record<ImageKey, readonly [number, number]>> = {
  useSearch: [15, 0],
  useCms: [11, -5],
};

/**
 * Demo picks (SPEC §3.14, P2, cut first). false = no PickToggle in the cards; the snap row then
 * becomes a focusable scroller itself (tabIndex 0), as the spec asks when the cards hold nothing
 * focusable.
 */
const PICKS = true;

/**
 * 04 Use cases `#use-cases` (paper), "The Index" (SPEC §4.6). Server component; the client leaf is
 * UseCaseIndex (one DOM: the index + sticky figure stack at ≥1024, the snap row below).
 */
export default function UseCases() {
  const items: UseCaseItem[] = useCases.items.map((item) => {
    const key = item.image as ImageKey;
    // next/image's props on the server (lazy, srcset via the optimizer, quality from the allowlist):
    // the client island renders plain <img>s, so the Image component ships no JS.
    const img = (alt: string, sizes: string) => getImageProps({ src: images[key], alt, sizes, quality: 75 }).props;
    return {
      id: item.id,
      kicker: item.kicker,
      title: item.title,
      body: item.body,
      figure: img(item.alt, "(max-width: 767px) 85vw, 60vw"),
      shot: img("", "34vw"),
      nudge: NUDGE[key],
      aliases: LEGACY_ANCHORS[item.id],
    };
  });

  return (
    <section
      id="use-cases"
      data-surface="paper"
      data-chapter="04"
      aria-labelledby="use-cases-title"
      className="section-pad relative overflow-x-clip"
    >
      <ChapterOpener
        n="04"
        label={useCases.eyebrow}
        titleId="use-cases-title"
        title={useCases.title}
        gradient="ink"
        layout="stack"
      />
      <UseCaseIndex items={items} picks={PICKS} className="mt-12 lg:mt-24" />
    </section>
  );
}
