import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GAME_ID_TO_ART } from "../src/embeds/widget/constants.js";

const readCssColor = (name) => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6});`));
  if (match === null) {
    throw new Error(`no --color-${name} in globals.css`);
  }
  return match[1].toLowerCase();
};

const parseRgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const parseLinearChannel = (value) => {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const getLuminance = (hex) => {
  const [r, g, b] = parseRgb(hex).map(parseLinearChannel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const getContrast = (a, b) => {
  const [light, dark] = [getLuminance(a), getLuminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};
const getDistance = (a, b) => {
  const rgbB = parseRgb(b);
  return Math.hypot(...parseRgb(a).map((value, index) => value - rgbB[index]));
};

// Why: the card of Tilo is coral with white text (GameCardTheme.ts uses text-white); the coral of the brand (#f0603c) gives about 3.3:1 with white, so the card uses a darker coral that passes WCAG AA for normal text.
const WHITE = "#ffffff";
const CARD_TEXT_MIN_CONTRAST = 4.5;
// Why: Tilo's card must read as its own game next to the other cards of uno and of other developers; the closest of them is the dark brown of Hero's Play, about 147 apart.
const MIN_CARD_DISTANCE = 100;
const OTHER_CARD_COLORS = {
  zerod: "#2f6fdd",
  pebo: "#0f5d60",
  bestiadle: "#143b3e",
  abstruct: "#46318f",
  "heros-play": "#3a1f1b",
};

describe("the color of the Tilo card", () => {
  it("is the same in the page styles and in the widget", () => {
    expect(GAME_ID_TO_ART.tilo.color).toBe(readCssColor("tilo"));
  });

  it("keeps white text at WCAG AA contrast (4.5:1)", () => {
    expect(getContrast(WHITE, readCssColor("tilo"))).toBeGreaterThanOrEqual(CARD_TEXT_MIN_CONTRAST);
  });

  it("stays clearly apart from the other cards", () => {
    const tiloColor = readCssColor("tilo");
    for (const [id, color] of Object.entries(OTHER_CARD_COLORS)) {
      expect(getDistance(tiloColor, color), `Tilo vs ${id}`).toBeGreaterThanOrEqual(MIN_CARD_DISTANCE);
    }
  });
});
