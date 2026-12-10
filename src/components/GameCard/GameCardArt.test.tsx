import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GameCardArt } from "./GameCardArt";
import { GAME_ID_TO_CARD_THEME } from "./GameCardTheme";

describe("GameCardArt", () => {
  describe("the art of an image card", () => {
    it("is loaded lazily, so React does not preload it before the largest element of the page", () => {
      const markup = renderToStaticMarkup(<GameCardArt art={GAME_ID_TO_CARD_THEME["heros-play"].art} />);

      expect(markup).toContain('loading="lazy"');
    });
  });

  describe("the art of the Bestiadle card", () => {
    it("is a decorative drawing that the pointer tilts and a screen reader skips", () => {
      const markup = renderToStaticMarkup(<GameCardArt art={GAME_ID_TO_CARD_THEME.bestiadle.art} />);

      expect(markup).toMatch(/^<div data-tilt-target(="[^"]*")? class="[^"]+" aria-hidden="true"><svg /);
      expect(markup).not.toContain("<img");
    });
  });
});
