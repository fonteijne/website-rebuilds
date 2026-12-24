// Maakt de PNG-iconen uit public/icon.svg. Nodig: Playwright met Chromium (globaal of via npx).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const svg = readFileSync('public/icon.svg', 'utf8');
// iOS en maskable iconen worden door het systeem afgerond: geen eigen ronde hoeken.
const square = svg.replace(' rx="112"', '').replace(/V0h144[^z]*z/, 'V0h256v512H0z');

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, source] of [
  ['icon-192', 192, svg],
  ['icon-512', 512, svg],
  ['apple-touch-icon', 180, square],
  ['icon-maskable-512', 512, square.replace('translate(76 82) scale(3.6)', 'translate(116 122) scale(2.8)')],
]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px}</style>${source}`);
  await page.screenshot({ path: `public/${name}.png`, omitBackground: true });
}
await browser.close();
