// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ContentBlock } from "@/Protocols/ContentProtocol";
import { ContentBlocks } from "./index";

const BLOCKS: ContentBlock[] = [
  { type: "h2", inline: [{ type: "text", text: "Principles" }] },
  {
    type: "p",
    inline: [
      { type: "strong", text: "Free." },
      { type: "text", text: " Play with " },
      { type: "page", pageId: "home", text: "the hub" },
      { type: "text", text: " and " },
      { type: "page", pageId: "zerod", text: "Zerod" },
      { type: "text", text: "." },
    ],
  },
  {
    type: "ul",
    items: [[{ type: "external", href: "https://github.com/guilhermebkel", text: "GitHub" }]],
  },
];

const render = (locale: "en" | "pt-br") => renderToStaticMarkup(<ContentBlocks blocks={BLOCKS} localeKey={locale} />);

describe("ContentBlocks", () => {
  it("renders the heading, the paragraph and the list in their tags", () => {
    const html = render("en");
    expect(html).toMatch(/<h2 class="[^"]*">Principles<\/h2>/);
    expect(html).toMatch(/<p class="[^"]*"><strong class="[^"]*">Free\.<\/strong> Play with /);
    expect(html).toMatch(/<ul class="[^"]*"><li class="[^"]*">/);
  });

  it("links a ready page to its path and writes a planned page as plain text", () => {
    const html = render("pt-br");
    expect(html).toContain('href="/pt-br/"');
    expect(html).not.toContain('href="/pt-br/zerod/"');
    expect(html).toContain(" and Zerod.");
  });

  it("opens an external link in a new tab, with noopener", () => {
    const html = render("en");
    expect(html).toContain('href="https://github.com/guilhermebkel" target="_blank" rel="noopener"');
  });
});
