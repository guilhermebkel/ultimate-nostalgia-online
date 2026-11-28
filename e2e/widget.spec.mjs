import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures.mjs";
import { CRITICAL_FLOW, NEEDS_BROWSER } from "./tags.mjs";

// Why: the page that embeds the widget is a blank page served by the test, so the script tag is the same one a game would write.
const embed = async (page, dataset = {}) => {
  await page.goto("/404.html");
  await page.evaluate((data) => {
    const script = document.createElement("script");
    script.src = "/widget.js";
    Object.assign(script.dataset, data);
    document.body.append(script);
  }, dataset);
  await expect(page.locator("#uno-widget")).toBeAttached();
};

const fab = (page) => page.locator("#uno-widget .fab");
const tab = (page) => page.locator("#uno-widget .tab");
const panel = (page) => page.locator("#uno-widget .panel");

test("the button opens the panel with the live games and closes it again", { tag: CRITICAL_FLOW }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await embed(page);
  await expect(panel(page)).toBeHidden();
  await fab(page).click();
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).locator(".card")).not.toHaveCount(0);
  await panel(page).getByRole("button").first().click();
  await expect(panel(page)).toBeHidden();
});

test("Escape closes the panel and gives the focus back to the button", { tag: CRITICAL_FLOW }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await embed(page);
  await fab(page).click();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(fab(page)).toBeFocused();
});

test("data-game marks the card of the current game", { tag: CRITICAL_FLOW }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await embed(page, { game: "zerod" });
  await fab(page).click();
  await expect(panel(page).locator(".chip")).toHaveCount(1);
});

test("the button sits at the position the page chose", { tag: NEEDS_BROWSER }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await embed(page, { buttonPosition: "top-left", buttonOffsetX: "10", buttonOffsetY: "20" });
  const box = await fab(page).boundingBox();
  expect(box).toMatchObject({ x: 10, y: 20 });
});

test(
  "on a phone the tab hides while the drawer is open and comes back on close",
  { tag: NEEDS_BROWSER },
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await embed(page);
    await expect(fab(page)).toBeHidden();
    await tab(page).click();
    await expect(panel(page)).toBeVisible();
    await expect(tab(page)).toBeHidden();
    await panel(page).getByRole("button").first().click();
    await expect(tab(page)).toBeVisible();
  },
);

test("the tab can move to the left edge", { tag: NEEDS_BROWSER }, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await embed(page, { tabSide: "left" });
  const box = await tab(page).boundingBox();
  expect(box.x).toBe(0);
});

for (const width of [390, 1440]) {
  test(`the open widget at ${width}px has no WCAG A or AA violations`, { tag: NEEDS_BROWSER }, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await embed(page);
    await page.locator(width > 899 ? "#uno-widget .fab" : "#uno-widget .tab").click();
    await expect(panel(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include("#uno-widget")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(violations.map((violation) => violation.id)).toEqual([]);
  });
}
