# Deploying

The site is static files in `dist/`, published to GitHub Pages by `.github/workflows/release.yml`. It runs by hand only: Actions, Release, Run workflow, on `main`. A push to `main` does not publish the site ([ADR 0011](adr/0011-manual-release-of-the-site.md)).

## One-time setup

1. **Pages source.** Settings, Pages, Build and deployment, Source: **GitHub Actions**.
2. **Custom domain.** `public/CNAME` holds the apex `ultimatenostalgiaonline.com` and is copied to `dist/`. GitHub Pages serves one custom domain per site, so the apex is the one in the repository, and `www` is only a redirect to it. In the DNS of `ultimatenostalgiaonline.com` (at Cloudflare, outside this repository):
   - four `A` records to GitHub Pages: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`; and four `AAAA` records: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` and `2606:50c0:8003::153`;
   - a `CNAME` record for `www` to `guilhermebkel.github.io`.

   In Settings, Pages, Custom domain, enter `ultimatenostalgiaonline.com` and, when the certificate is ready, turn on **Enforce HTTPS**.

3. **The old hub and the old game domains.** `uno.guilherr.me`, `zerod.guilherr.me` and `pebo.guilherr.me` are not served by this repository any more. They are redirects, made at Cloudflare outside this repository: `uno` to the apex, `zerod` to `zerod.ultimatenostalgiaonline.com` and `pebo` to `pebo.ultimatenostalgiaonline.com`. Pages serves only its custom domain, so `uno` keeps pointing to Pages until the new apex serves a green deploy; only then is its record changed to the redirect.
4. **Social preview.** Upload `design/png/social-preview.png` in Settings, General, Social preview (GitHub has no API for it).

## Each deploy

`release.yml` first requires a green `ci.yml` on the commit of `main` being released, then runs `pnpm build`, uploads `dist/` with `actions/upload-pages-artifact` and publishes it with `actions/deploy-pages`. It does not run the tests again. Merging to `main` publishes nothing until the release runs. A pull request does not deploy: look at it with `pnpm dev`, or download the `dist` artifact of its CI run.

## After the first deploy

- Open `https://ultimatenostalgiaonline.com/` and `/pt-br/`, `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/ads.txt`.
- Open `https://www.ultimatenostalgiaonline.com/` and check that it lands on the apex, and open `https://uno.guilherr.me/` to check that its redirect reaches the apex.
- Validate the structured data in the Rich Results Test and validator.schema.org.
- Add `https://ultimatenostalgiaonline.com` to Google Search Console and Bing Webmaster and submit `sitemap.xml`.
- Check that the GTM script loads: the owner's file is `https://static.guilherr.me/js/gbkel.js`.
