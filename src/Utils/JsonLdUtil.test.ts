import { describe, expect, it } from "vitest";
import type { Page } from "@/Protocols/PageProtocol";
import { GameBuilder } from "@/Builders/GameBuilder";
import { JsonLdUtil } from "./JsonLdUtil";
import { PageDataUtil } from "./PageDataUtil";
import { SiteDataUtil } from "./SiteDataUtil";

const site = SiteDataUtil.SITE;
const locale = SiteDataUtil.getLocale("en");
const home = PageDataUtil.getHomePage();

type WebPageNode = { url: string; about?: unknown };
const findWebPage = (graph: object[]) =>
  graph.find((node) => "@type" in node && node["@type"] === "WebPage") as WebPageNode;

describe("JsonLdUtil.buildGraph()", () => {
  it("keeps a soon game out of the structured data", () => {
    const { "@graph": graph } = JsonLdUtil.buildGraph({
      page: home,
      localeKey: "en",
      games: [GameBuilder.buildLive(), GameBuilder.buildSoon()],
      text: locale,
      locale,
      site,
    });
    const apps = graph.filter((node) => node["@type"] === "WebApplication").map((node) => node.name);
    expect(apps).toEqual(["Zerod"]);
  });

  it("does not double the slash of a game url that ends with one", () => {
    const games = [GameBuilder.buildLive({ id: "heros-play", url: "https://herosplay.online/" })];
    const { "@graph": graph } = JsonLdUtil.buildGraph({
      page: home,
      localeKey: "en",
      text: locale,
      games,
      locale,
      site,
    });
    const app = graph.find((node) => node["@type"] === "WebApplication");
    expect(app?.["@id"]).toBe("https://herosplay.online/#app");
  });

  it("gives the web page the url of its own page, and names the games only on the pages that list them", () => {
    const games = [GameBuilder.buildLive()];
    const about: Page = {
      id: "about",
      kind: "text",
      status: "planned",
      paths: { en: "/about/", "pt-br": "/pt-br/sobre/" },
    };
    const { "@graph": aboutGraph } = JsonLdUtil.buildGraph({
      page: about,
      localeKey: "pt-br",
      text: locale,
      locale,
      games,
      site,
    });
    const aboutPage = findWebPage(aboutGraph);
    expect(aboutPage.url).toBe("https://ultimatenostalgiaonline.com/pt-br/sobre/");
    expect(aboutPage.about).toBeUndefined();

    const { "@graph": homeGraph } = JsonLdUtil.buildGraph({
      page: home,
      localeKey: "en",
      text: locale,
      games,
      locale,
      site,
    });
    expect(findWebPage(homeGraph).about).toEqual([{ "@id": "https://zerod.example/#app" }]);
  });
});
