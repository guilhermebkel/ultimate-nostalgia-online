import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures.mjs";
import { CRITICAL_FLOW, NEEDS_BROWSER } from "./tags.mjs";

const mountWidget = async (page, dataset = {}) => {
  await page.goto("/404.html");
  await page.evaluate((data) => {
    const script = document.createElement("script");
    script.src = "/widget.js";
    Object.assign(script.dataset, data);
    document.body.append(script);
  }, dataset);
  await expect(page.locator("#uno-widget")).toBeAttached();
};

const getFab = (page) => page.locator("#uno-widget .fab");
const getTab = (page) => page.locator("#uno-widget .tab");
const getPanel = (page) => page.locator("#uno-widget .panel");

test("the button opens the panel with the live games and closes it again", { tag: CRITICAL_FLOW }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mountWidget(page);
  await expect(getPanel(page)).toBeHidden();
  await getFab(page).click();
  await expect(getPanel(page)).toBeVisible();
  await expect(getPanel(page).locator(".card")).not.toHaveCount(0);
  await getPanel(page).getByRole("button").first().click();
  await expect(getPanel(page)).toBeHidden();
});

test("Escape closes the panel and gives the focus back to the button", { tag: CRITICAL_FLOW }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mountWidget(page);
  await getFab(page).click();
  await page.keyboard.press("Escape");
  await expect(getPanel(page)).toBeHidden();
  await expect(getFab(page)).toBeFocused();
});

test("data-game marks the card of the current game", { tag: CRITICAL_FLOW }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mountWidget(page, { game: "zerod" });
  await getFab(page).click();
  await expect(getPanel(page).locator(".chip")).toHaveCount(1);
});

test("the button sits at the position the page chose", { tag: NEEDS_BROWSER }, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mountWidget(page, { buttonPosition: "top-left", buttonOffsetX: "10", buttonOffsetY: "20" });
  const box = await getFab(page).boundingBox();
  expect(box).toMatchObject({ x: 10, y: 20 });
});

test(
  "on a phone the tab hides while the drawer is open and comes back on close",
  { tag: NEEDS_BROWSER },
  async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await mountWidget(page);
    await expect(getFab(page)).toBeHidden();
    await getTab(page).click();
    await expect(getPanel(page)).toBeVisible();
    await expect(getTab(page)).toBeHidden();
    await getPanel(page).getByRole("button").first().click();
    await expect(getTab(page)).toBeVisible();
  },
);

test("the tab can move to the left edge", { tag: NEEDS_BROWSER }, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mountWidget(page, { tabSide: "left" });
  const box = await getTab(page).boundingBox();
  expect(box.x).toBe(0);
});

test(
  "the panel stays while it closes, then goes, and the focus returns to the button",
  { tag: NEEDS_BROWSER },
  async ({ page }) => {
    await page.clock.install();
    await page.setViewportSize({ width: 1440, height: 900 });
    await mountWidget(page);
    await getFab(page).click();
    await getPanel(page).getByRole("button").first().click();
    await expect(page.locator("#uno-widget .root")).toHaveAttribute("data-closing", "true");
    await expect(getPanel(page)).toBeVisible();
    await page.clock.runFor(1000);
    await expect(getPanel(page)).toBeHidden();
    await expect(getFab(page)).toBeFocused();
  },
);

test("the drawer slides out before the tab comes back", { tag: NEEDS_BROWSER }, async ({ page }) => {
  await page.clock.install();
  await page.setViewportSize({ width: 390, height: 844 });
  await mountWidget(page);
  await getTab(page).click();
  await getPanel(page).getByRole("button").first().click();
  await expect(getPanel(page)).toBeVisible();
  await expect(getTab(page)).toBeHidden();
  await page.clock.runFor(1000);
  await expect(getPanel(page)).toBeHidden();
  await expect(getTab(page)).toBeVisible();
  await expect(getTab(page)).toBeFocused();
});

test("with reduced motion the panel closes at once", { tag: NEEDS_BROWSER }, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await mountWidget(page);
  await getFab(page).click();
  await getPanel(page).getByRole("button").first().click();
  await expect(getPanel(page)).toBeHidden();
  await expect(page.locator("#uno-widget .root")).toHaveAttribute("data-closing", "false");
});

for (const width of [390, 1440]) {
  test(`the open widget at ${width}px has no WCAG A or AA violations`, { tag: NEEDS_BROWSER }, async ({ page }) => {
    // Why: the cards fade in, and axe reads the blended colors of a half-visible card as low contrast; without motion they are final at once.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: 900 });
    await mountWidget(page);
    await page.locator(width > 899 ? "#uno-widget .fab" : "#uno-widget .tab").click();
    await expect(getPanel(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include("#uno-widget")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(violations.map((violation) => violation.id)).toEqual([]);
  });
}
