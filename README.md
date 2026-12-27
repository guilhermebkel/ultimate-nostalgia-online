<p align="center">
  <img src="design/png/social-preview.png" alt="uno, Ultimate Nostalgia Online: games you grew up with, reimagined with multiplayer and new mechanics. Free to play with your friends in the browser" width="640">
</p>

<p align="center">
  <a href="https://github.com/guilhermebkel/ultimate-nostalgia-online/actions/workflows/ci.yml"><img src="https://github.com/guilhermebkel/ultimate-nostalgia-online/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
</p>

**uno** (Ultimate Nostalgia Online): games you grew up with, reimagined with multiplayer and new mechanics. Free to play with your friends in the browser.

## Games

| Game        | Description                                                                   | Status  | Link                                                                                 |
| ----------- | ----------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------ |
| Zerod       | A free card game for up to 12 friends.                                        | Out now | [zerod.ultimatenostalgiaonline.com](https://zerod.ultimatenostalgiaonline.com)       |
| Pebo        | Online 3D foosball. Up to 8 friends.                                          | Out now | [pebo.ultimatenostalgiaonline.com](https://pebo.ultimatenostalgiaonline.com)         |
| Tilo        | Online dominoes for 2 to 8 friends. Open a room and send the link.            | Out now | [tilo.ultimatenostalgiaonline.com](https://tilo.ultimatenostalgiaonline.com)         |
| Abstruct    | A 3D party game for 3 to 8 friends. Stack a sculpture, then guess its phrase. | Out now | [abstruct.ultimatenostalgiaonline.com](https://abstruct.ultimatenostalgiaonline.com) |
| Bestiadle   | A free daily guessing game about animals.                                     | Out now | [bestiadle.com](https://bestiadle.com/)                                              |
| Hero's Play | A rock rhythm game in the browser.                                            | Out now | [herosplay.online](https://herosplay.online/)                                        |

## What you get

|                                        |                                                                                                                                                                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hub, games and articles, two languages | the hub, the games, the Zerod, Pebo, Tilo and Abstruct pages and the articles, in English and pt-BR (`/`, `/pt-br/`, `/zerod/`, `/pt-br/artigos/`), plain static HTML |
| SEO and GEO built in                   | canonical, `hreflang`, Open Graph, JSON-LD, sitemap, `robots.txt`, `llms.txt`, tested over the built files                                                            |
| Next.js, static export                 | responsive from 320 px to 1920 px, the text is in the HTML and never built by a script                                                                                |

## Development

    nvm use            # Node 22
    pnpm install
    pnpm dev           # Next dev server on :3000
    pnpm build         # static export into dist/
    pnpm check:changed # what the branch changed against origin/main
    pnpm check         # format, types, lint, quality, unit tests, the test pyramid and e2e

Playwright needs a browser once: `pnpm exec playwright install chromium`.

## Deploys

The site is published to GitHub Pages by hand: Actions, Release, Run workflow, on `main`. A merge alone does not publish it ([ADR 0011](docs/adr/0011-manual-release-of-the-site.md)). One-time setup (Pages source, DNS, HTTPS) is in [`docs/deploying.md`](docs/deploying.md).

## FAQ

<details>
<summary><b>Are the games free?</b></summary>

Yes. They run in the browser, with no install.

</details>

<details>
<summary><b>Do I need an account to play?</b></summary>

No. The hub has no accounts and stores nothing. Each game asks only for a nickname.

</details>

<details>
<summary><b>Can I add a game?</b></summary>

Yes, see [`docs/adding-a-game.md`](docs/adding-a-game.md).

</details>

<details>
<summary><b>Why is there no language switch?</b></summary>

Each language is its own URL ([ADR 0003](docs/adr/0003-locales-as-separate-urls.md)).

</details>

<details>
<summary><b>Is it affiliated with Mattel or the card game UNO?</b></summary>

No. "uno" here is short for Ultimate Nostalgia Online (see the warning in [`design/README.md`](design/README.md)).

</details>

## Contributing

Open an issue with one of the forms: a bug in a game, a feature for a game, or a task for the hub. Pull requests follow [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md). Licensed under [MIT](LICENSE).
