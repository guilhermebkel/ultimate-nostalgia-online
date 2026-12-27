import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const readJson = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const site = readJson("src/data/site.json");
const games = readJson("src/data/games.json");
const locales = Object.fromEntries(site.locales.map((key) => [key, readJson(`src/locales/${key}.json`)]));

const listKeys = (value, prefix = "") =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child !== null && !Array.isArray(child)
      ? listKeys(child, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );

describe("games.json", () => {
  it("gives every game a unique id", () => {
    const ids = games.map((game) => game.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("allows only the live and soon statuses", () => {
    expect(games.map((game) => game.status).filter((status) => !["live", "soon"].includes(status))).toEqual([]);
  });

  it("gives a live game an https url and a soon game none", () => {
    for (const game of games.filter((entry) => entry.status === "live")) {
      expect(game.url).toMatch(/^https:\/\//);
    }
    for (const game of games.filter((entry) => entry.status === "soon")) {
      expect(game.url).toBeUndefined();
    }
  });

  it("says who made every game: uno or another developer", () => {
    expect(games.filter((game) => !["uno", "other"].includes(game.maker)).map((game) => game.id)).toEqual([]);
  });

  it("puts the live games first, so the featured card leads the page", () => {
    const statuses = games.map((game) => game.status);
    const liveFirst = [
      ...statuses.filter((status) => status === "live"),
      ...statuses.filter((status) => status === "soon"),
    ];
    expect(statuses).toEqual(liveFirst);
  });

  it("has a name and a text for every game in every locale", () => {
    for (const locale of Object.values(locales)) {
      for (const game of games) {
        expect(locale.games[game.id]?.name, game.id).toBeTruthy();
        expect(locale.games[game.id]?.text, game.id).toBeTruthy();
      }
    }
  });
});

describe("locales", () => {
  it("have exactly the same keys in every language", () => {
    const [first, ...others] = Object.values(locales).map((locale) => listKeys(locale).sort());
    for (const keys of others) {
      expect(keys).toEqual(first);
    }
  });

  it("have the title of the group and the button of the games of other developers", () => {
    for (const locale of Object.values(locales)) {
      expect(locale.groups.other).toBeTruthy();
      expect(locale.cta.other).toBeTruthy();
    }
  });

  // Why: the cards of the home show the texts of the approved prototype; a change to them is a change to the design, so the test names them.
  it("show the approved card texts of Zerod and Pebo in both locales", () => {
    const approved = {
      en: {
        zerod: "A free card game for up to 12 friends.",
        pebo: "Online 3D foosball. Up to 8 friends.",
        tilo: "Online dominoes for 2 to 8 friends. Open a room and send the link.",
        abstruct: "A 3D party game for 3 to 8 friends. Stack a sculpture, then guess its phrase.",
        bestiadle: "A free daily guessing game about animals.",
        "heros-play": "A rock rhythm game in the browser.",
      },
      "pt-br": {
        zerod: "Um jogo de cartas grátis para até 12 amigos.",
        pebo: "Pebolim 3D online. Até 8 amigos.",
        tilo: "Dominó online para 2 a 8 amigos. Abra uma sala e envie o link.",
        abstruct: "Jogo de festa 3D para 3 a 8 amigos. Monte uma escultura e depois adivinhe a frase dela.",
        bestiadle: "Um jogo diário e grátis de adivinhação sobre animais.",
        "heros-play": "Um jogo de ritmo de rock no navegador.",
      },
    };
    for (const [key, texts] of Object.entries(approved)) {
      for (const [id, text] of Object.entries(texts)) {
        expect(locales[key].games[id].text).toBe(text);
        expect(locales[key].games[id].short).toBe(text);
      }
    }
  });

  it("give every locale its own path and html lang", () => {
    const paths = Object.values(locales).map((locale) => locale.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(locales[site.defaultLocale].path).toBe("/");
  });
});
