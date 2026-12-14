# 0017. The performance and budget checks measure one page of each kind

Status: accepted. Extends [0013](0013-performance-budgets.md) and [0014](0014-page-registry.md).

## Context

The budgets of 0013 were written for the home page, and the scripts measured `/` and `/pt-br/` only (`PERF_ROUTES` in `scripts/perf.mjs`; `dist/index.html` in `scripts/check-budgets.mjs`). The registry of pages (0014) now has the games, the articles and the text pages, and a page of a kind that no script measures can grow its JavaScript or lose its font subsets without a check failing.

## Decision

- The pages measured are derived from `src/data/pages.json`: the home, and the first `ready` page of each `kind`, in each language. `getPageRoutes` in `scripts/page-routes.mjs` picks them; the home comes first and always keeps both of its languages.
- `pnpm perf` and `pnpm check:budgets` read that selection. The same budgets of 0013 apply to each page: performance, accessibility, best practices and SEO on both profiles, the phone timings, the 140 KiB of gzipped script and the woff2 subsets, checked per page, not summed across pages.
- A `ready` kind without a route is a failure (`findUncoveredKinds`); a test checks the real registry.

## Consequences

A new kind of page is measured the day its first page is `ready`, with no change to the scripts. A new page of a kind already measured is not measured: the first one of the registry stands for its kind. The run takes longer, one Lighthouse run of three per profile for each page; the budgets are not relaxed to make it fit.
