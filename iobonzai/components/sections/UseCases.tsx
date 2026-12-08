import SectionHeading from "@/components/ui/SectionHeading";
import StickyShowcase, { type ShowcaseItem } from "@/components/fx/StickyShowcase";
import { useCases } from "@/lib/content";
import { images, type ImageKey } from "@/lib/images";

/**
 * Max rendered width (CSS px) for the small source screenshots, so they are shown at (about)
 * their native size instead of being upscaled to the frame. The large ones simply fill the frame.
 */
const MAX_WIDTH: Partial<Record<ImageKey, number>> = {
  useSearch: 560,
  useCms: 420,
  useHubspot: 360,
};

/**
 * Optical centring ([x, y] in % of the image box): the search bar and the CMS tile grid sit
 * off-centre in their transparent source canvases (measured from the alpha channel).
 */
const NUDGE: Partial<Record<ImageKey, readonly [number, number]>> = {
  useSearch: [15, 0],
  useCms: [11, -5],
};

/**
 * Old anchors that must keep working (the live site links to "#cms-intigration", a typo).
 * Structural, not copy, so it lives here rather than in lib/content.ts.
 */
const LEGACY_ANCHORS: Record<string, readonly string[]> = {
  "cms-integration": ["cms-intigration"],
};

/**
 * "What our clients use iO Bonzai for": five use cases. On desktop a sticky screenshot frame
 * follows the text on the left; on smaller screens they are stacked cards (see StickyShowcase).
 * Server component: copy and image metadata are passed as props; only the scroll logic is client JS.
 */
export default function UseCases() {
  const items: ShowcaseItem[] = useCases.items.map((item) => {
    const key = item.image as ImageKey;
    return {
      id: item.id,
      kicker: item.kicker,
      title: item.title,
      body: item.body,
      image: images[key],
      alt: item.alt,
      maxWidth: MAX_WIDTH[key],
      nudge: NUDGE[key],
      aliases: LEGACY_ANCHORS[item.id],
    };
  });

  return (
    <section id="use-cases" aria-labelledby="use-cases-title" className="section-y relative">
      <div className="container-x">
        <SectionHeading id="use-cases-title" eyebrow={useCases.eyebrow} title={useCases.title} />
        <StickyShowcase className="mt-12 sm:mt-16 lg:mt-14" items={items} />
      </div>
    </section>
  );
}
