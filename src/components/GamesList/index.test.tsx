// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GamesList } from "./index";

describe("GamesList", () => {
  it("links a game of uno to its page and sends its button to the game, and a game of another developer to its own site", () => {
    const html = renderToStaticMarkup(<GamesList localeKey="en" />);
    expect(html).toContain('href="/zerod/"');
    expect(html).toContain('href="https://zerod.ultimatenostalgiaonline.com"');
    expect(html).toContain("Play on their site");
    expect(html).toContain('href="https://bestiadle.com/"');
    expect(html).not.toContain('href="/bestiadle/"');
    expect(html).toContain("Games by other developers");
  });
});
