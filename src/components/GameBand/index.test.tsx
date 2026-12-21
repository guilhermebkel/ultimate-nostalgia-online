import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GameBand } from "./index";

describe("GameBand", () => {
  // Why: the band of a game page sits right above its text, so the space under it is a class of the band itself; a page without the class would put the text against the band again.
  it("leaves a space under itself that grows from 32 px to 64 px", () => {
    const html = renderToStaticMarkup(<GameBand id="zerod" localeKey="en" />);

    expect(html).toContain("mb-[clamp(2rem,1.5rem+2vw,4rem)]");
  });
});
