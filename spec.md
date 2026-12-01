# FAQ file format

An FAQ is one markdown file: an optional `# Title`, an optional introduction, then one `## ` heading per question. The app reads it,
shows it, and writes it back in the same layout.

## Example

````markdown
# Help & FAQ

What this FAQ covers, and **who to ask** when it doesn't.

## How do I export?
tags: export, files

Press **Download** for the `.md`.

### Keeping it in git
Commit the file next to your code.

## Where does it save?
tags: saving

In this browser, and with **Save** to the file itself.
````

`# FAQ` alone (no questions) is a valid, empty FAQ.

## Layout

| Line | Meaning |
| --- | --- |
| `# <title>` | Optional, once, as the first line. Defaults to `Help & FAQ`. Click it in the app to rename. |
| anything before the first `##` | The introduction (markdown), shown above the questions. |
| `## <question>` | A question, in file order. One line. |
| `tags: a, b` | Optional, straight after the question: comma-separated, lower-cased. Left out when there are none. |
| anything else | The answer, up to the next `##`. |

The answer (and the introduction) is markdown: paragraphs, `###` headings (`##` would start the next question), `-` and `1.` lists,
`>` quotes, fenced code blocks, `**bold**`, `*italic*`, `` `code` `` and `[links](https://…)` (http and https only).
A `##` inside a fenced code block is part of the answer.

A file that doesn't read is reported with its line number, and nothing is overwritten until it is fixed.
A `category:` line (from an earlier version) is read and dropped.

## Card

`faq card faq.md [out-dir]` writes `card.json` (version 1, the format the other tools' `card` commands write):
the title, the number of questions as the big number, a status pill (`Empty` or `N tags`), and the four most-used
tags with their counts. `faq badge` writes `badge.svg` (`FAQ | N questions`). Links open `FAQ_HOST`
(default `https://aaronp.github.io/faq/`) on `FAQ_SRC` (default: the path given).
