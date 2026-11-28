import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);
const readText = (path) => readFileSync(new URL(path, root), "utf8");
const readJson = (path) => JSON.parse(readText(path));

const games = readJson("src/data/games.json");
const en = readJson("src/locales/en.json");

const readReadmeRows = () => {
  const section = readText("README.md")
    .split(/^## /m)
    .find((part) => part.startsWith("Games\n"));
  if (!section) {
    throw new Error("README.md has no '## Games' section");
  }
  // Why: the README rows are read as [name, description, status, link] so the table can be compared with games.json.
  return section
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .slice(2)
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
};

// Why: the README must say about a game exactly what the registry and the English texts say.
const STATUS_TO_LINK_CELL = {
  live: (game) => `[${new URL(game.url).host}](${game.url})`,
  soon: () => "None yet",
};

const buildExpectedRow = (game) => [
  en.games[game.id].name,
  en.games[game.id].text,
  en.status[game.status],
  STATUS_TO_LINK_CELL[game.status](game),
];

describe("the README games table matches the site", () => {
  // Why: the README and the page both list the games; neither may drift from games.json or the English texts.
  it("lists every game of the registry, in the same order, and nothing else", () => {
    expect(readReadmeRows().map((row) => row[0])).toEqual(games.map((game) => en.games[game.id].name));
  });

  it.each(games.map((game) => [game.id, game]))("describes %s as the site does", (_id, game) => {
    const row = readReadmeRows().find((cells) => cells[0] === en.games[game.id].name);
    expect(row).toEqual(buildExpectedRow(game));
  });
});
