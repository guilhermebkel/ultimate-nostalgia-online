# 0010. Tracking is markup, read by the owner's gbkel.js

Status: accepted (2026-11-28). Replaces ADR 0006.

## Context

ADR 0006 had a first-party script, `src/scripts/tracking.js`, push events into `window.dataLayer` for a GTM container. The container had no GA4 tag, so the events never reached Google Analytics. The owner's loader (`https://static.guilherr.me/js/gbkel.js`, the `gbkel-redirects` repository, its ADRs 0010 and 0011) now runs GA4 itself and reads the same `data-track-*` attributes that this site used, with the same limits for hovers, so the sites share one tracking code.

## Decision

The site ships no tracking script. The markup says what to track: `data-track-event` for a click, `data-track-hover` for a hover and `data-track-param-<key>` for the parameters, which a container passes to everything inside it. `gbkel.js` adds `locale` from `<html lang>` and sends the event to GA4. The catalog, the privacy rules and the attributes are in `docs/tracking-standards.md`. ADR 0005 stays: the owner's script is the only third-party script.

## Consequences

- `src/scripts/tracking.js` and its copy in `public/` are gone; `fan-tilt.js` is the only browser script of the site.
- The site tests check the markup and that a point on a card resolves to the right element. The behavior (button, middle click, 500 ms, 30 s, five hovers) is tested in `gbkel-redirects`.
- A change to the attributes is a change to `gbkel.js` too: it goes in a pull request there first, and the catalog here names the events.
- Without `gbkel.js` (blocked, or aborted in the tests) the page tracks nothing and works the same.
