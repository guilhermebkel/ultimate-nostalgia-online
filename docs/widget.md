# The widget

A floating button (a tab on a phone) that opens a chat-like panel with the live uno games and the links to report a problem, send feedback and open the code. Decision: ADR 0009.

## Add it to a game

```html
<script src="https://uno.guilherr.me/widget.js" defer></script>
```

Every option has a default, so that line is enough. To change one, add a `data-*` attribute to the same tag:

```html
<script
  src="https://uno.guilherr.me/widget.js"
  data-button-position="bottom-left"
  data-button-offset-y="96"
  data-tab-side="left"
  defer
></script>
```

| Attribute              | Values                                                 | Default        | What it does                                                                                |
| ---------------------- | ------------------------------------------------------ | -------------- | ------------------------------------------------------------------------------------------- |
| `data-layout`          | `auto`, `button`, `tab`                                | `auto`         | `auto` shows the button above 899 px and the tab below it; the others force one             |
| `data-button-position` | `bottom-right`, `bottom-left`, `top-right`, `top-left` | `bottom-right` | The corner of the floating button; the panel opens next to it                               |
| `data-button-offset-x` | whole number, px                                       | `24`           | Distance from the side edge                                                                 |
| `data-button-offset-y` | whole number, px                                       | `24`           | Distance from the top or bottom edge                                                        |
| `data-tab-side`        | `right`, `left`                                        | `right`        | The edge of the tab and of the drawer                                                       |
| `data-tab-offset-y`    | `50%`, `120px`, any `px` or `%` length                 | `50%`          | Where the middle of the tab sits, from the top                                              |
| `data-z-index`         | whole number                                           | `2147483000`   | Stacking over the game                                                                      |
| `data-game`            | a game id from `games.json`                            | by host name   | Marks that game as "You are here". The widget finds it alone when the game runs on its host |
| `data-lang`            | `en`, `pt-br`                                          | `<html lang>`  | The language of the texts                                                                   |

An invalid value falls back to its default. Put the tag before `</body>` or use `defer`: the widget mounts when `<body>` exists.

## How it is built

- Source: `src/embeds/widget/`. `assemble.js` builds the host (the Shadow DOM, the root and the controller) and `main.js` reads the options and mounts it; `model.js` joins `games.json` and the locales; `panel.js`, `card.js` and `launcher.js` build the markup; `styles*.js` hold the CSS; `controller.js` opens, closes and picks the layout.
- `scripts/prepare.mjs` bundles it into `public/widget.js` (esbuild, one IIFE). It is git-ignored.
- Opening and closing are mirrors: the popover grows from the button and shrinks back into it, the drawer slides in from the edge and slides back out. While it closes (`data-closing`, `PANEL_MS` in `constants.js`) the panel stays on screen and the tab stays hidden, then the tab returns and takes the focus. With reduced motion everything is instant.
- The visual spec is the Design prototype: the button is the app icon with a yellow outline and a slow float, the tab has the same outline and hides while the drawer is open.
- Texts are in the `widget` block of each file in `src/locales/`, and each game has a `short` line there.

## A new game in the widget

`games.json` and the locales (`docs/adding-a-game.md`) are enough for the list. Add one entry for the id in `GAME_ID_TO_ART` (`src/embeds/widget/constants.js`): its card color and `fan`, `image` (with `src`, `size`, `className`) or `none`.

## Check it by hand

Serve `dist/` and open a page that has the script tag, at 1440 px and at 390 px. `e2e/widget.spec.mjs` covers open and close, Escape, the positions and the tab.
