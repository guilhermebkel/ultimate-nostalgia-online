import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const HOME_KIND = "home";
const READY_STATUS = "ready";
const REGISTRY_PATH = fileURLToPath(new URL("../src/data/pages.json", import.meta.url));

export const readPageRegistry = () => JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));

export const getPageRoutes = (pages) => {
  const ready = pages.filter((page) => page.status === READY_STATUS);
  const home = ready.find((page) => page.kind === HOME_KIND);
  if (home === undefined) {
    throw new Error("pages.json has no ready home page.");
  }
  // Why: one page per kind is enough to measure a kind of page; the first one of the registry stands for the others.
  const kinds = [...new Set(ready.map((page) => page.kind))];
  const representatives = kinds.map((kind) => ready.find((page) => page.kind === kind));
  // Why: the home comes first and always keeps both of its languages, so "/" and "/pt-br/" are measured whatever the registry order.
  const ordered = [home, ...representatives.filter((page) => page !== home)];
  return ordered.flatMap((page) =>
    Object.entries(page.paths).map(([locale, path]) => ({ id: page.id, kind: page.kind, locale, path })),
  );
};

export const findUncoveredKinds = (pages, routes) => {
  const covered = new Set(routes.map((route) => route.kind));
  const readyKinds = new Set(pages.filter((page) => page.status === READY_STATUS).map((page) => page.kind));
  return [...readyKinds].filter((kind) => !covered.has(kind));
};
