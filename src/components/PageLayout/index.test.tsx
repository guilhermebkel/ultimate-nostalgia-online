// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PageLayout } from "./index";

describe("PageLayout", () => {
  it.each(["en", "pt-br"] as const)("renders one h1 and the main landmark of the page in %s", (localeKey) => {
    const html = renderToStaticMarkup(<PageLayout id="about" localeKey={localeKey} />);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain('<main id="content"');
    expect(html).toContain('"@type":"WebPage"');
  });

  // Why: an e-mail address has no break point, so the text must be allowed to break anywhere or it widens the page at 320 px.
  it("lets the text of a page break a long word", () => {
    const html = renderToStaticMarkup(<PageLayout id="contact" localeKey="en" />);
    expect(html).toContain("[overflow-wrap:anywhere]");
  });

  it("writes the date of the update after the title", () => {
    const html = renderToStaticMarkup(<PageLayout id="terms" localeKey="en" />);
    expect(html).toContain('<time dateTime="2026-12-13">December 13, 2026</time>');
  });
});
