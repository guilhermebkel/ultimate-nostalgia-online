import { readFileSync } from "node:fs";
import { waitForFiniteAnimations } from "./settle.mjs";
import { expect, test } from "./fixtures.mjs";
import { CRITICAL_FLOW, NEEDS_BROWSER } from "./tags.mjs";

const viewports = [
  { name: "phone", width: 390, height: 844 },
  { name: "small phone", width: 320, height: 640 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1440, height: 900 },
  { name: "wide", width: 1920, height: 1080 },
];
const pages = ["/", "/pt-br/"];

for (const path of pages) {
  for (const viewport of viewports) {
    test.describe(`${path} at ${viewport.name} (${viewport.width}px)`, () => {
      test.use({ viewport: { width: viewport.width, height: viewport.height } });

      test("has no horizontal scroll", { tag: NEEDS_BROWSER }, async ({ page }) => {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await waitForFiniteAnimations(page);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBe(0);
      });
    });
  }
}

// Why: which cards are live and how many links each has are unit tests (tests/tracking.test.mjs); a browser checks only that the playable links are on screen, which depends on the layout.
for (const path of pages) {
  for (const width of [390, 1440]) {
    test(`the playable links of ${path} are on screen at ${width}px`, { tag: NEEDS_BROWSER }, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      for (const origin of [
        "https://zerod.ultimatenostalgiaonline.com",
        "https://pebo.ultimatenostalgiaonline.com",
        "https://tilo.ultimatenostalgiaonline.com",
        "https://abstruct.ultimatenostalgiaonline.com",
        "https://bestiadle.com",
        "https://herosplay.online",
      ]) {
        await expect(page.locator(`main a[href^="${origin}"]:not([aria-hidden])`)).toBeVisible();
      }
    });
  }
}

// Why: the cards of other developers keep the rectangle of their content from the hub breakpoint, and both cards of a row share its height; a browser measures the boxes, which a class test cannot.
for (const path of pages) {
  for (const width of [900, 1024, 1440, 1920]) {
    test(
      `the cards of other developers of ${path} are rectangles of one height at ${width}px`,
      { tag: NEEDS_BROWSER },
      async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        await waitForFiniteAnimations(page);
        const bestiadle = await page.locator("#bestiadle").boundingBox();
        const heros = await page.locator("#heros-play").boundingBox();
        expect(bestiadle).not.toBeNull();
        expect(heros).not.toBeNull();
        expect(bestiadle.width / bestiadle.height).toBeGreaterThan(1.2);
        expect(heros.width / heros.height).toBeGreaterThan(1.2);
        expect(Math.abs(bestiadle.height - heros.height)).toBeLessThanOrEqual(1);
        // Why: the space under the button is the card's bottom padding (22 px), the same as the space above the status label, not a band of the old square.
        const button = await page.locator("#bestiadle a.cta").boundingBox();
        expect(bestiadle.y + bestiadle.height - (button.y + button.height)).toBeLessThanOrEqual(40);
      },
    );
  }
}

test.describe("Zerod card", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("keeps the card fan below the Play button on a phone", { tag: NEEDS_BROWSER }, async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await waitForFiniteAnimations(page);
    // Why: the Zerod card has two links now (Play now and How to play), so the button is found by its name.
    const button = await page.locator("#zerod").getByRole("link", { name: "Play now" }).boundingBox();
    const fan = await page.locator("#fan").boundingBox();
    expect(button).not.toBeNull();
    expect(fan).not.toBeNull();
    expect(fan.y).toBeGreaterThanOrEqual(button.y + button.height);
  });
});

test("answers an unknown path with the 404 page", { tag: NEEDS_BROWSER }, async ({ page }) => {
  const response = await page.goto("/old-uno-game/room");
  expect(response?.status()).toBe(404);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", "noindex");
});

test("the whole Zerod banner opens the game in a new tab", { tag: CRITICAL_FLOW }, async ({ page, context }) => {
  // Why: the new tab is a page of the same context, so its request is answered here instead of reaching the network.
  await context.route(
    (url) => url.hostname === "zerod.ultimatenostalgiaonline.com",
    (route) => route.fulfill({ contentType: "text/html", body: "<title>zerod</title>" }),
  );
  await page.goto("/");
  const card = page.locator("#zerod");
  const box = await card.boundingBox();
  const [popup] = await Promise.all([
    context.waitForEvent("page"),
    // Why: this point of the banner is neither the button nor the text, so only the banner link can catch the click.
    page.mouse.click(box.x + box.width * 0.55, box.y + box.height * 0.3),
  ]);
  await popup.waitForLoadState();
  expect(popup.url()).toContain("zerod.ultimatenostalgiaonline.com");
});

for (const name of ["zerod", "pebo", "tilo", "abstruct", "bestiadle", "heros-play"]) {
  test(`the art of the ${name} card follows the pointer`, { tag: NEEDS_BROWSER }, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const card = page.locator(`[data-track-param-game-id="${name}"]`);
    const art = card.locator("[data-tilt-target]");
    await card.scrollIntoViewIfNeeded();
    // Why: the card scales in on load (pop), so a box measured before the entrance ends is not where the card finally sits, and the pointer would end up inside it.
    await card.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
    const box = await card.boundingBox();
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height / 2);
    await expect.poll(() => art.evaluate((element) => element.style.getPropertyValue("--tilt"))).not.toBe("");
    await page.mouse.move(box.x - 20, box.y - 20);
    await expect.poll(() => art.evaluate((element) => element.style.getPropertyValue("--tilt"))).toBe("0");
  });
}

// Why: the header is the logo on the left and the navigation on the right; the intro is the first thing under it, and the menu button shows below 600 px only when a page of the navigation is ready.
const NAV_PAGE_IDS = ["games", "articles", "about", "contact"];
const readyNavCount = JSON.parse(readFileSync(new URL("../src/data/pages.json", import.meta.url), "utf8")).filter(
  (page) => page.status === "ready" && NAV_PAGE_IDS.includes(page.id),
).length;

for (const width of [390, 1440]) {
  test(
    `the logo is on the left and the intro comes under the header at ${width}px`,
    { tag: NEEDS_BROWSER },
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const logo = await page.locator("header a svg").first().boundingBox();
      const intro = await page.locator("main h1").boundingBox();
      expect(logo.x).toBeLessThan(width / 2);
      expect(intro.y).toBeGreaterThan(logo.y + logo.height);
    },
  );

  test(`the navigation shows the ready pages at ${width}px`, { tag: NEEDS_BROWSER }, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator(".menu-nav a")).toHaveCount(readyNavCount);
    if (readyNavCount > 0) {
      await expect(page.locator(".menu-summary")).toBeVisible({ visible: width < 600 });
    }
  });
}
