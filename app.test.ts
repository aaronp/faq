// The FAQ logic, straight from the app page (it only needs a component base class to load).
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const js = html.split('<script type="text/x-dc" data-dc-script')[1].split('>').slice(1).join('>').split('</script>')[0];
const C = new Function('DCLogic', `${js}\nreturn Component;`)(class {});

test('the example round-trips through parse and serialize', () => {
  const md = readFileSync(new URL('./examples/acme-faq/faq.md', import.meta.url), 'utf8');
  const faq = C.parseFaq(md);
  expect(faq.entries.length).toBeGreaterThan(3);
  expect(C.serializeFaq(faq.title, faq.entries)).toBe(md);
});

test('a broken file says which line', () => {
  expect(() => C.parseFaq('# T\nstray\n## Q\n\nA')).toThrow(/Line 2/);
});

test('tags are optional, and an old "category:" line is read and dropped', () => {
  const faq = C.parseFaq('# T\n\n## Q?\ncategory: Old\ntags: a, b\n\nA.\n\n## R?\n\nB.\n');
  expect(faq.entries.map((e) => e.tags)).toEqual([['a', 'b'], []]);
  expect(C.serializeFaq(faq.title, faq.entries)).not.toContain('category');
});

test('query params: src, theme (known only), q and tags, keeping others', () => {
  expect(C.fromQuery('?src=examples/a.md&theme=lean&q=export&tags=a,b')).toEqual({ src: 'examples/a.md', theme: 'lean', query: 'export', tags: ['a', 'b'] });
  expect(C.fromQuery('?theme=nope').theme).toBe(null);
  expect(C.toQuery('https://x.io/a.md', { theme: 'aurora', query: '', tags: ['a', 'b'] }, '?keep=1&q=old')).toBe('?keep=1&src=https://x.io/a.md&theme=aurora&tags=a,b');
});

test('GitHub blob links are fetched raw; relative src resolves against the page', () => {
  expect(C.rawUrl('https://github.com/me/repo/blob/main/faq.md', 'https://a.io/')).toBe('https://raw.githubusercontent.com/me/repo/main/faq.md');
  expect(C.rawUrl('examples/faq.md', 'https://a.io/faq/?src=x')).toBe('https://a.io/faq/examples/faq.md');
});
