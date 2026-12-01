// index.html is the app (a Design Component page); public/ holds its runtime (support.js, vendor/react*).
// On `make dev`, a .md under this folder opened with ?src= can be written back by Save / Auto-save (PUT).
import { defineConfig } from 'vite';
import { readFile, rename, stat, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const root = process.cwd();
const LOOPBACK = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

const saveBack = {
  name: 'faq-save-back',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (!/\.md$/i.test(path)) return next();
      const file = resolve(root, '.' + path);
      if (!file.startsWith(root + sep) || file.includes(sep + 'node_modules' + sep)) return next();
      if (!(await stat(file).then((s) => s.isFile(), () => false))) return next();
      // Only this machine's pages: DNS rebinding (Host) and other sites (Origin) are refused.
      const origin = req.headers.origin;
      if (!LOOPBACK.test(req.headers.host ?? '') || (origin !== undefined && new URL(origin).host !== req.headers.host)) {
        return res.writeHead(403).end('Forbidden');
      }
      try {
        if (req.method === 'PUT') {
          const chunks = [];
          for await (const c of req) chunks.push(c);
          const tmp = file + '.faq-tmp';
          await writeFile(tmp, Buffer.concat(chunks));
          await rename(tmp, file); // whole file or nothing
          return res.writeHead(204).end();
        }
        if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
        // x-faq-writable tells the app that Save can PUT the file back to this URL.
        res.writeHead(200, { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'no-store', 'x-faq-writable': '1' });
        res.end(req.method === 'HEAD' ? undefined : await readFile(file));
      } catch (e) {
        res.writeHead(500).end(e.message);
      }
    });
  },
};

export default defineConfig({
  base: './', // works at any Pages path (https://<you>.github.io/faq/)
  plugins: [saveBack],
});
