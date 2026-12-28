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

  // Why: the Tilo icon is a full square; a rounded frame would show the coral of the card in its corners.
  it("gives the Tilo art no rounded corners", () => {
    expect(GAME_ID_TO_CARD_THEME.tilo.art).toMatchObject({ className: expect.not.stringContaining("rounded") });
  });

  // Why: the fan of the Zerod card is the page's largest element on a phone; an entrance that fades the card would move its paint after the fade.
  it("gives the Zerod card no entrance animation", () => {
    expect(GAME_ID_TO_CARD_THEME.zerod.className).not.toContain("animate-pop");
  });

  // Why: the prototype sets the titles of the cards of uno to one size (clamp(2.6rem, 1rem + 4.4vw, 5.2rem)), measured at 320 to 1920 px; a card of uno with another size would differ from it.
  it("gives every live card of uno the title size of the prototype", () => {
    for (const game of SiteDataUtil.GAMES.filter((entry) => entry.maker === "uno")) {
      const theme = GAME_ID_TO_CARD_THEME[game.id];
      if (theme.status !== "live") {
        continue;
      }
      expect(theme.titleClassName, game.id).toContain("text-[clamp(2.6rem,1rem+4.4vw,5.2rem)]");
    }
  });

  // Why: the cards of other developers are smaller than the cards of uno, so their titles are too; a title at the size of uno would not fit a square card beside its art.
  it("gives the cards of other developers a smaller title than the cards of uno", () => {
    for (const game of SiteDataUtil.GAMES.filter((entry) => entry.maker === "other")) {
      const theme = GAME_ID_TO_CARD_THEME[game.id];
      if (theme.status !== "live") {
        throw new Error(`The card of ${game.id} is not live.`);
      }
      expect(theme.titleClassName, game.id).not.toContain("5.2rem");
    }
  });

  // Why: below the hub breakpoint the art of a card of another developer sits under its text, and from the hub breakpoint it sits to the right of the text, centred on the height, so the card keeps the text on the left and the art on the right.
  it("moves the art of a card of another developer beside the text from the hub breakpoint", () => {
    for (const id of ["bestiadle", "heros-play"] as const) {
      const theme = GAME_ID_TO_CARD_THEME[id];
      if (theme.art.kind !== "image") {
        throw new Error(`The card of ${id} has no image art.`);
      }
      expect(theme.art.className, id).toContain("bottom-[24px]");
      expect(theme.art.className, id).toContain("hub:right-[22px]");
      expect(theme.art.className, id).toContain("hub:w-[28%]");
      expect(theme.art.className, id).toContain("hub:-translate-y-1/2");
      expect(theme.className, id).toContain("hub:pr-[calc(28%+34px)]");
    }
  });

  // Why: the cards of other developers were square from the hub breakpoint, which left an empty band under the text; a card now takes its height from its content, so a square format (or a fixed height) must not come back.
  it("gives the cards of other developers no square format and no fixed height from the hub breakpoint", () => {
    for (const id of ["bestiadle", "heros-play"] as const) {
      const { className } = GAME_ID_TO_CARD_THEME[id];
      expect(className, id).not.toContain("aspect-");
      expect(className, id).not.toMatch(/hub:h-/);
      expect(className, id).not.toMatch(/hub:self-/);
      expect(className, id).toContain("hub:min-h-[240px]");
    }
  });

  // Why: two cards of one row share the height only while both are grid items that stretch; a card that aligns itself would be shorter than its neighbour.
  it("keeps the two cards of other developers stretched to one row height from the hub breakpoint", () => {
    for (const id of ["bestiadle", "heros-play"] as const) {
      const { className } = GAME_ID_TO_CARD_THEME[id];
      expect(className, id).not.toMatch(/hub:(self|place-self|justify-self|align-self)/);
      expect(className, id).not.toMatch(/(^|\s)(self|place-self|justify-self|align-self)-/);
    }
  });
});
