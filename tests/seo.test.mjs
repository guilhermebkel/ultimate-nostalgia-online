import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readFile } from "./read-html.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root));
const site = JSON.parse(read("src/data/site.json"));
const games = JSON.parse(read("src/data/games.json"));
const locales = site.locales.map((key) => JSON.parse(read(`src/locales/${key}.json`)));

const getPageFile = (locale) => `dist${locale.path}index.html`;
const findMeta = (html, attribute, name) =>
  new RegExp(`<meta ${attribute}="${name}" content="([^"]*)"`).exec(html)?.[1];
const link = (html, rel) => new RegExp(`<link rel="${rel}" href="([^"]*)"`).exec(html)?.[1];

describe.each(locales)("the page $htmlLang", (locale) => {
  const html = read(getPageFile(locale));
  const url = `${site.url}${locale.path}`;

  it("has one h1 and a title and a description of a useful length", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    const title = /<title>(.*?)<\/title>/.exec(html)[1];
    expect(title.length).toBeGreaterThanOrEqual(10);
    expect(title.length).toBeLessThanOrEqual(65);
    const description = findMeta(html, "name", "description");
    expect(description.length).toBeGreaterThanOrEqual(70);
    expect(description.length).toBeLessThanOrEqual(175);
  });

  it("points the canonical and og:url at its own absolute url", () => {
    expect(link(html, "canonical")).toBe(url);
    expect(findMeta(html, "property", "og:url")).toBe(url);
  });

  it("lists every language and x-default as alternates", () => {
    for (const other of locales) {
      expect(html).toContain(`<link rel="alternate" hreflang="${other.htmlLang}" href="${site.url}${other.path}">`);
    }
    expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${site.url}/">`);
  });

  it("sets the html lang and never blocks indexing", () => {
    expect(html).toContain(`<html lang="${locale.htmlLang}">`);
    expect(findMeta(html, "name", "robots")).not.toMatch(/noindex|nosnippet/);
  });

  it("has the social image, 1200 by 630, and the Twitter card", () => {
    expect(findMeta(html, "property", "og:image")).toBe(`${site.url}/og.png`);
    const png = readFileSync(new URL("dist/og.png", root));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(findMeta(html, "name", "twitter:card")).toBe("summary_large_image");
  });

  it("has JSON-LD that parses and whose ids are unique", () => {
    const json = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)[1]);
    const ids = json["@graph"].map((node) => node["@id"]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has its text in the static html, with no script building it", () => {
    const text = html
      .replace(/<script[\s\S]*?<\/script>/g, "")
      .replace(/<style[\s\S]*?<\/style>/g, "")
      .replace(/<svg[\s\S]*?<\/svg>/g, "")
      .replace(/<[^<>]+>/g, " ");
    expect(text.split(/\s+/).filter(Boolean).length).toBeGreaterThan(60);
    expect(html).not.toContain("data-i18n");
  });

  it("links only the live games, and each game is named", () => {
    for (const game of games) {
      expect(html).toContain(locale.games[game.id].name.replace(/&/g, "&amp;"));
    }
    for (const game of games.filter((entry) => entry.status === "soon")) {
      expect(html).not.toContain(`id="${game.id}-link"`);
    }
    // Why: a live game has the button and a link that covers the whole banner, which is hidden from keyboard and screen readers.
    const links = html.match(/<a [^>]*href="https:\/\/zerod\.guilherr\.me"[^>]*>/g);
    expect(links).toHaveLength(2);
    expect(links.filter((tag) => tag.includes('aria-hidden="true"') && tag.includes('tabindex="-1"'))).toHaveLength(1);
  });

  it("only references files that exist in dist", () => {
    const refs = [...html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)]
      .map((match) => match[1])
      .filter((path) => path !== "/");
    for (const path of refs) {
      expect(existsSync(new URL(`dist${path}`, root)) || existsSync(new URL(`dist${path}index.html`, root)), path).toBe(
        true,
      );
    }
  });
});

describe("the site files", () => {
  it("lists every language in the sitemap with the same host as the canonical", () => {
    const sitemap = read("dist/sitemap.xml");
    for (const locale of locales) {
      expect(sitemap).toContain(`<loc>${site.url}${locale.path}</loc>`);
    }
  });

  it("points robots.txt at the sitemap and allows everything", () => {
    const robots = read("dist/robots.txt");
    expect(robots).toContain(`Sitemap: ${site.url}/sitemap.xml`);
    expect(robots).not.toMatch(/^Disallow: \/$/m);
  });

  it("serves the custom domain and tells search engines to skip the 404 page", () => {
    expect(read("dist/CNAME").trim()).toBe(new URL(site.url).hostname);
    expect(read("dist/404.html")).toContain('<meta name="robots" content="noindex">');
  });

  it("lists the live games and the soon games in llms.txt", () => {
    const llms = read("dist/llms.txt");
    expect(llms).toContain("## Games");
    expect(llms).toContain("## Coming soon");
  });
});

describe("files are linked from the site root", () => {
  // Why: the site lives at the root of its own domain, so every file of the site is linked from "/" and nothing else.
  it.each(["dist/index.html", "dist/pt-br/index.html"])("%s links its own files from /", (file) => {
    const own = [...read(file).matchAll(/(?:href|src)="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((url) => !/^(https?:|#|data:|mailto:)/.test(url));
    expect(own.length).toBeGreaterThan(0);
    for (const url of own) {
      expect(url === "./" || url.startsWith("/"), `${url} in ${file}`).toBe(true);
    }
  });

  it("ships the two fonts the stylesheet names", () => {
    expect(readdirSync(new URL("dist/fonts", root)).sort()).toEqual(["figtree.woff2", "fredoka.woff2"]);
  });
});

describe("the footer feedback links", () => {
  // Why: a visitor without a GitHub account must still have a way to send feedback.
  it.each([
    ["dist/index.html", "Send feedback", "Report an issue"],
    ["dist/pt-br/index.html", "Enviar feedback", "Reportar um problema"],
  ])("%s links the feedback page, the issue chooser and the repository", (file, feedback, issue) => {
    const html = read(file);
    const link = (href, text) => new RegExp(`href="${href}"[^>]*>${text}</a>`);
    expect(html).toMatch(link("https://mail.guilherr.me/", feedback));
    expect(html).toMatch(link("https://github.com/guilhermebkel/ultimate-nostalgia-online/issues/new/choose", issue));
    expect(html).toMatch(link("https://github.com/guilhermebkel/ultimate-nostalgia-online", "GitHub"));
  });
});

describe("links that leave the page", () => {
  // Why: every link to another site opens in a new tab, and none of them hands the page to it.
  it.each(["dist/index.html", "dist/pt-br/index.html"])(
    "%s opens external links in a new tab with noopener",
    (file) => {
      const anchors = [...read(file).matchAll(/<a\s[^>]*>/g)].map((m) => m[0]);
      const external = anchors.filter((tag) => /href="https?:\/\//.test(tag));
      // Why: each live card has two external links (the banner and the button), the footer has three; Bestiadle adds two to the six of the other live cards.
      expect(external.length).toBe(11);
      for (const tag of external) {
        expect(tag, tag).toContain('target="_blank"');
        expect(tag, tag).toContain('rel="noopener"');
      }
    },
  );

  it.each(["dist/index.html", "dist/pt-br/index.html"])("%s keeps in-page links in the same tab", (file) => {
    const anchors = [...read(file).matchAll(/<a\s[^>]*>/g)].map((m) => m[0]);
    for (const tag of anchors.filter((t) => /href="(#|\.\/)/.test(t))) {
      expect(tag, tag).not.toContain("target=");
    }
  });
});

describe("titles use a plain hyphen", () => {
  // Why: the title, og:title and twitter:title are shown as typed in search results and link previews.
  it.each(["dist/index.html", "dist/pt-br/index.html", "dist/404.html"])("%s has no em dash anywhere", (file) => {
    expect(read(file)).not.toContain("—");
  });

  it.each(["dist/index.html", "dist/pt-br/index.html"])(
    "%s uses the same title in title, og:title and twitter:title",
    (file) => {
      const html = read(file);
      const title = html.match(/<title>([^<]*)<\/title>/)[1];
      expect(title).toBe("uno - Ultimate Nostalgia Online");
      expect(html).toContain(`<meta property="og:title" content="${title}">`);
      expect(html).toContain(`<meta name="twitter:title" content="${title}">`);
    },
  );
});
