import { describe, expect, it } from "vitest";
import { GameBuilder } from "@/Builders/GameBuilder";
import { JsonLdUtil } from "./JsonLdUtil";
import { SiteDataUtil } from "./SiteDataUtil";

const site = SiteDataUtil.SITE;
const locale = SiteDataUtil.getLocale("en");

describe("JsonLdUtil.buildGraph()", () => {
  it("keeps a soon game out of the structured data", () => {
    const { "@graph": graph } = JsonLdUtil.buildGraph({
      site,
      locale,
      games: [GameBuilder.buildLive(), GameBuilder.buildSoon()],
    });
    const apps = graph.filter((node) => node["@type"] === "WebApplication").map((node) => node.name);
    expect(apps).toEqual(["Zerod"]);
  });

  it("does not double the slash of a game url that ends with one", () => {
    const games = [GameBuilder.buildLive({ id: "heros-play", url: "https://herosplay.online/" })];
    const { "@graph": graph } = JsonLdUtil.buildGraph({ site, locale, games });
    const app = graph.find((node) => node["@type"] === "WebApplication");
    expect(app?.["@id"]).toBe("https://herosplay.online/#app");
  });
});
