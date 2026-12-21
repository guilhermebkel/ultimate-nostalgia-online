# 0017. The performance and budget checks measure one page of each kind

Status: accepted. Extends [0013](0013-performance-budgets.md) and [0014](0014-page-registry.md).

## Context

The budgets of 0013 were written for the home page, and the scripts measured `/` and `/pt-br/` only (`PERF_ROUTES` in `scripts/perf.mjs`; `dist/index.html` in `scripts/check-budgets.mjs`). The registry of pages (0014) now has the games, the articles and the text pages, and a page of a kind that no script measures can grow its JavaScript or lose its font subsets without a check failing.

## Decision

- The pages are derived from `src/data/pages.json`: the home, and the first `ready` page of each `kind`. `getPageRoutes` in `scripts/page-routes.mjs` picks them in both languages; the home comes first and always keeps both of its languages.
- `pnpm check:budgets` and the accessibility run (`e2e/accessibility.spec.mjs`) read `getPageRoutes`: every page of that selection, in both languages.
- `pnpm perf` reads `getPerfRoutes` (same file), an amendment of the first decision: the home in both languages and one `ready` page of each other kind in English only, so 8 pages instead of 14. The pt-BR pages of the other kinds use the same components and CSS as the English ones, so their timings are the same measurement; the pt-BR home stays because it is the translated entry point.
- The same budgets of 0013 apply to each page measured: performance, accessibility, best practices and SEO on both profiles, the phone timings, the 140 KiB of gzipped script and the woff2 subsets, checked per page, not summed across pages.
- A `ready` kind without a route is a failure (`findUncoveredKinds`); a test checks the real registry.

## Amendment: the Lighthouse run covers 8 pages, not 14

The `perf` job of the CI took about 8 minutes: 14 pages, two profiles, three runs each, 84 Lighthouse runs. The owner asked to cut the scope. The `pnpm perf` run now measures 8 pages (the home in both languages, and one `ready` page of each other kind in English), two profiles, three runs each: 48 Lighthouse runs. Expected time is proportional, about 8 × 8 / 14 ≈ 4.5 to 5 minutes, plus the same fixed cost (build, server, Chromium start).

The pt-BR pages of the other kinds are not timed by Lighthouse. The budgets of `check:budgets` (the script size and the font subsets, no browser) and the accessibility run still cover both languages of all 14 pages, so a pt-BR page that breaks the budgets or the accessibility rules is still caught.

## Consequences

A new kind of page is measured the day its first page is `ready`, with no change to the scripts: the English page of that kind is what Lighthouse times. A new page of a kind already measured is not measured by Lighthouse: the first one of the registry stands for its kind. The budgets are not relaxed to make the run fit.
