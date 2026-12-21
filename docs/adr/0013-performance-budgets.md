# 0013. Performance budgets are checks

Status: accepted

## Context

The site was checked for speed by a Lighthouse CI job with a score floor and one run per page. The floor covered the scores only; the page could grow its JavaScript or lose its font subsets without any check failing, and one run on the CI runner spikes often enough to fail a page that is fine. The personal website checks the same kind of budgets with a script, and the owner asked for the same rules here.

## Decision

- `pnpm perf` (`scripts/perf.mjs`) serves `dist/` and runs Lighthouse on the home in both languages and one page of each other kind in English, mobile and desktop, three runs per profile (the pages are chosen from `pages.json`, see 0017; the amendment of 0017 explains why the pt-BR pages of the other kinds are not timed). It checks the median of each number. The budgets are performance 0.9, accessibility 1, best practices 0.95 and SEO 0.95 (the 0 to 1 category scores); on the phone profile, largest contentful paint at most 2000 ms, cumulative layout shift at most 0.02 and total blocking time at most 300 ms. The owner's tag loader (`static.guilherr.me`) is blocked during the runs, as it is outside this repository.
- `pnpm check:budgets` (`scripts/check-budgets.mjs`) reads the same pages in `dist/`. The gzipped JavaScript of each page is at most 140 KiB, counting the local scripts that modern browsers load (a script with `noModule` is left out, and so is the owner's tag loader). Every `@font-face` loads woff2 first and names a `unicode-range`, so each file is a subset of one script.
- Both run in the `perf` job of `.github/workflows/ci.yml` after the build. `pnpm check` runs both. `pnpm check:changed` builds and runs `check:budgets` when a file the page renders changed; `pnpm perf` stays in the full check.
- The Lighthouse CI job and `lighthouserc.json` are removed. Their score floor is kept as the performance budget above.

## Consequences

The home page measured 135,569 bytes gzip (132 KiB) when the budget was set, so the room is about 6%. The budget comes down when the JavaScript does; a raise needs a line in this file saying why and the new value. A budget that a change cannot meet is reported, not relaxed.
