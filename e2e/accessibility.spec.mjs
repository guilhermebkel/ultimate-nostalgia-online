import { waitForFiniteAnimations } from "./settle.mjs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures.mjs";
import { NEEDS_BROWSER } from "./tags.mjs";
import { getPageRoutes, readPageRegistry } from "../scripts/page-routes.mjs";

// Why: one page of each kind in both languages, read from the registry (docs/adr/0017-performance-pages-by-kind.md).
const pages = getPageRoutes(readPageRegistry()).map((route) => route.path);

for (const path of pages) {
  for (const width of [390, 1440]) {
    test(`${path} at ${width}px has no WCAG A or AA violations`, { tag: NEEDS_BROWSER }, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await waitForFiniteAnimations(page);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        violations.map(
          (violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(" ")).join(", ")}`,
        ),
      ).toEqual([]);
    });
  }
}
