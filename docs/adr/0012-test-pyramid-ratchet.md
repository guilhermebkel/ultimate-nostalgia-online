# 0012. A test pyramid with a ratchet on the e2e share

Status: accepted

## Context

The e2e suite had 49 executed cases against about 150 unit cases, so about a quarter of the cases ran in a browser. Browser tests were the flaky ones: waits for `networkidle`, a 2 px tolerance, boxes measured after layout. Nothing stopped a new flaky test from joining them, and a widget's state was tested only through a browser. The goal of the harness is 80% unit, 15% integration and 5% e2e.

## Decision

- The goal is a 5% e2e share, measured by `pnpm check:pyramid` over the executed cases (`e2e / (unit + e2e)`). Above the goal the check prints a notice.
- `scripts/pyramid.json` holds `maxE2eShare`, a ratchet: it is set to the share measured after the migration, rounded up to three decimals, and it can only be lowered. The check fails above it.
- Flaky patterns are lint rules that cannot fail (`no-network-idle`, `no-focused-or-skipped-tests`, `no-force-option`, `no-nondeterminism-in-tests`, `no-empty-catch-in-tests`, `e2e-fixture-import`).
- The network is blocked in the e2e context and in the unit setup. Unit tests run in `node`; a test that needs the DOM opts in to `jsdom`.
- `jsdom`, `@testing-library/react` and `@testing-library/dom` are devDependencies, added by the owner's decision, to test the state of the widget and the accessible links of the cards below the browser.

## Consequences

The migration alone does not reach 5%: the e2e cases that remain test layout, CSS, animation and axe, and they are 10.2% of the cases. The ratchet holds that share and lowers it as the rest moves. A limit raised to pass the check is refused in review, since the check only fails above the limit. The DOM dependencies add a test environment that the unit suite loads only for the files that opt in.
