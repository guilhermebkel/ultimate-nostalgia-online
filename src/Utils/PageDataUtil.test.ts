import { describe, expect, it } from "vitest";
import { PageDataUtil } from "./PageDataUtil";
import { SiteDataUtil } from "./SiteDataUtil";

const site = SiteDataUtil.SITE;

describe("PageDataUtil.getReadyPages()", () => {
  it("lists every page of the registry, since all of them are ready", () => {
    expect(PageDataUtil.getReadyPages().map((page) => page.id)).toEqual(PageDataUtil.PAGES.map((page) => page.id));
  });

  it("gives every page of the registry a unique id and a unique path in every language", () => {
    const ids = PageDataUtil.PAGES.map((page) => page.id);
    expect(new Set(ids).size).toBe(ids.length);
    const paths = PageDataUtil.PAGES.flatMap((page) => site.locales.map((key) => page.paths[key]));
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("gives every page of the registry a path in every language, and only known kinds and statuses", () => {
    const kinds = ["home", "games", "game", "article", "articles", "legal", "text"];
    for (const page of PageDataUtil.PAGES) {
      expect(kinds).toContain(page.kind);
      expect(["ready", "planned"]).toContain(page.status);
      for (const key of site.locales) {
        expect(page.paths[key], `${page.id} ${key}`).toMatch(/^\/(.*\/)?$/);
      }
    }
  });
});

describe("PageDataUtil.getReadyPath()", () => {
  it("gives the path of a ready page in a language, and nothing for an unknown one", () => {
    expect(PageDataUtil.getReadyPath("home", "pt-br")).toBe("/pt-br/");
    expect(PageDataUtil.getReadyPath("about", "en")).toBe("/about/");
    expect(PageDataUtil.getReadyPath("zerod", "en")).toBe("/zerod/");
    expect(PageDataUtil.getReadyPath("missing", "en")).toBeUndefined();
  });
});

describe("PageDataUtil.getHomePage()", () => {
  // Why: the home path is also in each locale file, because the widget reads it there; this keeps the two from drifting.
  it("keeps the home page at the path of each locale", () => {
    const home = PageDataUtil.getHomePage();
    expect(home.status).toBe("ready");
    for (const key of site.locales) {
      expect(home.paths[key]).toBe(SiteDataUtil.getLocale(key).path);
    }
  });
});

describe("PageDataUtil.getLanguages()", () => {
  it("maps the html lang of every language to the url of the page in it", () => {
    expect(PageDataUtil.getLanguages(site, PageDataUtil.getHomePage())).toEqual({
      en: "https://ultimatenostalgiaonline.com/",
      "pt-BR": "https://ultimatenostalgiaonline.com/pt-br/",
    });
  });
});
