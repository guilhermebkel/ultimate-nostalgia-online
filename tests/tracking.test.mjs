import { describe, expect, it } from "vitest";
import { readFile } from "./read-html.mjs";

const read = (file) => readFile(new URL(`../${file}`, import.meta.url));
const pages = ["dist/index.html", "dist/pt-br/index.html"];

describe("tracking markup", () => {
  it.each(pages)("%s marks the four cards with their game and status, and as hoverable", (file) => {
    const cards = [
      ...read(file).matchAll(
        /<(?:section|article) [^>]*data-track-hover="game_card_hover" data-track-param-game-id="([^"]+)" data-track-param-status="([^"]+)"/g,
      ),
    ];
    expect(cards.map((card) => [card[1], card[2]])).toEqual([
      ["zerod", "live"],
      ["pebo", "live"],
      ["heros-play", "live"],
      ["ogro-party", "soon"],
    ]);
  });

  it.each(pages)("%s marks the banner and the button of each live game, and nothing else is clickable", (file) => {
    const clicks = [
      ...read(file).matchAll(/data-track-event="game_card_click" data-track-param-placement="([^"]+)"/g),
    ].map((match) => match[1]);
    expect(clicks).toEqual(["banner", "button", "banner", "button", "banner", "button"]);
  });

  it.each(pages)("%s marks the three footer links", (file) => {
    const links = [...read(file).matchAll(/data-track-event="footer_link_click" data-track-param-link="([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(links).toEqual(["feedback", "issue", "github"]);
  });

  it.each(pages)("%s has no tracking script of its own: gbkel.js reads the attributes", (file) => {
    expect(read(file)).not.toContain("tracking.js");
  });
});

describe("tracking catalog", () => {
  it.each(pages)("documents exactly the events that %s marks", (file) => {
    const sent = [
      ...new Set([...read(file).matchAll(/data-track-(?:event|hover)="([a-z_]+)"/g)].map((match) => match[1])),
    ];
    const documented = [...read("docs/tracking-standards.md").matchAll(/^### `([a-z_]+)`/gm)].map((match) => match[1]);
    expect(sent.sort()).toEqual(["footer_link_click", "game_card_click", "game_card_hover"]);
    expect(documented.sort()).toEqual(sent);
  });

  it("keeps every event name within the 40 characters of Google Analytics", () => {
    const names = [...read("docs/tracking-standards.md").matchAll(/^### `([a-z_]+)`/gm)].map((match) => match[1]);
    expect(names.filter((name) => name.length > 40)).toEqual([]);
  });
});
