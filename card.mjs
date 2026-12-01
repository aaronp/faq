// The FAQ as a dashboard card (card.json, the tool-neutral format the other tools' `card` commands write) and a badge.
import { readFileSync } from 'node:fs';

// The FAQ logic, straight from the app page (it only needs a component base class to load).
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const js = html.split('<script type="text/x-dc" data-dc-script')[1].split('>').slice(1).join('>').split('</script>')[0];
export const Faq = new Function('DCLogic', `${js}\nreturn Component;`)(class {});

/** The hosted app that card links open; the CLI takes FAQ_HOST from the environment to point elsewhere. */
export const FAQ_HOST = 'https://aaronp.github.io/faq/';
/** The app at `host` showing the FAQ at `src` (a URL, or a path relative to host). */
export const faqLink = (host, src) => `${host}?src=${encodeURIComponent(src).replace(/%2F/gi, '/').replace(/%3A/gi, ':')}`;

const COLORS = ['#2B57D0', '#7C5CC4', '#1F8A70', '#C2410C'];
const TOP = COLORS.length;

/** Questions as the big number; the most-used tags as the legend, each with its count. */
export function faqCard(faq, today, source) {
  const n = faq.entries.length;
  const tags = Faq.tagsOf(faq.entries).sort((a, b) => b.count - a.count); // stable: ties stay alphabetical
  const top = tags.slice(0, TOP);
  return {
    version: 1,
    title: faq.title,
    subtitle: 'Questions & answers',
    status: n === 0 ? { label: 'Empty', tone: 'neutral' } : { label: `${tags.length} ${tags.length === 1 ? 'tag' : 'tags'}`, tone: 'good' },
    heading: { primary: String(n), label: n === 1 ? 'question' : 'questions' },
    legend: top.map((t, i) => ({ id: t.name, label: '#' + t.name, color: COLORS[i] })),
    report: Object.fromEntries(top.map((t) => [t.name, t.count])),
    source,
    updated: today,
  };
}

const xmlEscape = (s) => s.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
/** Rough Verdana 11px widths, enough to size the segments. */
const width = (s) => Array.from(s).length * 7 + 16;

/** "FAQ | 10 questions", as a README badge. */
export function badgeSvg(faq) {
  const n = faq.entries.length;
  const segs = [{ text: 'FAQ', color: '#555C6B' }, { text: `${n} ${n === 1 ? 'question' : 'questions'}`, color: n === 0 ? '#6B7280' : '#2B57D0' }];
  let x = 0;
  const parts = segs.map((s) => { const p = { ...s, x, w: width(s.text) }; x += p.w; return p; });
  const label = xmlEscape(segs.map((s) => s.text).join(' | '));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${x}" height="20" role="img" aria-label="${label}"><title>${label}</title>`
    + `<clipPath id="faq-badge-r"><rect width="${x}" height="20" rx="3"/></clipPath><g clip-path="url(#faq-badge-r)">`
    + parts.map((p) => `<rect x="${p.x}" width="${p.w}" height="20" fill="${p.color}"/>`).join('')
    + '</g><g fill="#fff" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11" text-anchor="middle">'
    + parts.map((p) => `<text x="${p.x + p.w / 2}" y="14">${xmlEscape(p.text)}</text>`).join('')
    + '</g></svg>';
}
