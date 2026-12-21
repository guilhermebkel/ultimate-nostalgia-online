import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const HOME_KIND = "home";
const READY_STATUS = "ready";
const PERF_LOCALE = "en";
const REGISTRY_PATH = fileURLToPath(new URL("../src/data/pages.json", import.meta.url));

export const readPageRegistry = () => JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));

const findRepresentativePages = (pages) => {
  const ready = pages.filter((page) => page.status === READY_STATUS);
  const home = ready.find((page) => page.kind === HOME_KIND);
  if (home === undefined) {
    throw new Error("pages.json has no ready home page.");
  }
  // Why: one page per kind is enough to measure a kind of page; the first one of the registry stands for the others.
  const kinds = [...new Set(ready.map((page) => page.kind))];
  const representatives = kinds.map((kind) => ready.find((page) => page.kind === kind));
  // Why: the home comes first and always keeps both of its languages, so "/" and "/pt-br/" are measured whatever the registry order.
  return [home, ...representatives.filter((page) => page !== home)];
};

const buildRoutes = (page, listLocales) =>
  Object.entries(page.paths)
    .filter(([locale]) => listLocales(page).includes(locale))
    .map(([locale, path]) => ({ id: page.id, kind: page.kind, locale, path }));

export const getPageRoutes = (pages) => {
  const listAllLocales = (page) => Object.keys(page.paths);
  return findRepresentativePages(pages).flatMap((page) => buildRoutes(page, listAllLocales));
};

export const getPerfRoutes = (pages) => {
  const listPerfLocales = (page) => (page.kind === HOME_KIND ? Object.keys(page.paths) : [PERF_LOCALE]);
  // Why: the pt-BR pages of the other kinds use the same components and CSS, so Lighthouse times the home in both languages and one page of each other kind in English (docs/adr/0017-performance-pages-by-kind.md).
  return findRepresentativePages(pages).flatMap((page) => buildRoutes(page, listPerfLocales));
};

export const findUncoveredKinds = (pages, routes) => {
  const covered = new Set(routes.map((route) => route.kind));
  const readyKinds = new Set(pages.filter((page) => page.status === READY_STATUS).map((page) => page.kind));
  return [...readyKinds].filter((kind) => !covered.has(kind));
};
