// @vitest-environment jsdom
import { render as renderInDom, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GameBuilder } from "@/Builders/GameBuilder";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";
import { GameCard } from "./index";

const english = SiteDataUtil.getLocale("en");
const render = (game: Parameters<typeof GameCard>[0]["game"], locale = english) =>
  renderToStaticMarkup(<GameCard game={game} locale={locale} />);

describe("GameCard", () => {
  it("links a live game twice: the button and the banner that covers the card", () => {
    const html = render(GameBuilder.buildLive());
    expect(html.match(/href="https:\/\/zerod\.example"/g)).toHaveLength(2);
    expect(html).toContain('data-track-param-status="live"');
  });

  it("leaves a screen reader one link to a live game: the button, since the banner is hidden", () => {
    renderInDom(<GameCard game={GameBuilder.buildLive()} locale={english} />);
    const placements = screen.getAllByRole("link").map((link) => link.getAttribute("data-track-param-placement"));
    expect(placements).toEqual(["button"]);
  });

  it("gives a soon game no link at all", () => {
    const html = render(GameBuilder.buildSoon());
    expect(html).not.toContain("<a ");
    expect(html).toContain('data-track-param-status="soon"');
    expect(html).toContain(english.status.soon);
  });

  it("escapes the texts that come from the locale files", () => {
    const locale = {
      ...english,
      games: { ...english.games, "ogro-party": { name: "<b>x</b>", text: "a & b", short: "a & b" } },
    };
    const html = render(GameBuilder.buildSoon(), locale);
    expect(html).not.toContain("<b>x</b>");
    expect(html).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(html).toContain("a &amp; b");
  });

  it("fails when games.json and the card disagree on the status", () => {
    expect(() => render(GameBuilder.buildSoon({ id: "zerod" }))).toThrow(/is "soon" in games.json/);
  });
});
