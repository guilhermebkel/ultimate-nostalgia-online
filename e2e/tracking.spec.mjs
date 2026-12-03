import { expect, test } from "./fixtures.mjs";
import { CRITICAL_FLOW } from "./tags.mjs";

test.use({ viewport: { width: 1440, height: 900 } });

const readClickTarget = (page, point) =>
  page.evaluate(({ x, y }) => {
    // Why: gbkel.js (static.guilherr.me) sends the events and is not loaded in tests, so the test reads what the click lands on, which is what the script reads.
    const target = document.elementFromPoint(x, y)?.closest("[data-track-event]");
    return target && { event: target.dataset.trackEvent, placement: target.getAttribute("data-track-param-placement") };
  }, point);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("a point beside the button of a live card is a click on the banner", { tag: CRITICAL_FLOW }, async ({ page }) => {
  const card = page.locator("#zerod");
  const button = await card.locator('a[data-track-param-placement="button"]').boundingBox();
  const box = await card.boundingBox();
  // Why: this point is on the row of the button, far from it: the card is clickable there, not only on the banner.
  const target = await readClickTarget(page, { x: box.x + box.width * 0.75, y: button.y + button.height / 2 });
  expect(target).toEqual({ event: "game_card_click", placement: "banner" });
});

test("the button of a live game is a click on the button", { tag: CRITICAL_FLOW }, async ({ page }) => {
  const button = await page.locator('#zerod a[data-track-param-placement="button"]').boundingBox();
  const target = await readClickTarget(page, { x: button.x + button.width / 2, y: button.y + button.height / 2 });
  expect(target).toEqual({ event: "game_card_click", placement: "button" });
});

test("the banner of another live game is a click on the banner", { tag: CRITICAL_FLOW }, async ({ page }) => {
  const card = page.locator("#heros-play");
  await card.scrollIntoViewIfNeeded();
  const box = await card.boundingBox();
  const target = await readClickTarget(page, { x: box.x + box.width * 0.55, y: box.y + box.height * 0.3 });
  expect(target).toEqual({ event: "game_card_click", placement: "banner" });
});
