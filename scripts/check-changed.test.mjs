import { describe, expect, it } from "vitest";
import { isSharedRoot, isSiteRoot, planCheck, planSteps } from "./check-changed.mjs";

const HELPER_PATH = "src/Utils/SitemapUtil.ts";

describe("planCheck()", () => {
  it("checks only the changed files when nothing shared changed", () => {
    const changedPaths = [HELPER_PATH, "src/components/SiteHeader.tsx"];
    expect(planCheck({ base: "abc", changedPaths })).toStrictEqual({ kind: "changed", base: "abc" });
  });

  it("runs the full check and says why when the base cannot be resolved", () => {
    expect(planCheck({ base: null, changedPaths: [] })).toStrictEqual({
      kind: "full",
      reason: "origin/main could not be resolved",
    });
  });

  it.each([
    "package.json",
    "pnpm-lock.yaml",
    "tsconfig.json",
    "eslint.config.mjs",
    ".oxlintrc.json",
    "vitest.config.mjs",
    "playwright.config.mjs",
    "scripts/eslint-local-rules.mjs",
    "src/Protocols/SiteProtocol.ts",
    "src/data/games.json",
    "src/locales/en.json",
    ".github/workflows/ci.yml",
  ])("runs the full check when %s changed", (path) => {
    expect(planCheck({ base: "abc", changedPaths: [HELPER_PATH, path] })).toStrictEqual({
      kind: "full",
      reason: `${path} is a shared root`,
    });
  });
});

describe("planSteps()", () => {
  it("does not build when no file the page renders changed", () => {
    expect(planSteps([HELPER_PATH, "docs/adr/0013-performance-budgets.md"])).not.toContain("check:budgets");
  });

  it("builds and checks the budgets when the page renders differently", () => {
    expect(planSteps(["src/components/SiteHeader.tsx"]).slice(-2)).toStrictEqual(["build", "check:budgets"]);
  });
});

describe("isSiteRoot()", () => {
  it.each(["src/app/globals.css", "src/components/GameCard/GameCardArt.tsx", "public/img/pebo-figure.webp"])(
    "treats %s as a file the page renders",
    (path) => {
      expect(isSiteRoot(path)).toBe(true);
    },
  );

  it("leaves a unit's helper out", () => {
    expect(isSiteRoot(HELPER_PATH)).toBe(false);
  });
});

describe("isSharedRoot()", () => {
  it("leaves ordinary source files out", () => {
    expect(isSharedRoot("src/Protocolsish.ts")).toBe(false);
    expect(isSharedRoot("src/components/package.json.tsx")).toBe(false);
  });
});
