# 0016. Long text pages as typed blocks in src/content

Status: accepted. Amends the text rule of [copy-standards](../copy-standards.md); extends [0014](0014-page-registry.md).

## Context

The text pages (about, contact, privacy and terms) are long: between 160 and 1,500 words each, in two languages. The rule of `docs/copy-standards.md` puts all text the visitor reads in `src/locales/<locale>.json`. That file holds the short texts of the hub; a page of a thousand words there would make it unreadable to review, and the locale tests compare its keys one by one.

The repository has no Markdown or MDX renderer, and this decision adds no dependency.

## Decision

The long text of a text page lives in `src/content/<locale>/<page id>.json`, one file per page and language, where the page id is the `id` in `src/data/pages.json`. The file has the title, the description, the date of the last update and a list of blocks:

- `h2` and `h3`: a heading, with a row of segments;
- `p`: a paragraph, with a row of segments;
- `ul` and `ol`: a list, where each item is a row of segments.

A segment is typed: plain `text`, `strong` (bold), `page` (a link to a page of the registry, by its id) or `external` (a link to another site, which opens in a new tab with `rel="noopener"`). The file has no HTML and no Markdown.

- `ContentUtil` reads the files and resolves a `page` segment through the registry, for the language of the page. A page that is `planned` has no address, so its link is written as plain text until the page is `ready`.
- The blocks are rendered by `ContentBlocks` (Server Components, no client JavaScript). `PageLayout` puts the title (the only `h1`) and the date of the update above them.
- The title and the description of a text page come from its file, so the metadata and the structured data read the same text as the page.
- A converter that reads the Markdown of the author ran once, outside the repository. The repository keeps only its output.
- Both languages have the same files, the same ids and the same blocks in the same order. The tests check this, the registry links, the words of each page and the forbidden phrases.

## Consequences

The short texts stay in `src/locales/`; the long ones are in `src/content/`. The rule of `copy-standards.md` says so. A new text page is an entry in `pages.json`, two JSON files and two route files. Changing the text of a page is a change of a JSON file, reviewed as text.

The block format is small on purpose. A new kind of block (an image, a table, a code sample) needs a new type, a renderer and a test; that is a decision of its own, not a change of the text.
