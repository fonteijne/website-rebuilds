import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/**
 * Schrijft dist/sw.js met de lijst van alle gebouwde bestanden, zodat het spel
 * na het eerste bezoek volledig offline werkt. Elke andere build krijgt een
 * andere versie en dus een nieuwe cache.
 */
function serviceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'kattenkwaad-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    // writeBundle draait alleen na een geslaagde build, zodat echte fouten zichtbaar blijven.
    writeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
        .map((entry) => join(entry.parentPath, entry.name))
        .sort();
      const template = readFileSync('src/sw.js', 'utf8');
      const hash = createHash('sha256').update(template);
      files.forEach((file) => hash.update(file).update(readFileSync(file)));
      const urls = files
        .map((file) => `/${relative(outDir, file).split(sep).join('/')}`)
        .map((url) => (url === '/index.html' ? '/' : url));
      writeFileSync(
        join(outDir, 'sw.js'),
        template
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace("['__FILES__']", JSON.stringify(urls)),
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker()],
  worker: { format: 'es' },
});
