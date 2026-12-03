# Test standards

## Which level

| What must be proven                                                                                                                            | Level               | Where                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ---------------------------------------- |
| The data are valid: unique ids, statuses, the same keys in every locale                                                                        | Vitest              | `tests/games.test.mjs`                   |
| The README table of games says what the site says (names, texts, status, links)                                                                | Vitest              | `tests/readme.test.mjs`                  |
| The cards do what they say: link a live game twice, give a soon game no link, escape text, one card per game, one link a screen reader reaches | Vitest with jsdom   | `src/components/GameCard/index.test.tsx` |
| The helpers behind the metadata, JSON-LD, sitemap and `llms.txt`                                                                               | Vitest              | `src/Utils/*.test.ts`                    |
| The layers, the file suffixes and the tests next to their source                                                                               | Vitest              | `tests/architecture.test.mjs`            |
| What search engines and AI assistants read in the built files                                                                                  | Vitest over `dist/` | `tests/seo.test.mjs`                     |
| The markup agrees with the tracking catalog, each live card has a banner and a button, the soon card has no link                               | Vitest over `dist/` | `tests/tracking.test.mjs`                |
| The widget's options, texts and art, and `dist/widget.js`                                                                                      | Vitest              | `tests/widget.test.mjs`                  |
| The widget's panel: open and close, Escape, focus, `data-game`, the leave delay and reduced motion                                             | Vitest with jsdom   | `tests/widget-controller.test.mjs`       |
| A point on a card resolves to the right tracked element                                                                                        | Playwright          | `e2e/tracking.spec.mjs`                  |
| The page works at real widths: no horizontal scroll, the playable links on screen, the fan below the button, the 404                           | Playwright          | `e2e/responsive.spec.mjs`                |
| Nothing breaks WCAG A or AA                                                                                                                    | Playwright with axe | `e2e/accessibility.spec.mjs`             |
| The widget sits where the page asks, shows as a button and as a tab, and its panel is on screen while it leaves                                | Playwright          | `e2e/widget.spec.mjs`                    |

A unit test sits next to its source file (`Foo.test.ts`); a test in `tests/` or `e2e/` is in kebab-case (`seo.test.mjs`, `tracking.spec.mjs`; ADR 0008); a test across files, over the data or over `dist/` is in `tests/`. Tests read `dist/` through `tests/read-html.mjs`, which writes React's HTML in its plain form (`/>`, `hrefLang`). Pick the lowest level that can prove it. A rule about the HTML text is a Vitest test over `dist/`, not a browser test.

A rule that only a browser can prove is one that depends on layout, CSS (a media query, a `display` set by `data-*`), animation or two browsers. Everything else moves down: the state of a component is a jsdom test, and what a screen reader gets is a Testing Library query by role.

## Environment

- **Unit tests run in `node`.** `tests/unit-setup.mjs` (`setupFiles`) sets `TZ=UTC` and replaces `fetch` with one that throws for any host but `localhost`, `127.0.0.1` and `[::1]`. It is a plain assignment, not `vi.stubGlobal`, so `vi.unstubAllGlobals` does not undo it. A test that stubs `fetch` still works.
- **A test that needs the DOM opts in per file** with `// @vitest-environment jsdom` on its first line. The widget is in a shadow root: read it through `host.shadowRoot`, as `tests/widget-controller.test.mjs` does.
- **E2E tests run in the browser context.** `e2e/fixtures.mjs` aborts every request that leaves loopback, in the context, so popups and workers are covered too. The site's analytics script (`https://static.guilherr.me/js/gbkel.js`) is answered with an empty script. The config fixes `timezoneId: "UTC"` and `locale: "en-US"`. Every spec takes `test` and `expect` from the fixture (lint `local/e2e-fixture-import`).
- **The clock of the browser is not frozen.** It was not adopted: a `page.clock` setting changes what the widget specs wait for, and the change could not be proven without running the whole e2e suite. The widget specs that need timers use `page.clock.install()`, which stays where it is.

## Dependencies for the DOM

`jsdom`, `@testing-library/react` and `@testing-library/dom` are devDependencies, added by the owner's decision. The widget and the cards were tested only in a browser; a jsdom test covers their state and their accessible names at a lower cost, and the Playwright run keeps the layout. Testing Library is used through roles and names, so a test sees what a screen reader sees (a `aria-hidden` link is not one of its links). The default stays `node`; no test pays for the DOM unless it opts in.

## The pyramid

`pnpm check:pyramid` counts the executed cases: the Vitest JSON report of a run and `playwright test --list`. The e2e share is `e2e / (unit + e2e)`. This repo has no integration level, so the Vitest count is unit and integration together.

`scripts/pyramid.json` holds two numbers:

- `goalE2eShare` (0.05): above it the check prints a notice.
- `maxE2eShare`: above it the check fails. It is a ratchet (see `docs/harness-standards.md`): it is set to the share measured after a migration, rounded up to three decimals, and it can only be lowered.

The share is compared in thousandths, with integers. A new e2e case that pushes the share above the limit fails `pnpm check`; the fix is a unit test for the rule, not a higher limit.

## Flaky patterns (lint)

Oxlint enforces these in every test file (`e2e/`, `tests/`, `*.test.mjs`, `*.test.ts(x)`) with the local rules of `scripts/eslint-local-rules.mjs`; each has a failing example in `scripts/eslint-local-rules.test.mjs`:

- `no-network-idle`: no `networkidle`, in a wait or in `goto`. Wait for the element or for `document.fonts.ready`.
- `no-focused-or-skipped-tests`: no `.only`, `.skip` or `.fixme` on `test`, `it` or `describe`.
- `no-force-option`: no `force: true`; the action waits until the element can take it.
- `no-nondeterminism-in-tests`: no `Date.now()`, `new Date()` without a value, `Math.random()` or `performance.now()`. A rule that needs the real clock takes a `Why:` comment on the line above.
- `no-empty-catch-in-tests`: an empty `catch` hides the failure that made the test go wrong.
- `e2e-fixture-import`: a spec takes `test` and `expect` from `./fixtures.mjs`.

## Rules

- A rule that cannot fail is a test, not a comment: add the test in the same pull request as the rule.
- Expected values are written by hand in the test, never computed with the code under test.
- Assertions are exact (`toBe`, `toEqual`), not `toBeTruthy` where a value is known.
- A test has no `if` and no loop that hides which case failed; use `describe.each` or `it.each`.
- Tests do not touch the network (see Environment).
- A bug gets a failing test first, then the fix.
- Visual changes are looked at by a person or an agent in 390 px and 1440 px; the tests above catch what a screenshot does not (overflow, overlap, contrast), not the look.
- **Every e2e test carries a tag (lint `local/e2e-tag`).** `CRITICAL_FLOW` for a flow that proves the page works across components, `NEEDS_BROWSER` for what only a real browser provides (layout, overflow, contrast); the constants are in `e2e/tags.mjs`.
- **Wait for the condition, never for time (lint `local/no-fixed-wait`).** In `e2e/`, `tests/` and unit tests, use an `expect` that retries, `waitForFunction` or `expect.poll`, never `waitForTimeout` or `setTimeout`.
- **A flaky test is fixed, not retried (lint `local/no-test-retries`).** `retries` stays at 0.
- **A test of a `Utils` class is named by its method (lint `local/describe-target`).** The outer `describe` is `"SitemapUtil.build()"`: the class and a public method it has.
- **An e2e case moves down only with its replacement.** Write the lower test first, break the code it covers and see it fail, restore the code, then remove the e2e case.
