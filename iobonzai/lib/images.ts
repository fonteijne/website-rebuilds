/**
 * Static image imports: next/image gets intrinsic width/height (no CLS) and a
 * blur placeholder at build time. Sources are pre-resized WebP files in /images
 * (originals from iobonzai.com theme assets, see README).
 */
import heroBonzai from "@/images/hero-bonzai.webp";
import reasonShadowIt from "@/images/reason-shadow-it.webp";
import reasonLiteracy from "@/images/reason-literacy.webp";
import reasonModels from "@/images/reason-models.webp";
import reasonOutcomes from "@/images/reason-outcomes.webp";
import useChat from "@/images/use-chat.webp";
import useGeo from "@/images/use-geo.webp";
import useSearch from "@/images/use-search.webp";
import useCms from "@/images/use-cms.webp";
import useHubspot from "@/images/use-hubspot.webp";

export const images = {
  heroBonzai,
  reasonShadowIt,
  reasonLiteracy,
  reasonModels,
  reasonOutcomes,
  useChat,
  useGeo,
  useSearch,
  useCms,
  useHubspot,
} as const;

export type ImageKey = keyof typeof images;
