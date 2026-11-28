import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GAME_ID_TO_ART } from "../src/scripts/widget/constants.js";
import { getCurrentGameId, getLocaleKey } from "../src/scripts/widget/model.js";
import { DEFAULTS, parseOptions } from "../src/scripts/widget/options.js";
import { prepareSvg, wrapTiles } from "../src/scripts/widget/svg.js";

const readJson = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const games = readJson("src/data/games.json");
const live = games.filter((game) => game.status === "live");
const readWidgetBundle = () => readFileSync(new URL("../dist/widget.js", import.meta.url), "utf8");

describe("the options of the script tag", () => {
  it("falls back to the defaults of the prototype when the page sets nothing", () => {
    expect(parseOptions({})).toEqual(DEFAULTS);
  });

  it("reads the position of the button and of the tab", () => {
    const options = parseOptions({
      buttonPosition: "top-left",
      buttonOffsetX: "8",
      buttonOffsetY: "96",
      tabSide: "left",
      tabOffsetY: "30%",
    });
    expect(options).toMatchObject({
      buttonPosition: "top-left",
      buttonOffsetX: 8,
      buttonOffsetY: 96,
      tabSide: "left",
      tabOffsetY: "30%",
    });
  });

  it("ignores a value that is not allowed", () => {
    const options = parseOptions({ buttonPosition: "middle", tabSide: "up", tabOffsetY: "calc(1px)", zIndex: "-3" });
    expect(options).toMatchObject({
      buttonPosition: DEFAULTS.buttonPosition,
      tabSide: DEFAULTS.tabSide,
      tabOffsetY: DEFAULTS.tabOffsetY,
      zIndex: DEFAULTS.zIndex,
    });
  });
});

describe("the model of the widget", () => {
  it("picks the language of the page, then the language of <html>, then the default", () => {
    expect(getLocaleKey({ lang: "pt-br", documentLang: "en" })).toBe("pt-br");
    expect(getLocaleKey({ lang: "", documentLang: "pt-BR" })).toBe("pt-br");
    expect(getLocaleKey({ lang: "", documentLang: "fr" })).toBe("en");
  });

  it("knows the current game by the host or by data-game", () => {
    const [first] = live;
    expect(getCurrentGameId({ game: "", hostname: new URL(first.url).hostname })).toBe(first.id);
    expect(getCurrentGameId({ game: first.id, hostname: "example.com" })).toBe(first.id);
    expect(getCurrentGameId({ game: "", hostname: "example.com" })).toBe("");
  });

  it("has art for every game, so a new game cannot ship a broken card", () => {
    expect(live.map((game) => game.id).filter((id) => !(id in GAME_ID_TO_ART))).toEqual([]);
  });
});

describe("the brand svg", () => {
  const tiles = '<rect x="0"/><rect x="1"/><path d="M0"/>'.repeat(2);

  it("wraps each tile so it can hop on its own", () => {
    expect(wrapTiles(tiles).match(/class="tile"/g)).toHaveLength(2);
    expect(wrapTiles(tiles)).toContain('style="--i:1"');
  });

  it("hides the svg from screen readers and drops its title", () => {
    const svg = prepareSvg({ svg: '<svg role="img" viewBox="0 0 1 1"><title>uno</title></svg>', className: "icon" });
    expect(svg).toBe('<svg aria-hidden="true" focusable="false" class="icon" viewBox="0 0 1 1"></svg>');
  });
});

describe("dist/widget.js", () => {
  it("links every live game and none that is coming soon", () => {
    const bundle = readWidgetBundle();
    for (const game of live) {
      expect(bundle).toContain(game.url);
    }
    for (const game of games.filter((entry) => entry.status === "soon")) {
      expect(bundle).not.toContain(`"id":"${game.id}","status":"live"`);
    }
  });

  it("is a single file: no import, no require and no placeholder left", () => {
    const bundle = readWidgetBundle();
    expect(bundle).not.toMatch(/\bimport\s*[({"']|\brequire\(|{{|undefined\//);
  });
});
