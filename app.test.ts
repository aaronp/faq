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
  expect(C.serializeFaq(faq)).toBe(md);
});

test('a broken file says which line', () => {
  expect(() => C.parseFaq('# T\n\n## Q\n')).toThrow(/line 3/);
});

test('text between the title and the first question is the intro', () => {
  const md = '# T\n\nSome **intro**.\n\n```\n## not a question\n```\n\n## Q?\n\nA.\n';
  const faq = C.parseFaq(md);
  expect(faq.intro).toBe('Some **intro**.\n\n```\n## not a question\n```');
  expect(faq.entries.length).toBe(1);
  expect(C.serializeFaq(faq)).toBe(md);
  expect(C.parseFaq('# T\n\n## Q?\n\nA.\n').intro).toBe('');
  expect(() => C.validateText('## nope', 'The introduction')).toThrow(/introduction line 1/);
});

test('tags are optional, and an old "category:" line is read and dropped', () => {
  const faq = C.parseFaq('# T\n\n## Q?\ncategory: Old\ntags: a, b\n\nA.\n\n## R?\n\nB.\n');
  expect(faq.entries.map((e) => e.tags)).toEqual([['a', 'b'], []]);
  expect(C.serializeFaq(faq)).not.toContain('category');
});

test('query params: src, view, theme (known only), q and tags, keeping others', () => {
  expect(C.fromQuery('?src=examples/a.md&theme=lean&q=export&tags=a,b&view=markdown')).toEqual({ filters: true, view: 'markdown', src: 'examples/a.md', theme: 'lean', query: 'export', tags: ['a', 'b'] });
  expect(C.fromQuery('?view=nope').view).toBe('faq');
  expect(C.fromQuery('?filters=open').filters).toBe(true);
  expect(C.fromQuery('').filters).toBe(false);
  expect(C.fromQuery('?theme=nope').theme).toBe(null);
  expect(C.toQuery('https://x.io/a.md', { view: 'markdown', theme: 'aurora', query: '', tags: ['a', 'b'], filtersOpen: true }, '?keep=1&q=old')).toBe('?keep=1&src=https://x.io/a.md&view=markdown&theme=aurora&tags=a,b');
});

test('GitHub blob links are fetched raw; relative src resolves against the page', () => {
  expect(C.rawUrl('https://github.com/me/repo/blob/main/faq.md', 'https://a.io/')).toBe('https://raw.githubusercontent.com/me/repo/main/faq.md');
  expect(C.rawUrl('examples/faq.md', 'https://a.io/faq/?src=x')).toBe('https://a.io/faq/examples/faq.md');
});

test('the title round-trips through the file', () => {
  const faq = C.parseFaq('# Team handbook\n\n## Q?\n\nA.\n');
  expect(faq.title).toBe('Team handbook');
  expect(C.serializeFaq({ ...faq, title: 'Renamed' })).toStartWith('# Renamed\n');
});

test('?filters=open is written for an open tag panel with nothing picked', () => {
  expect(C.toQuery(null, { view: 'faq', theme: null, query: '', tags: [], filtersOpen: true }, '')).toBe('?filters=open');
  expect(C.toQuery(null, { view: 'faq', theme: null, query: '', tags: [], filtersOpen: false }, '')).toBe('');
});

// The editor helpers ported from agile (top-level in the page's script).
const { applyFormat, continueList, FORMAT_BUTTONS } = new Function('DCLogic', `${js}\nreturn { applyFormat, continueList, FORMAT_BUTTONS };`)(class {});

test('toolbar: wraps and unwraps a selection, prefixes lines', () => {
  expect(applyFormat('make this bold', 5, 9, 'bold')).toEqual({ text: 'make **this** bold', start: 7, end: 11 });
  expect(applyFormat('make **this** bold', 7, 11, 'bold').text).toBe('make this bold');
  expect(applyFormat('one\ntwo', 0, 7, 'bullet').text).toBe('- one\n- two');
  expect(applyFormat('see docs', 4, 8, 'link').text).toBe('see [docs](https://)');
  expect(FORMAT_BUTTONS.map((b) => b.kind)).toEqual(['bold', 'italic', 'code', 'link', 'heading', 'bullet', 'number', 'quote']);
});

test('Enter continues a list, and ends it on an empty item', () => {
  expect(continueList('1. first', 8, 8)).toEqual({ text: '1. first\n2. ', start: 12, end: 12 });
  expect(continueList('- a\n- ', 6, 6)).toEqual({ text: '- a\n', start: 4, end: 4 });
  expect(continueList('plain', 5, 5)).toBe(null);
});
