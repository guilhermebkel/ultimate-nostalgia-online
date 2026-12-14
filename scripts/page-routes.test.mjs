import { describe, it, expect } from "vitest";
import { findUncoveredKinds, getPageRoutes, readPageRegistry } from "./page-routes.mjs";

const HOME = { id: "home", kind: "home", status: "ready", paths: { en: "/", "pt-br": "/pt-br/" } };
const ABOUT = { id: "about", kind: "text", status: "ready", paths: { en: "/about/", "pt-br": "/pt-br/sobre/" } };
const ZEROD = { id: "zerod", kind: "game", status: "ready", paths: { en: "/zerod/", "pt-br": "/pt-br/zerod/" } };
const ZEROD_GUIDE = {
  id: "zerod-guide",
  kind: "article",
  status: "ready",
  paths: { en: "/articles/zerod-guide/", "pt-br": "/pt-br/artigos/guia-zerod/" },
};
const PLANNED_GAME = { id: "pebo", kind: "game", status: "planned", paths: { en: "/pebo/", "pt-br": "/pt-br/pebo/" } };

describe("getPageRoutes()", () => {
  describe("a registry with the home and one ready page of each other kind", () => {
    it("measures the first ready page of each kind in both languages", () => {
      const routes = getPageRoutes([HOME, ABOUT, ZEROD, ZEROD_GUIDE]);

      expect(routes.map((route) => route.path)).toStrictEqual([
        "/",
        "/pt-br/",
        "/about/",
        "/pt-br/sobre/",
        "/zerod/",
        "/pt-br/zerod/",
        "/articles/zerod-guide/",
        "/pt-br/artigos/guia-zerod/",
      ]);
    });
  });

  describe("two ready pages of the same kind", () => {
    it("measures only the first one of the registry", () => {
      const aboutCopy = { ...ABOUT, id: "about-copy", paths: { en: "/about-copy/", "pt-br": "/pt-br/copia/" } };

      const routes = getPageRoutes([HOME, ABOUT, aboutCopy]);

      expect(routes.map((route) => route.id)).toStrictEqual(["home", "home", "about", "about"]);
    });
  });

  describe("a home that the registry lists after the other pages", () => {
    it("still measures the home first, in both languages", () => {
      const routes = getPageRoutes([ABOUT, HOME]);

      expect(routes.slice(0, 2).map((route) => route.path)).toStrictEqual(["/", "/pt-br/"]);
    });
  });

  describe("a planned page of a kind with no ready page", () => {
    it("does not measure it", () => {
      const routes = getPageRoutes([HOME, PLANNED_GAME]);

      expect(routes.map((route) => route.path)).toStrictEqual(["/", "/pt-br/"]);
    });
  });

  describe("a registry with no ready home", () => {
    it("throws, because the home is always measured", () => {
      expect(() => getPageRoutes([ABOUT])).toThrow("pages.json has no ready home page.");
    });
  });
});

describe("findUncoveredKinds()", () => {
  describe("routes that cover every ready kind", () => {
    it("reports nothing", () => {
      const pages = [HOME, ABOUT, ZEROD];

      expect(findUncoveredKinds(pages, getPageRoutes(pages))).toStrictEqual([]);
    });
  });

  describe("routes that leave out a ready kind", () => {
    it("names the kind that has no route", () => {
      const pages = [HOME, ABOUT, ZEROD];
      const routes = getPageRoutes([HOME, ABOUT]);

      expect(findUncoveredKinds(pages, routes)).toStrictEqual(["game"]);
    });
  });

  describe("a kind whose only page is planned", () => {
    it("is not required, because it has no route yet", () => {
      expect(findUncoveredKinds([HOME, PLANNED_GAME], getPageRoutes([HOME]))).toStrictEqual([]);
    });
  });
});

describe("the real registry", () => {
  it("is covered by the routes of every ready kind, in both languages", () => {
    const pages = readPageRegistry();
    const routes = getPageRoutes(pages);

    expect(findUncoveredKinds(pages, routes)).toStrictEqual([]);
    expect(routes.map((route) => route.path)).toContain("/");
    expect(routes.map((route) => route.path)).toContain("/pt-br/");
    for (const locale of ["en", "pt-br"]) {
      expect(routes.filter((route) => route.locale === locale).length).toBe(
        new Set(routes.map((route) => route.kind)).size,
      );
    }
  });
});
