#!/usr/bin/env node
// faq <faq.md | dir>: serves the app on localhost with the file's folder beside it, then opens the file.
// Files are re-read on every request; Save (Ctrl/⌘ S) and Auto-save write an existing .md in that folder back (PUT).
// faq card <faq.md> [out-dir]: writes card.json, the FAQ as a dashboard card (out-dir defaults to the file's folder).
// faq badge <faq.md> [out-dir]: writes badge.svg.
// The card links to the app at FAQ_HOST (default https://aaronp.github.io/faq/) with ?src=FAQ_SRC,
// where FAQ_SRC is where the published file lives (default: the path given, relative to FAQ_HOST).
import { createServer } from 'node:http';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mdHandler } from '../server.mjs';

const app = fileURLToPath(new URL('..', import.meta.url));
const [cmd, ...args] = process.argv.slice(2);

if (cmd === 'card' || cmd === 'badge') {
  const [md, out = dirname(md ?? '')] = args;
  if (!md) { console.error(`Usage: faq ${cmd} <faq.md> [out-dir]`); process.exit(1); }
  try {
    const { Faq, faqCard, faqLink, badgeSvg, FAQ_HOST } = await import('../card.mjs');
    const faq = Faq.parseFaq(await readFile(md, 'utf8'));
    const source = { label: md, url: faqLink(process.env.FAQ_HOST || FAQ_HOST, process.env.FAQ_SRC || md) };
    const [name, body] = cmd === 'card'
      ? ['card.json', JSON.stringify(faqCard(faq, new Date().toLocaleDateString('en-CA'), source), null, 2) + '\n']
      : ['badge.svg', badgeSvg(faq) + '\n'];
    await writeFile(join(out, name), body);
    console.log(`Wrote ${join(out, name)}`);
    process.exit(0);
  } catch (e) {
    console.error(`faq: ${md}: ${e.message}`);
    process.exit(1);
  }
}

if (!cmd || cmd === '-h' || cmd === '--help') {
  console.error('Usage: faq <faq.md | dir>   (PORT=8000 to pick the port, NO_OPEN=1 to skip opening a browser)');
  console.error('       faq card <faq.md> [out-dir]    (writes card.json)');
  console.error('       faq badge <faq.md> [out-dir]   (writes badge.svg)');
  process.exit(cmd ? 0 : 1);
}

const target = resolve(cmd);
const isDir = await stat(target).then((s) => s.isDirectory(), (e) => { console.error(`faq: cannot read ${cmd}: ${e.message}`); process.exit(1); });
const root = isDir ? target : dirname(target);
const APP = { '/': 'index.html', '/support.js': 'public/support.js', '/vendor/react.js': 'public/vendor/react.js', '/vendor/react-dom.js': 'public/vendor/react-dom.js' };
const md = mdHandler(root);

const handler = (req, res) => md(req, res, async () => {
  const rel = APP[new URL(req.url, 'http://x').pathname];
  if (rel === undefined || (req.method !== 'GET' && req.method !== 'HEAD')) return res.writeHead(404).end('Not found');
  const type = rel.endsWith('.html') ? 'text/html' : 'text/javascript';
  res.writeHead(200, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }).end(await readFile(join(app, rel)));
});
const server = createServer(handler);

server.listen(Number(process.env.PORT ?? 0), '127.0.0.1', () => {
  const { port } = server.address();
  // Also answer on ::1 so http://localhost:<port> works; skipped if IPv6 loopback is unavailable.
  createServer(handler).on('error', () => {}).listen(port, '::1');
  const url = `http://localhost:${port}/` + (isDir ? '' : `?src=${encodeURIComponent(basename(target))}`);
  console.log(`Serving ${cmd} at ${url}  (Ctrl-C to stop)`);
  if (process.env.NO_OPEN) return;
  const [open, argv] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  spawn(open, argv, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
});
