// @vitest-environment jsdom
import { render as renderInDom, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GameBuilder } from "@/Builders/GameBuilder";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";
import { GameCard } from "./index";
import type { SoonCardTheme } from "./GameCardTheme";
import { SoonGameCard } from "./SoonGameCard";

const english = SiteDataUtil.getLocale("en");
const render = (game: Parameters<typeof GameCard>[0]["game"], locale = english) =>
  renderToStaticMarkup(<GameCard game={game} locale={locale} />);

// Why: no game of games.json is soon now, so the soon card is rendered from its own theme and text.
const SOON_THEME: SoonCardTheme = {
  status: "soon",
  tilt: 10,
  className: "",
  title: { className: "" },
  art: { kind: "fan" },
};
const renderSoon = (text: { name: string; text: string }) =>
  renderToStaticMarkup(<SoonGameCard game={GameBuilder.buildSoon()} theme={SOON_THEME} locale={english} text={text} />);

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

  // Why: the intro line is the h1 of the page, so a game title is a level-2 heading.
  it("titles a live game with a level-2 heading", () => {
    expect(render(GameBuilder.buildLive())).toMatch(/<h2 [^>]*>Zerod<\/h2>/);
  });

  it("gives a game of another developer the button of its own site", () => {
    expect(render(GameBuilder.buildLive({ id: "bestiadle", maker: "other" }))).toContain(english.cta.other);
  });

  it("gives a soon game no link at all", () => {
    const html = renderSoon(english.games.pebo);
    expect(html).not.toContain("<a ");
    expect(html).toContain('data-track-param-status="soon"');
    expect(html).toContain(english.status.soon);
  });

  it("escapes the texts that come from the locale files", () => {
    const html = renderSoon({ name: "<b>x</b>", text: "a & b" });
    expect(html).not.toContain("<b>x</b>");
    expect(html).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(html).toContain("a &amp; b");
  });

  it("fails when games.json and the card disagree on the status", () => {
    expect(() => render(GameBuilder.buildSoon({ id: "zerod" }))).toThrow(/is "soon" in games.json/);
  });
});
