import { describe, expect, it } from "vitest";
import { ArticleUtil } from "./ArticleUtil";
import type { ContentId } from "@/Protocols/ContentProtocol";

const ARTICLES: ContentId[] = ["zerod-guide", "3d-foosball", "fair-server"];

describe("ArticleUtil.getExcerpt()", () => {
  it.each(ARTICLES.flatMap((id) => (["en", "pt-br"] as const).map((locale) => ({ id, locale }))))(
    "gives $locale $id an excerpt of 60 to 90 words, cut at the end of a sentence",
    ({ id, locale }) => {
      const excerpt = ArticleUtil.getExcerpt(locale, id);
      const words = excerpt.split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(60);
      expect(words).toBeLessThanOrEqual(90);
      expect(excerpt).toMatch(/[.!?]$/);
    },
  );
});

describe("ArticleUtil.getReadingMinutes()", () => {
  it("gives every article at least one minute, and a long guide more than five", () => {
    for (const id of ARTICLES) {
      expect(ArticleUtil.getReadingMinutes("en", id)).toBeGreaterThanOrEqual(1);
    }
    expect(ArticleUtil.getReadingMinutes("en", "zerod-guide")).toBeGreaterThan(5);
  });
});
