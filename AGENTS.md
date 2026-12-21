# Ultimate Nostalgia Online (uno)

The hub of games at https://ultimatenostalgiaonline.com: games you grew up with, reimagined with multiplayer and new mechanics. A static site: a Next.js app exported to plain HTML (`output: "export"`) and styled with Tailwind CSS, hosted on GitHub Pages, English by default and pt-BR second. The page lists the games ([Zerod](https://github.com/guilhermebkel/zerod), Pebo, Bestiadle and Hero's Play are live). Vocabulary is in `GLOSSARY.md`; decisions are in `docs/adr/`; planned work is in GitHub issues. It follows the conventions of [zerod](https://github.com/guilhermebkel/zerod).

## Layout

One pnpm package. Next.js with a static export: Server Components only, the HTML is built once and served as it is (ADR 0007).

- `src/data/`: `site.json` (url, repository, locales, the GTM script), `games.json` (the registry: id, `live` or `soon`, url of a live game) and `pages.json` (the registry of pages: id, kind, `ready` or `planned`, path per language). The single source of truth for which games and which pages exist; only `ready` pages go to the sitemap, the alternates and `llms.txt`.
- `src/locales/`: one typed JSON per language (`en.json`, `pt-br.json`), same keys in both (tested).
- `src/content/<locale>/<page id>.json`: the long text of the text pages (about, contact, privacy, terms) as typed blocks (headings, paragraphs, lists, segments), one file per page and language, read by `ContentUtil` (ADR 0016); both languages have the same blocks (tested).
- `src/app/`: routes. One root layout per language (`(en)`, `(pt-br)`), the pages, `global-not-found.tsx` (the 404), and the static route handlers `sitemap.xml/` and `llms.txt/`. `globals.css` is the Tailwind theme (`@theme` tokens, fonts, animations) and the few pieces that utilities cannot say (the card fan, the status label).
- `src/components/`: `HubPage`, `HubLayout`, `SiteHeader`, `SiteFooter`, `Icons/` (our own SVGs), `GameCard/` (a root that picks `LiveGameCard` or `SoonGameCard` from `GameCardTheme.ts`, plus one file per part), `PageLayout/` (the frame of every page of long text: the heading or the game band, the blocks, and the lists that its kind needs), `ContentBlocks/` (renders the blocks of `src/content` as Server Components), and `GameBand/`, `GamesList/`, `ArticlesList/` and `RelatedList/` (the parts of a game page, the games page, the articles index and the related pages).
- `src/Protocols/`, `src/Utils/`, `src/Adapters/`, `src/Builders/`: types, pure helpers (metadata, JSON-LD, sitemap, `llms.txt`, `ContentUtil` for the text of the pages), the one `git` call, and test data. A layer imports only the ones before it in that list; `Builders` are imported by tests only (architecture test).
- `src/scripts/`: the browser script of the site, `fan-tilt.js` (a pointer tilt for the art of the cards). No bundler; `scripts/prepare.mjs` copies it to `public/`.
- `src/embeds/`: one folder per script that other sites embed. `widget/` is the widget of `docs/widget.md`; `scripts/prepare.mjs` bundles it with esbuild into `public/widget.js` (ADR 0009).
- `scripts/`: `build.mjs` and `dev.mjs` (copy the files outside the app into `public/`, then run Next), `prepare.mjs`, `check-budgets.mjs` (the script budget and the font subsets of `dist/`, per page), `perf.mjs` (Lighthouse on `dist/`, median of three runs; `docs/adr/0013-performance-budgets.md`), `page-routes.mjs` (the pages they measure, read from `pages.json`: `getPageRoutes` gives the home and one ready page of each kind in both languages, for the budgets and the accessibility run; `getPerfRoutes` gives the home in both languages and one ready page of each other kind in English, for `pnpm perf`; `docs/adr/0017-performance-pages-by-kind.md`), and `eslint-local-rules.mjs` with `eslint-local-rules.test.mjs` (all our lint rules in one file, like zerod and pebo: `file-suffix`, `comment-marker`, `comment-placement`, `verb-function-name`, `class-matches-file`, `protocol-types-only`, `interface-for-contracts`, `literal-dispatch`, `map-name`, `known-keys`, `no-bare-string-field` and more).
- `public/`: files served as they are (`CNAME`, `.nojekyll`, `robots.txt`, `og.png`, `img/`). `scripts/prepare.mjs` also copies `design/web/`, the two fonts and the browser scripts here; those copies are git-ignored.
- `design/`: the brand kit (logo, icons, web files; `design/README.md`).
- Every file in a mapped folder (`Adapters`, `Builders`, `Protocols`, `Utils`) ends its name with the folder's name, singular (`SitemapUtil.ts`; lint `local/file-suffix`, ADR 0008). `tests/`, `e2e/` and `scripts/` are outside the map, in kebab-case (`seo.test.mjs`, `tracking.spec.mjs`). `process.env` is read only in `src/Utils/EnvUtil.ts`. Tests sit next to the file they test (`*.test.ts`); tests of the built site and of the data are in `tests/`. `e2e/`: Playwright (responsive, accessibility, tracking, widget, 404); every test carries a tag from `e2e/tags.mjs`. `scripts/pyramid.json` is the test pyramid's ratchet (`docs/test-standards.md`, "The pyramid").
- `docs/`: standards, guides and decisions. `.github/`: workflows, issue forms and the pull request template.

## Commands

    nvm use            # Node 22
    pnpm install
    pnpm ensure-deps   # runs pnpm install when node_modules is missing or package.json / pnpm-lock.yaml changed since the last install (also at the start of pnpm check and pnpm check:changed)
    pnpm dev           # Next dev server on :3000
    pnpm build         # static export into dist/
    pnpm format        # Prettier (with the Tailwind class sorter)
    pnpm typecheck     # tsc
    pnpm lint          # Prettier check, tsc, Oxlint, a minimal ESLint, build and html-validate on dist/
    pnpm quality       # knip, jscpd, dpdm (cycles)
    pnpm test          # Vitest (builds first)
    pnpm test:changed  # tests related to files changed against origin/main
    pnpm test:e2e      # Playwright on dist/ (builds first)
    pnpm check:pyramid # fails when the e2e share of the executed cases is above maxE2eShare in scripts/pyramid.json
    pnpm check:budgets # over dist/, per page of the registry (one per kind, both languages; 14 pages): the gzipped JavaScript and the woff2 unicode-range subsets of @font-face
    pnpm perf          # Lighthouse on dist/ (mobile and desktop, the home in both languages and one page of each other kind in English, 8 pages); the budgets of docs/adr/0013-performance-budgets.md
    pnpm check:changed # only what the branch changed against origin/main (what the agent runs before a commit); the full pnpm check when a shared root changed; builds and runs check:budgets when a file the page renders changed
    pnpm check         # everything: lint, quality, test, check:pyramid, check:budgets, perf and e2e (CI runs it)

## How to act on a task

| When                                                                                       | Read                                                                    | Run                                        |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------------------------------------ |
| Starting a session                                                                         | `README.md`, `GLOSSARY.md`                                              | `nvm use`, `pnpm ensure-deps`              |
| Given a GitHub issue number                                                                | `docs/agents/issue-tracker.md`                                          | `gh issue view <n> --comments`             |
| Triage labels on an issue                                                                  | `docs/agents/triage-labels.md`                                          | none                                       |
| Domain terms or an ADR                                                                     | `docs/agents/domain.md`, `GLOSSARY.md`, `docs/adr/`                     | none                                       |
| Writing or changing code or markup                                                         | `docs/code-standards.md`                                                | `pnpm check`                               |
| Writing or changing tests                                                                  | `docs/test-standards.md`                                                | `pnpm test`                                |
| Text the visitor reads                                                                     | `docs/copy-standards.md`                                                | none                                       |
| Anything that search engines or AI assistants read (head, JSON-LD, sitemap, `llms.txt`)    | `docs/seo-standards.md`                                                 | `pnpm test`                                |
| Adding a game                                                                              | `docs/adding-a-game.md`                                                 | `pnpm check`                               |
| Text of a page of long text (about, contact, privacy, terms, games, Zerod, Pebo, articles) | `docs/copy-standards.md`, `docs/adr/0016-long-text-in-typed-content.md` | `pnpm test`                                |
| Embedding the widget in a game, or changing it                                             | `docs/widget.md`                                                        | `pnpm check`                               |
| Brand, logo or icons                                                                       | `design/README.md`                                                      | none                                       |
| Events sent to Google Analytics                                                            | `docs/tracking-standards.md`                                            | `pnpm test`                                |
| Deploying or changing the domain                                                           | `docs/deploying.md`                                                     | Actions, Release, Run workflow (on `main`) |
| Writing or moving docs under `docs/`                                                       | `docs/docs-standards.md`                                                | none                                       |
| Changing the harness (lint rules, scripts, `AGENTS.md`)                                    | `docs/harness-standards.md`                                             | `pnpm check:changed`                       |

## Rules

- Commit once per task, after a clean `pnpm check:changed`; CI runs the full `pnpm check` as the gate. Never raise a limit or add an ignore to pass. The one limit that only goes down is `maxE2eShare` in `scripts/pyramid.json`.
- Start new work on a branch from `main` and open a pull request; `.github/PULL_REQUEST_TEMPLATE.md` has the checklist.
- Branch names are `<type>/<short-name>` in lowercase kebab-case: `feat` (new behavior), `fix` (bug fix) or `chore` (anything else). For issue work the name starts with the issue number: `feat/<n>-short-slug`.
- The pull request body starts with `Closes #<n>`; one pull request closes one issue.
- Code, tools, docs and ADRs are in English. Text the visitor reads is in English and pt-BR, both through `src/locales/` (the long text of a text page through `src/content/`, ADR 0016), never inline in the template, and follows `docs/copy-standards.md`.
- A game exists in one place, `src/data/games.json`. The page, the structured data, the sitemap and `llms.txt` are built from it; never list a game by hand elsewhere.
- Rules that cannot fail live in code with a test, never only in a comment: a `soon` game has no link and no structured data; every page has one `h1`, a canonical, `hreflang` alternates and a 1200×630 share image; no horizontal scroll from 320 px; no accessibility violation at WCAG AA.
- The text of the page is in the static HTML. No script builds, translates or reveals content, and every component is a Server Component (client JavaScript costs the Lighthouse margin, ADR 0007).
- No tracking beyond the owner's `gbkel.js` (`site.json`, ADR 0005) and the events that the `data-track-*` attributes of the markup describe for it (ADR 0010, `docs/tracking-standards.md`). The site has no tracking script of its own. Do not add other third-party scripts, fonts or images. Fonts are self-hosted. The one exception is the meta tag `google-adsense-account` (`site.json`, `adsenseAccount`) in the head of every page: it names the site for AdSense and loads no script.
- Brand kit files are copied, not edited by hand: change `design/` on purpose and keep `design/README.md` in step.
- When behavior or vocabulary changes, update `GLOSSARY.md`, the docs or an ADR in the same pull request.
