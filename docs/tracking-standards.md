# Tracking standards

The page tells Google Analytics what visitors do with the cards, so the owner can see which games get attention. The page sends nothing itself: it describes the events in the markup with `data-track-*` attributes, and `https://static.guilherr.me/js/gbkel.js` (the owner's loader, in the `gbkel-redirects` repository, ADR 0011 there) listens for them and sends each one to GA4. This repository holds no tracking script (ADR 0010).

## Rules

- Only the events below exist. A new event goes into this catalog first, then into the markup, then into a test, in one pull request.
- Names are `snake_case`, at most 40 characters, in the form `<thing>_<action>` (`game_card_click`).
- Parameters are only the ones the catalog lists. Never send a nickname, an e-mail, an IP address, text a visitor typed, or a URL with a query string.
- Events are described in the markup, not in code. Adding a game needs no change besides `games.json`.
- Nothing is sent on load. When `gbkel.js` does not load (a blocker, the tests), the page works the same and tracks nothing.
- Every event carries `locale` (the `lang` of the page); `gbkel.js` adds it.

## Markup

| Attribute                                                                                                                    | Where                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `data-track-hover="game_card_hover"`                                                                                         | The card of a game (`section` or `article`).                                      |
| `data-track-param-game-id="<game id>"` and `data-track-param-status` (live/soon)                                             | The same card. A parameter set on a container reaches every event inside it.      |
| `data-track-event="game_card_click"` and `data-track-param-placement` (`banner` or `button`)                                 | The link that covers a live card, and its button.                                 |
| `data-track-event="footer_link_click"` and `data-track-param-link` (`github`, or `feedback` and `issue` on the contact page) | The GitHub link of the footer; on the contact page, the feedback and issue links. |

The "How to play" link of a game of uno goes to the page of the game on the same site, so it has no event: a link to a page of this site is not tracked, only the play buttons are.

`data-track-param-game-id` becomes the parameter `game_id` (hyphens become underscores).

## Events

### `game_card_click`

A click, or a middle click, on the banner or the button of a live game.

| Parameter   | Value                   |
| ----------- | ----------------------- |
| `game_id`   | The id in `games.json`. |
| `status`    | `live`.                 |
| `placement` | `banner` or `button`.   |

### `game_card_hover`

The pointer stayed over a card. Sent by `gbkel.js` when it leaves, when the tab is hidden or when the page is left. Only for a mouse on a device that can hover.

| Parameter     | Value                                                     |
| ------------- | --------------------------------------------------------- |
| `game_id`     | The id in `games.json`.                                   |
| `status`      | `live` or `soon`.                                         |
| `duration_ms` | Time over the card, rounded to 100 ms, from 500 to 30000. |

Less than 500 ms is not sent (the pointer only passed by). Each card sends at most 5 hovers per visit.

### `footer_link_click`

A click, or a middle click, on the GitHub link of the footer, on every page, and on the feedback and issue links of the contact page. The event keeps its name from the footer; the contact page links are its only other source.

| Parameter | Value                                                        |
| --------- | ------------------------------------------------------------ |
| `link`    | `github` (every page), `feedback` or `issue` (contact page). |

## In GA4 (not in this repository)

Register `game_id`, `placement` and `link` as custom dimensions, and `duration_ms` as a custom metric, to use them in reports. Check with GA4's DebugView and `?gbkel_debug` on `localhost`. The loader is not verified by this repository's tests.

## Tests

- `tests/tracking.test.mjs`: the markup has the attributes, the page has no tracking script of its own, and the events it marks are the ones of this catalog. The contact pages mark the feedback and issue links with `footer_link_click` and no card event.
- `e2e/tracking.spec.mjs`: a point on a card resolves to the element, the event and the placement that `gbkel.js` reads.
- The behavior of clicks, hovers and their limits (500 ms, 30 s, five per card) is tested in `gbkel-redirects`, `scripts/gbkel.test.mjs`.
