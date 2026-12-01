# Acme Help & FAQ

## What is this FAQ?
category: Basics
tags: overview

A small, wiki-style knowledge base. Every entry is a question with a **markdown** answer, one *category* and any number of tags.

Anyone viewing it can search, filter, add and edit entries, then export the whole thing as a single `.md` file.

## How do I find an answer quickly?
category: Basics
tags: search

Type in the search box. Every word you type must appear somewhere in the entry: its question, answer, category or tags.

- Question matches rank highest, then tags, then answer text
- Matching words are highlighted
- Entries that match open automatically

Clear the box to return to the normal order.

## What is the difference between categories and tags?
category: Organising
tags: categories, tags

A **category** is the one shelf an entry lives on. Pick it in the left column to browse a section.

**Tags** cut across categories. An entry can carry several, so use them for topics that turn up in many places, like `export` or `troubleshooting`.

## Can I filter by more than one tag?
category: Organising
tags: tags, search

Yes. Selecting several tags narrows the list to entries that carry **all** of them. Combine that with a category and a search for very precise results.

Use *Clear filters* under the tag list to start again.

## Which markdown can I use in answers?
category: Writing
tags: markdown, editing

Answers support the everyday subset:

- **Bold**, *italic* and `inline code`
- Links such as [CommonMark](https://commonmark.org)
- Bulleted and numbered lists
- Sub-headings with `###`, and quotes with `>`
- Fenced code blocks

```
### Example
A line with **bold** text.
```

Links must start with `https://` or `http://`. Anything else is rejected when you save.

## How do I add or edit an entry?
category: Writing
tags: editing, wiki

1. Press **New entry** in the header, or **Edit** under any open answer
2. Write the question, choose a category and add comma-separated tags
3. Write the answer in markdown; the preview updates as you type
4. Press **Save entry**

If a search finds nothing, you can turn the search text straight into a new question.

## What do Classic, Lean and Aurora change?
category: Views
tags: views, webgl

Only the presentation. The entries stay the same.

- **Classic**: a familiar help-centre layout with cards
- **Lean**: type and hairlines, nothing else
- **Aurora**: a live WebGL background that drifts and follows your pointer, under frosted panels

## Why is the Aurora background missing?
category: Views
tags: webgl, troubleshooting

Aurora draws with WebGL. If the browser cannot provide it, a message appears at the top saying why. Nothing is hidden or swapped out quietly.

If your system is set to reduce motion, the background is drawn once and stays still.

## How do I keep my changes?
category: Saving
tags: export, wiki

Edits live in this page until it reloads. To keep them:

1. Press **Export .md** and copy the markdown
2. Save it wherever you keep docs, or commit it to a repo
3. Later, press **Import** and paste it back to restore the FAQ

> Import replaces every entry, so export first if you want a backup.

## What does the exported file look like?
category: Saving
tags: export, markdown

One plain markdown file. Each entry starts with a `##` question, then its category and tags, a blank line, and the answer:

```
# Help & FAQ

## How do I find an answer quickly?
category: Basics
tags: search

Type in the search box…
```

Inside answers, use `###` or smaller for headings so they are not mistaken for new questions.
