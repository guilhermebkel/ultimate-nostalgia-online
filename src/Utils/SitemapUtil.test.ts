import { describe, expect, it } from "vitest";
import { SitemapUtil } from "./SitemapUtil";
import { SiteDataUtil } from "./SiteDataUtil";

describe("SitemapUtil.build()", () => {
  const xml = SitemapUtil.build(SiteDataUtil.SITE, "2026-11-20");

  it("lists one url per language of every ready page, with its last modified date", () => {
    expect(xml).toContain("<loc>https://ultimatenostalgiaonline.com/</loc>");
    expect(xml).toContain("<loc>https://ultimatenostalgiaonline.com/pt-br/</loc>");
    expect(xml).toContain("<loc>https://ultimatenostalgiaonline.com/about/</loc>");
    expect(xml).toContain("<loc>https://ultimatenostalgiaonline.com/pt-br/sobre/</loc>");
    expect(xml).toContain("<loc>https://ultimatenostalgiaonline.com/zerod/</loc>");
    expect(xml.match(/<lastmod>2026-11-20<\/lastmod>/g)).toHaveLength(24);
  });

  it("points every url at every language of its page", () => {
    expect(xml.match(/hreflang="pt-BR"/g)).toHaveLength(24);
  });
});
