# FAQ

A searchable FAQ driven by one markdown file, in one HTML page.
Live: [aaronp.github.io/faq](https://aaronp.github.io/faq/) ·
example: [?src=examples/acme-faq/faq.md](https://aaronp.github.io/faq/?src=examples/acme-faq/faq.md)

```sh
make dev       # http://localhost:5173/?src=examples/acme-faq/faq.md — Save writes the file back
make test      # bun test
make build     # dist/: the site Pages publishes (examples/ copied beside it)
```

`design/` is the original prototype, kept for reference. The app is `index.html` (a Design Component
page) with its runtime in `public/` (`support.js`, `vendor/react*.js`).

## The file

```markdown
# Help & FAQ

## How do I export?
tags: export, files

Any **markdown** answer. Use `###` for headings inside an answer: `##` starts the next question.
```

`tags:` is optional (an old `category:` line is read and dropped). A file that doesn't read is
reported with its line number. See [`examples/acme-faq/faq.md`](examples/acme-faq/faq.md).

## Links

| Query | Shows |
| --- | --- |
| _(none)_ | The FAQ kept in this browser, or the starter entries. |
| `?src=<url>` | That markdown file (absolute, or relative to the page; GitHub `blob` links work). Not kept in this browser, so it never overwrites your copy. Other hosts must allow CORS. |
| `?theme=` | `classic` (default), `lean`, `aurora` |
| `?q=` | The search box. |
| `?tags=a,b` | Only entries with all these tags (opens the tag filter). |

The address bar follows along, so it is always a shareable link.

## Open, Save, Download, Auto-save

- **Open…** a local `.md`. In Chrome/Edge it opens for writing, so Save writes back to it.
- **Save** (Ctrl/⌘ S): on `make dev`, writes the `?src` file back to disk; otherwise to the file you
  opened, or one you pick once (Chrome/Edge); elsewhere it downloads.
- **Download** the `.md`. **Import** / **Export** paste or copy the markdown.
- **Auto-save**: writes every change to wherever Save writes. Edits to a FAQ not opened from `?src`
  are always kept in this browser (localStorage) too. **The saved `.md` is the real copy**: keep it in git.

`make dev` lets the page write back any existing `.md` in this folder (loopback only; other sites
and hosts are refused).

## Publishing

`.github/workflows/pages.yml` tests, builds and publishes `dist/` on pushes to `main`/`master`.
One-time: Settings → Pages → Source: **GitHub Actions**. "Branch … is not allowed to deploy to
github-pages"? Add it under Settings → Environments → github-pages → Deployment branches.
