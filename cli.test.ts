// The `faq` CLI as the project template drives it: card, badge, and serving a file whose Save writes it back.
import { expect, test } from 'bun:test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Faq, badgeSvg, faqCard } from './card.mjs';

const BIN = new URL('./bin/faq.mjs', import.meta.url).pathname;
const example = readFileSync(new URL('./examples/acme-faq/faq.md', import.meta.url), 'utf8');

test('card: questions as the number, the top tags as the legend', () => {
  const c = faqCard(Faq.parseFaq(example), '2026-12-01', { label: 'faq.md' });
  expect(c.heading).toEqual({ primary: '10', label: 'questions' });
  expect(c.status).toEqual({ label: '10 tags', tone: 'good' });
  expect(c.legend.length).toBe(4);
  for (const l of c.legend) expect(c.report[l.id]).toBeGreaterThan(0);
});

test('an empty FAQ (the template starter) reads and makes an Empty card', () => {
  const faq = Faq.parseFaq('# FAQ\n');
  expect(faqCard(faq, 'd', {}).status.label).toBe('Empty');
  expect(badgeSvg(faq)).toContain('FAQ | 0 questions');
});

test('faq card / badge write beside the file, linking to FAQ_SRC', () => {
  const dir = mkdtempSync(join(tmpdir(), 'faq-'));
  writeFileSync(join(dir, 'faq.md'), example);
  const env = { ...process.env, FAQ_SRC: 'https://x.github.io/y/docs/faq/faq.md' };
  for (const cmd of ['card', 'badge']) expect(spawnSync('node', [BIN, cmd, join(dir, 'faq.md')], { env }).status).toBe(0);
  const card = JSON.parse(readFileSync(join(dir, 'card.json'), 'utf8'));
  expect(card.source.url).toBe('https://aaronp.github.io/faq/?src=https://x.github.io/y/docs/faq/faq.md');
  expect(readFileSync(join(dir, 'badge.svg'), 'utf8')).toStartWith('<svg');
  expect(spawnSync('node', [BIN, 'card', join(dir, 'nope.md')]).status).toBe(1);
});

test('faq <file> serves the app and the file, and Save (PUT) writes it back', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'faq-'));
  writeFileSync(join(dir, 'faq.md'), '# FAQ\n');
  const child = spawn('node', [BIN, join(dir, 'faq.md')], { env: { ...process.env, PORT: '0', NO_OPEN: '1' } });
  try {
    const url: string = await new Promise((ok, fail) => {
      child.stdout.on('data', (d) => { const m = String(d).match(/https?:\/\/\S+/); if (m) ok(m[0]); });
      child.on('exit', () => fail(new Error('faq exited')));
    });
    expect(url).toEndWith('/?src=faq.md');
    const base = new URL('/', url).href;
    expect(await (await fetch(base)).text()).toContain('data-dc-script');
    expect((await fetch(base + 'support.js')).status).toBe(200);
    const get = await fetch(base + 'faq.md');
    expect(get.headers.get('x-faq-writable')).toBe('1');
    expect((await fetch(base + 'faq.md', { method: 'PUT', body: '# Saved\n' })).status).toBe(204);
    expect(readFileSync(join(dir, 'faq.md'), 'utf8')).toBe('# Saved\n');
    expect((await fetch(base + 'faq.md', { method: 'PUT', body: 'x', headers: { origin: 'https://evil.com' } })).status).toBe(403);
    expect((await fetch(base + 'package.json')).status).toBe(404);
  } finally {
    child.kill();
  }
});
