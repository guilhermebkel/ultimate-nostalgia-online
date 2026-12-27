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
      ["tilo", "live"],
      ["abstruct", "live"],
      ["bestiadle", "live"],
      ["heros-play", "live"],
    ]);
  });

  it.each(pages)("%s marks the banner and the button of each live game, and nothing else is clickable", (file) => {
    const clicks = [
      ...read(file).matchAll(/data-track-event="game_card_click" data-track-param-placement="([^"]+)"/g),
    ].map((match) => match[1]);
    expect(clicks).toEqual(Array(6).fill(["banner", "button"]).flat());
  });

  it.each(pages)("%s marks the GitHub footer link", (file) => {
    const links = [...read(file).matchAll(/data-track-event="footer_link_click" data-track-param-link="([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(links).toEqual(["github"]);
  });

  it.each(pages)("%s names the GitHub footer link by its text, so a reader and the event agree", (file) => {
    expect(read(file)).toMatch(/data-track-param-link="github">GitHub<\/a>/);
  });

  it.each(pages)("%s gives each live card a banner and a button", (file) => {
    const html = read(file);
    const getPlacements = (gameId) =>
      [...getCard(html, gameId).matchAll(/<a [^>]*data-track-param-placement="([a-z]+)"/g)].map((match) => match[1]);
    expect(getPlacements("zerod")).toEqual(["banner", "button"]);
    expect(getPlacements("pebo")).toEqual(["banner", "button"]);
    expect(getPlacements("tilo")).toEqual(["banner", "button"]);
    expect(getPlacements("abstruct")).toEqual(["banner", "button"]);
    expect(getPlacements("bestiadle")).toEqual(["banner", "button"]);
    expect(getPlacements("heros-play")).toEqual(["banner", "button"]);
  });

  it.each(pages)("%s hides the banner from screen readers and leaves the button for them", (file) => {
    const html = read(file);
    const getBanner = (gameId) => getCard(html, gameId).match(/<a [^>]*data-track-param-placement="banner"[^>]*>/)[0];
    const getButton = (gameId) => getCard(html, gameId).match(/<a [^>]*data-track-param-placement="button"[^>]*>/)[0];
    for (const gameId of ["zerod", "pebo", "tilo", "abstruct", "bestiadle", "heros-play"]) {
      expect(getBanner(gameId)).toContain('aria-hidden="true"');
      expect(getButton(gameId)).not.toContain("aria-hidden");
    }
  });

  it.each(pages)("%s has no tracking script of its own: gbkel.js reads the attributes", (file) => {
    expect(read(file)).not.toContain("tracking.js");
  });
});

const getCard = (html, gameId) => {
  // Why: a card is a section, or an article for a soon game; the card is the element that carries its game id.
  const start = html.indexOf(`data-track-param-game-id="${gameId}"`);
  const open = Math.max(html.lastIndexOf("<section ", start), html.lastIndexOf("<article ", start));
  const close = html.slice(open).search(/<\/(?:section|article)>/);
  return html.slice(open, open + close);
};

describe("contact page links", () => {
  const contactPages = ["dist/contact/index.html", "dist/pt-br/contato/index.html"];

  it.each(contactPages)("%s marks the feedback and issue links with the footer event, and the GitHub link", (file) => {
    const links = [...read(file).matchAll(/data-track-event="footer_link_click" data-track-param-link="([^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(links.sort()).toEqual(["feedback", "github", "issue"]);
  });

  it.each(contactPages)("%s sends no card event", (file) => {
    expect(read(file)).not.toMatch(/game_card_(click|hover)/);
  });

  it.each(contactPages)("%s has no tracking script of its own: gbkel.js reads the attributes", (file) => {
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
