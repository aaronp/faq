# FAQ

A searchable FAQ driven by one markdown file, in one HTML page. Click the title to rename it (it's the file's `# Title`); the introduction is
the markdown between the title and the first question (hover it for a second for the edit pencil).
Live: [aaronp.github.io/faq](https://aaronp.github.io/faq/) ·
example: [?src=examples/acme-faq/faq.md](https://aaronp.github.io/faq/?src=examples/acme-faq/faq.md)

```sh
make dev       # http://localhost:5173/?src=examples/acme-faq/faq.md — Save writes the file back
make test      # bun test
make build     # dist/: the site Pages publishes (examples/, spec.md and the example's card beside it)
make publish   # @pritzlaff/faq to npm (make bump-patch first)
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
| `?view=markdown` | The whole file as markdown (File → Show markdown). |
| `?q=` | The search box. |
| `?filters=open` | The tag filter panel, open (implied by `?tags=`). |
| `?tags=a,b` | Only entries with all these tags (opens the tag filter). |

The address bar follows along (theme, view, search, tags, filter panel), so it is always a shareable link;
**File → Copy link** copies it. Status and the result of each action are in the File menu and a brief toast.

## The File menu

- **New FAQ…** starts an empty one (after a confirm).
- **Open…**: drop a `.md`, choose one (in Chrome/Edge it opens for writing, so Save writes back to it),
  or give a URL or path; that opens as `?src=`, so the address can be shared.
- **Save** (Ctrl/⌘ S): on `make dev` or `faq <file>`, writes the `?src` file back to disk; otherwise to the
  file you opened, or one you pick once (Chrome/Edge); elsewhere it downloads.
- **Download** the `.md`.
- **Show markdown**: the whole file, editable in place (paste over it to import, **Copy** to export). Edits
  apply as you type; while a line doesn't read, the error names it and the FAQ keeps its last good version.
- **Auto-save**: writes every change to wherever Save writes. Edits to a FAQ not opened from `?src`
  are always kept in this browser (localStorage) too. **The saved `.md` is the real copy**: keep it in git.

`make dev` lets the page write back any existing `.md` in this folder (loopback only; other sites
and hosts are refused).

## The `faq` CLI (and the project template)

```sh
bunx @pritzlaff/faq docs/faq/faq.md       # serves the app on localhost; Save / Auto-save write the file back
bunx faq card docs/faq/faq.md [out-dir]   # → card.json: question count, the top tags (FAQ_SRC / FAQ_HOST set the link)
bunx faq badge docs/faq/faq.md [out-dir]  # → badge.svg: "FAQ | N questions"
```

The project template lists it as the `faq` area (`bunx project add faq` → `docs/faq/faq.md`), so the
dashboard runs these for its card and its local editor. Format: [spec.md](spec.md).

## Publishing

`.github/workflows/pages.yml` tests, builds and publishes `dist/` on pushes to `main`/`master`.
One-time: Settings → Pages → Source: **GitHub Actions**. "Branch … is not allowed to deploy to
github-pages"? Add it under Settings → Environments → github-pages → Deployment branches.
