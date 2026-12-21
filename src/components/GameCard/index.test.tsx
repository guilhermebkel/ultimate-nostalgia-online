// @vitest-environment jsdom
import { render as renderInDom, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { GameBuilder } from "@/Builders/GameBuilder";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";
import { GameCard } from "./index";
import type { SoonCardTheme } from "./GameCardTheme";
import { SoonGameCard } from "./SoonGameCard";

const english = SiteDataUtil.getLocale("en");
const render = (game: Parameters<typeof GameCard>[0]["game"], locale = english, localeKey: LocaleKey = "en") =>
  renderToStaticMarkup(<GameCard game={game} locale={locale} localeKey={localeKey} />);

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

  // Why: the banner is hidden from a screen reader, so the links it reads are the play button and the how-to link, and no third one for the game.
  it("leaves a screen reader the play button and the how-to link of a live game, and no banner", () => {
    renderInDom(<GameCard game={GameBuilder.buildLive()} locale={english} localeKey="en" />);
    const names = screen.getAllByRole("link").map((link) => link.textContent);
    expect(names).toEqual(["Play now", "How to play"]);
  });

  // Why: the intro line is the h1 of the page, so a game title is a level-2 heading.
  it("titles a live game with a level-2 heading", () => {
    expect(render(GameBuilder.buildLive())).toMatch(/<h2 [^>]*>Zerod<\/h2>/);
  });

  it("gives a game of another developer the button of its own site", () => {
    expect(render(GameBuilder.buildLive({ id: "bestiadle", maker: "other" }))).toContain(english.cta.other);
  });

  it("links a game of uno to its page with a how-to link in the language of the page", () => {
    expect(render(GameBuilder.buildLive(), english, "en")).toContain('href="/zerod/">How to play</a>');
    expect(render(GameBuilder.buildLive(), SiteDataUtil.getLocale("pt-br"), "pt-br")).toContain(
      'href="/pt-br/zerod/">Como jogar</a>',
    );
  });

  // Why: the wrap at 320 px is a class rule, not a measurement: the row wraps, the button is full width under 420 px, the link keeps its width and its 44 px box.
  it("wraps the how-to link on its own line at 320 px, with a 12 px gap and no squeeze", () => {
    const html = render(GameBuilder.buildLive());
    expect(html).toMatch(/class="[^"]*flex-wrap[^"]*gap-y-3[^"]*"/);
    expect(html).toMatch(/class="[^"]*max-\[420px\]:w-full[^"]*cta"/);
    expect(html).toMatch(/class="[^"]*min-h-11[^"]*shrink-0[^"]*"[^>]*>How to play/);
  });

  it("gives a game of another developer no how-to link, since it has no page of uno", () => {
    expect(render(GameBuilder.buildLive({ id: "bestiadle", maker: "other" }))).not.toContain("How to play");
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
