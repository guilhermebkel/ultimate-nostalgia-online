import type { ContentId } from "@/Protocols/ContentProtocol";
import { describe, expect, it } from "vitest";
import { ContentUtil } from "./ContentUtil";

describe("ContentUtil.getContent()", () => {
  it("gives every text page its blocks in both languages", () => {
    for (const localeKey of ["en", "pt-br"] as const) {
      for (const id of ["about", "contact", "privacy", "terms"] as const) {
        const content = ContentUtil.getContent(localeKey, id);
        expect(content.blocks.length, `${localeKey} ${id}`).toBeGreaterThan(0);
        expect(content.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });
});

describe("ContentUtil.getText()", () => {
  it("gives the title and the description of the page, and the share image alt of the home page", () => {
    const text = ContentUtil.getText("en", "contact");
    expect(text.title).toBe(ContentUtil.getContent("en", "contact").title);
    expect(text.description).toBe(ContentUtil.getContent("en", "contact").description);
    expect(text.ogImageAlt).toMatch(/^uno logo/);
  });
});

describe("ContentUtil.resolvePageHref()", () => {
  it("gives the path of a ready page in the language", () => {
    expect(ContentUtil.resolvePageHref("en", "home")).toBe("/");
    expect(ContentUtil.resolvePageHref("pt-br", "home")).toBe("/pt-br/");
    expect(ContentUtil.resolvePageHref("en", "zerod")).toBe("/zerod/");
  });
});

describe("ContentUtil.formatUpdated()", () => {
  it("writes the date in words in the language of the page", () => {
    expect(ContentUtil.formatUpdated("en", "2026-12-13")).toBe("December 13, 2026");
    expect(ContentUtil.formatUpdated("pt-br", "2026-12-13")).toBe("13 de dezembro de 2026");
  });
});

const ARTICLE_IDS: ContentId[] = ["zerod-guide", "3d-foosball", "fair-server"];

describe("ContentUtil.getRelatedPageIds()", () => {
  it("lists the articles that a game links to, and the other articles after them for an article", () => {
    expect(ContentUtil.getRelatedPageIds("zerod").every((id) => ARTICLE_IDS.includes(id as ContentId))).toBe(true);
    const related = ContentUtil.getRelatedPageIds("zerod-guide");
    expect(related).not.toContain("zerod-guide");
    expect(new Set(related).size).toBe(related.length);
    expect(related.filter((id) => ARTICLE_IDS.includes(id as ContentId)).length).toBe(2);
  });
});
