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

  describe("the art of the Tilo and Abstruct cards", () => {
    it.each([
      ["tilo", "/img/tilo.webp"],
      ["abstruct", "/img/abstruct.webp"],
    ] as const)("is the game's app icon, decorative, at its real size: %s", (id, src) => {
      const markup = renderToStaticMarkup(<GameCardArt art={GAME_ID_TO_CARD_THEME[id].art} />);

      expect(markup).toContain(`src="${src}"`);
      expect(markup).toContain('width="512" height="512"');
      expect(markup).toContain('alt=""');
      expect(markup).toContain('aria-hidden="true"');
    });
  });

  describe("the art of the Bestiadle card", () => {
    it("is the game's image, decorative: the pointer tilts it and a screen reader skips it", () => {
      const markup = renderToStaticMarkup(<GameCardArt art={GAME_ID_TO_CARD_THEME.bestiadle.art} />);

      expect(markup).toContain('src="/img/bestiadle.webp"');
      expect(markup).toContain('width="192" height="192"');
      expect(markup).toContain('alt=""');
      expect(markup).toContain('aria-hidden="true"');
      expect(markup).toMatch(/<img data-tilt-target(="[^"]*")? /);
    });
  });
});
