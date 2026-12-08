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

  it("makes exactly one card the page heading", () => {
    const headings = Object.values(GAME_ID_TO_CARD_THEME).filter(
      (theme) => theme.status === "live" && theme.heading === "h1",
    );
    expect(headings).toHaveLength(1);
  });
});
