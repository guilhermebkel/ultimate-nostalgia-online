import { describe, expect, it } from "vitest";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";
import { GAME_ID_TO_CARD_THEME } from "./GameCardTheme";

describe("GAME_ID_TO_CARD_THEME", () => {
  // Why: a game added to games.json without a card would fail the build; this says it in a test first.
  it("has a card for every game of games.json, and no card for a game that is not there", () => {
    const ids = SiteDataUtil.GAMES.map((game) => game.id).sort();
    expect(Object.keys(GAME_ID_TO_CARD_THEME).sort()).toEqual(ids);
  });

  it("gives each card the same status as its game", () => {
    for (const game of SiteDataUtil.GAMES) {
      expect(GAME_ID_TO_CARD_THEME[game.id]?.status, game.id).toBe(game.status);
    }
  });

  // Why: the fan of the Zerod card is the page's largest element on a phone; an entrance that fades the card would move its paint after the fade.
  it("gives the Zerod card no entrance animation", () => {
    expect(GAME_ID_TO_CARD_THEME.zerod.className).not.toContain("animate-pop");
  });

  // Why: the title of a card of another developer is smaller from the hub breakpoint, as in the prototype; Pebo keeps the large title.
  it("sets the title of the cards of other developers smaller from the hub breakpoint, and Pebo's large", () => {
    const readTitle = (id: "bestiadle" | "heros-play" | "pebo"): string => {
      const theme = GAME_ID_TO_CARD_THEME[id];
      if (theme.status !== "live") {
        throw new Error(`The card of ${id} is not live.`);
      }
      return theme.titleClassName;
    };
    for (const id of ["bestiadle", "heros-play"] as const) {
      expect(readTitle(id), id).toContain("hub:text-[clamp(2rem,1rem+2vw,3.25rem)]");
    }
    expect(readTitle("pebo")).not.toContain("hub:text-");
  });

  // Why: the cards of other developers are half a row from the hub breakpoint, so their art stays under the text (its padding is reserved) and no hub: class moves it beside the text.
  it("keeps the art of an image card under the text at every width", () => {
    for (const id of ["bestiadle", "heros-play"] as const) {
      const theme = GAME_ID_TO_CARD_THEME[id];
      if (theme.art.kind !== "image") {
        throw new Error(`The card of ${id} has no image art.`);
      }
      expect(theme.art.className, id).toContain("bottom-[24px]");
      expect(theme.art.className, id).not.toMatch(/hub:(top|right|left|bottom-auto|w-)/u);
      expect(theme.className, id).toContain("hub:min-h-[340px]");
    }
  });
});
