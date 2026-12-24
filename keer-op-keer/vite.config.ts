import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Connect, type Plugin } from 'vite';
import { memoryStore, respond } from './server/room.js';

/**
 * Schrijft na de build dist/sw.js op basis van src/sw.js, met de volledige bestandslijst
 * (voor offline gebruik) en een versie op basis van de inhoud.
 */
function serviceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && f.name !== 'sw.js' && !f.name.endsWith('.woff'))
        .map((f) => join(f.parentPath, f.name))
        .sort();
      const template = readFileSync(join(import.meta.dirname, 'src/sw.js'), 'utf8');
      const hash = createHash('sha256').update(template);
      for (const file of files) hash.update(file.slice(outDir.length)).update(readFileSync(file));
      const urls = files
        .map((f) => '/' + relative(outDir, f).split(sep).join('/'))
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

/** Lokaal draait /api/room mee met opslag in het geheugen, zodat samen spelen zonder Redis te testen is. */
function localApi(): Plugin {
  const store = memoryStore();
  const handler: Connect.NextHandleFunction = async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk as Buffer);
    const body = req.method === 'POST' ? Buffer.concat(chunks).toString() : undefined;
    const response = await respond(
      new Request('http://localhost/api/room', { method: req.method, body }),
      store,
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
  };
  return {
    name: 'local-api',
    configureServer: (server) => void server.middlewares.use('/api/room', handler),
    configurePreviewServer: (server) => void server.middlewares.use('/api/room', handler),
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker(), localApi()],
});
