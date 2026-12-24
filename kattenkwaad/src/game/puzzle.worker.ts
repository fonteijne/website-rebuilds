import { generate } from './generator.ts';
import type { TierId } from './types.ts';

self.onmessage = ({ data }: MessageEvent<{ tier: TierId; level: number }>) => {
  self.postMessage(generate(data.tier, data.level));
};
