import { describe, expect, it } from "vitest";
import { GameBuilder } from "@/Builders/GameBuilder";
import { LlmsUtil } from "./LlmsUtil";
import { SiteDataUtil } from "./SiteDataUtil";

const english = SiteDataUtil.getLocale("en");

describe("LlmsUtil.build()", () => {
  it("links a live game and lists a soon game without a link", () => {
    const soon = GameBuilder.buildSoon();
    const text = LlmsUtil.build({ games: [GameBuilder.buildLive(), soon], pages: [], english });
    expect(text).toContain("- [Zerod](https://zerod.example):");
    expect(text).toContain(`- ${english.games[soon.id].name}: `);
    expect(text).not.toContain(`[${english.games[soon.id].name}](`);
  });

  it("opens with the English description of the site", () => {
    const text = LlmsUtil.build({ games: [], pages: [], english });
    expect(text).toContain(`> ${english.description}`);
  });

  it("prints the coming soon section only when a game is soon", () => {
    const live = LlmsUtil.build({ games: [GameBuilder.buildLive()], pages: [], english });
    expect(live).not.toContain("## Coming soon");
    const soon = LlmsUtil.build({ games: [GameBuilder.buildSoon()], pages: [], english });
    expect(soon).toContain("## Coming soon");
  });

  it("lists the other pages with their name, description and address, and prints no heading without them", () => {
    const page = { name: "About", description: "About uno.", href: "https://ultimatenostalgiaonline.com/about/" };
    expect(LlmsUtil.build({ games: [], pages: [page], english })).toContain(
      "## Pages\n\n- [About](https://ultimatenostalgiaonline.com/about/): About uno.",
    );
    expect(LlmsUtil.build({ games: [], pages: [], english })).not.toContain("## Pages");
  });
});
