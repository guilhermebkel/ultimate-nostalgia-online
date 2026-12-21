# 0014. Pages beyond the home, listed in one registry

Status: accepted. Extends [0003](0003-locales-as-separate-urls.md).

## Context

The site has more than the home page: about, contact, privacy and terms, the list of games, a page for each game made by uno, an index of articles and the articles. Each one exists in English and in pt-BR, as the home does (0003). Until now the code knew only the home: the sitemap, the alternates, the canonical, the JSON-LD and `llms.txt` were written for the two home URLs, and the tests read the two home files by hand.

## Decision

`src/data/pages.json` is the registry of the pages, the same way `games.json` is the registry of the games (0004). Each entry has an `id`, a `kind` (`home`, `games`, `game`, `article`, `articles`, `legal` or `text`), a `status` and the path of the page in each language. A page is `planned` until its routes and texts exist, and `ready` after that.

- Sitemap, alternates, canonical, JSON-LD and `llms.txt` read only the `ready` pages. `llms.txt` lists every ready page but the home, with its English title, description and address (the home is the root of the file).
- `x-default` is the English version of the same page.
- A `ready` page has a route in each language: `src/app/(en)/<path>/page.tsx` and `src/app/(pt-br)/pt-br/<path>/page.tsx`.
- `tests/seo.test.mjs` checks every `ready` page in every language.
- The home keeps its path in the locale files too, because the widget reads it there; a test keeps the two equal.

The 404 page is not in the registry: it has no address of its own and it is `noindex`.

## Consequences

A new page is an entry in `pages.json`, two routes and its texts in both languages; the tests and the structured data follow. The performance and budget scripts read the registry: the budgets measure the home and one ready page of each kind in both languages, and the Lighthouse run measures the home in both languages and one ready page of each other kind in English (see `docs/adr/0013-performance-budgets.md` and `docs/adr/0017-performance-pages-by-kind.md`).
