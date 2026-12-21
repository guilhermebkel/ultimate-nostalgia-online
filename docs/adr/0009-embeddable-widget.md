# 0009. The widget is one bundled script that other sites embed

Status: accepted

## Context

The games live on their own hosts (zerod, pebo, and the next ones). The owner wants a button inside each game that opens the list of the other uno games and the help links, without copying that list into every game. A copy would drift: a new game or a new text would need a pull request in each repository.

## Decision

- `https://uno.guilherr.me/widget.js` is the one file a game adds: `<script src="https://uno.guilherr.me/widget.js" defer></script>`. The page sets the position of the floating button and of the tab with `data-*` attributes (`docs/widget.md`).
- The source is `src/embeds/widget/` (plain ES modules, each under the 150-line limit). `scripts/prepare.mjs` bundles it with esbuild into `public/widget.js` as one IIFE. This is the only bundler in the repository: it exists because the widget imports `games.json`, the locales and the brand SVGs, so the list of games and the texts have one source of truth (ADR 0004). The other two scripts stay plain files.
- The widget lives in a Shadow DOM, so the CSS of the host game cannot change it and its CSS cannot change the game. Fonts are the exception: `@font-face` does not work inside a shadow tree, so the script adds the two self-hosted fonts to the host document under the names `uno-fredoka` and `uno-figtree`, which cannot clash with the game's own.
- Fonts, images and links use the origin the script was loaded from (`document.currentScript.src`), with `site.url` as the fallback.
- The widget sets no cookie, reads nothing from the host page except `<html lang>` and the host name, and makes no request besides its own fonts and images (ADR 0005).

## Consequences

- A new `live` game appears in every game after the next deploy, with no change in the games. A game needs art in `GAME_ID_TO_ART` (`src/embeds/widget/constants.js`); `tests/widget.test.mjs` fails when it is missing.
- The URL `/widget.js` is public API: a renamed `data-*` attribute breaks the games that use it, so a change keeps the old name working.
- GitHub Pages serves the file with `access-control-allow-origin: *`, which the fonts need when the host game loads them. It also caches for ten minutes, so a fix reaches the games within that time.
- `widget.js` is built, not committed (`.gitignore`), like the copied scripts.

Amended by [0015](0015-games-by-other-developers.md): the panel lists the games of uno only, and a game of another maker is cut from the bundle.

Amended (domain): the file is now `https://ultimatenostalgiaonline.com/widget.js`. The old address `https://uno.guilherr.me/widget.js` is meant to redirect to it, a redirect set up at Cloudflare outside this repository.
