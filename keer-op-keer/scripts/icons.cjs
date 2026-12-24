// Maakt de PNG-iconen uit public/icon.svg. Vereist een beschikbare Playwright met Chromium.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '../public');
const svg = fs.readFileSync(path.join(dir, 'icon.svg'), 'utf8');
const square = svg.replace(' rx="22"', '');

(async () => {
  const browser = await chromium.launch();
  for (const [name, size, source, scale] of [
    ['icon-192.png', 192, svg, 1],
    ['icon-512.png', 512, svg, 1],
    ['icon-maskable-512.png', 512, square, 0.86],
    ['apple-touch-icon.png', 180, square, 1],
  ]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    const background = source === square ? '#000' : 'transparent';
    await page.setContent(
      `<style>body{margin:0;background:${background}}svg{display:block;width:${size}px;transform:scale(${scale})}</style>${source}`,
    );
    await page.screenshot({ path: path.join(dir, name), omitBackground: true });
  }
  await browser.close();
})();
