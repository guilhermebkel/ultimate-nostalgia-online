# 0002. GitHub Pages hosting

Status: accepted; the publishing trigger is amended by [0011](0011-manual-release-of-the-site.md) (a manual release, not every push to `main`)

## Context

The site is public, static and free to host. The owner already uses GitHub for every project, and the games run elsewhere (CapRover, Cloudflare).

## Decision

Host on GitHub Pages, published by GitHub Actions (`upload-pages-artifact` and `deploy-pages`) on every push to `main`, with the custom domain `uno.guilherr.me` in `public/CNAME`.

## Consequences

No server to keep. Pages cannot send a 301, so the URLs of the previous uno game answer 404 (`404.html`, noindex) and leave the index with time. A pull request has no preview; `pnpm dev` and the CI artifact stand in for it.

Amended (domain): the custom domain is now the apex `ultimatenostalgiaonline.com`, and `uno.guilherr.me` is only a redirect, set up at Cloudflare outside this repository. Pages serves one custom domain, so the apex is the one in `public/CNAME`; `www` redirects to it. See [deploying](../deploying.md).
