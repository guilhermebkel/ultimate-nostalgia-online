import { describe, expect, it } from "vitest";
import type { Page } from "@/Protocols/PageProtocol";
import { MetadataUtil } from "./MetadataUtil";
import { PageDataUtil } from "./PageDataUtil";
import { SiteDataUtil } from "./SiteDataUtil";

const site = SiteDataUtil.SITE;
const ptBr = SiteDataUtil.getLocale("pt-br");

describe("MetadataUtil.buildPage()", () => {
  it("points the home at its own canonical and x-default at the English home", () => {
    const metadata = MetadataUtil.buildPage({
      page: PageDataUtil.getHomePage(),
      localeKey: "pt-br",
      text: ptBr,
      site,
    });
    expect(metadata.alternates?.canonical).toBe("https://ultimatenostalgiaonline.com/pt-br/");
    expect(metadata.alternates?.languages).toEqual({
      en: "https://ultimatenostalgiaonline.com/",
      "pt-BR": "https://ultimatenostalgiaonline.com/pt-br/",
      "x-default": "https://ultimatenostalgiaonline.com/",
    });
  });

  // Why: a page that is not the home must point its x-default at its own English version, not at the home.
  it("points the x-default of another page at its English version", () => {
    const page: Page = {
      id: "about",
      kind: "text",
      status: "planned",
      paths: { en: "/about/", "pt-br": "/pt-br/sobre/" },
    };
    const text = { title: "t", description: "d", ogImageAlt: "a" };
    const metadata = MetadataUtil.buildPage({ localeKey: "pt-br", page, text, site });
    expect(metadata.alternates?.canonical).toBe("https://ultimatenostalgiaonline.com/pt-br/sobre/");
    expect(metadata.alternates?.languages).toMatchObject({ "x-default": "https://ultimatenostalgiaonline.com/about/" });
    expect(metadata.openGraph).toMatchObject({ url: "https://ultimatenostalgiaonline.com/pt-br/sobre/", title: "t" });
  });
});

describe("MetadataUtil.buildPage()", () => {
  // Why: the AdSense account is only the site verification meta tag; a page of any kind carries the same one.
  it("names the AdSense account of site.json as a meta tag on every page", () => {
    const text = { title: "t", description: "d", ogImageAlt: "a" };
    const page = PageDataUtil.getHomePage();
    for (const localeKey of ["en", "pt-br"] as const) {
      const metadata = MetadataUtil.buildPage({ localeKey, page, text, site });
      expect(metadata.other).toEqual({ "google-adsense-account": "ca-pub-8181695516957399" });
    }
  });
});
