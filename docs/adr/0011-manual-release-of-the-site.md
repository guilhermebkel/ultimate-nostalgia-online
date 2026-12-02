# 0011. Publish the site by a manual release

Status: accepted (amends the publishing trigger of [0002](0002-github-pages-hosting.md))

## Context

The site had no version and no tag. Every push to `main` built it and published it at once, so a merge reached the public page without a decision to release. The other repositories of the owner release by hand from `main`, with a workflow named `release.yml` that requires a green CI on the commit it publishes.

## Decision

Publish with `.github/workflows/release.yml`, started by hand from the Actions tab (Release, Run workflow, on `main`). It has no input. Three jobs run in order: `ci-green` requires a green `ci.yml` on the commit released; `build` runs `pnpm build` and uploads `dist/`; `deploy` publishes it with `actions/deploy-pages`. The release does not run the tests again. A push to `main` does not publish the site.

## Consequences

A merge to `main` changes nothing public until someone starts the release. A release that starts from another branch stops at `ci-green`. The `pages` concurrency group keeps two publications from overlapping.
