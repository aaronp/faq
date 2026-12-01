// Serves the .md files under `root` and takes them back (PUT) for Save and Auto-save; used by `faq` and `make dev`.
// A GET sends x-faq-writable, which tells the app that Save can PUT the file back to the same URL.
// Only loopback pages: another Host (DNS rebinding) or another site's Origin is refused.
import { readFile, rename, stat, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const LOOPBACK = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

/** A connect-style middleware: answers for existing .md files inside root, calls next() for anything else. */
export function mdHandler(root) {
  return async (req, res, next) => {
    let path;
    try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return res.writeHead(400).end('Bad request'); }
    if (!/\.md$/i.test(path)) return next();
    const file = resolve(root, '.' + path);
    if (!file.startsWith(root + sep) || file.includes(sep + 'node_modules' + sep)) return next();
    if (!(await stat(file).then((s) => s.isFile(), () => false))) return next();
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
      if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end('Method not allowed');
      res.writeHead(200, { 'content-type': 'text/markdown; charset=utf-8', 'cache-control': 'no-store', 'x-faq-writable': '1' });
      res.end(req.method === 'HEAD' ? undefined : await readFile(file));
    } catch (e) {
      res.writeHead(500).end(e.message);
    }
  };
}
