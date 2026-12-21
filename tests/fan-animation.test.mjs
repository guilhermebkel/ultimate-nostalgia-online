import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";

const css = readFileSync(fileURLToPath(new URL("../src/app/globals.css", import.meta.url)), "utf8");
const RULE_BLOCK = /([^{}]{1,200})\{([^{}]{0,2000})\}/gu;
const DEAL_ANIMATION = /animation:\s*deal\b/u;

const findDealSelectors = () => {
  // Why: the selectors are read from the stylesheet itself, so a rule moved elsewhere is still found.
  return [...css.matchAll(RULE_BLOCK)].filter((match) => DEAL_ANIMATION.test(match[2])).map((match) => match[1].trim());
};

describe("the fan of the Zerod card", () => {
  describe("the cards that deal in", () => {
    it("are every card but the yellow one, which holds the LCP element", () => {
      expect(findDealSelectors()).toStrictEqual([".pc:not(.y)"]);
    });
  });

  describe("the yellow card with the 0", () => {
    it("starts visible: no rule fades it in from opacity 0", () => {
      const fadesFromZero = [...css.matchAll(RULE_BLOCK)].some(
        (match) => match[1].trim() === ".pc.y" && /opacity:\s*0\b/u.test(match[2]),
      );

      expect(fadesFromZero).toBe(false);
    });
  });
});

describe("the entrance of the headings", () => {
  // Why: the h1 of a page is the LCP element on a phone; a heading that starts at opacity 0 is not painted until its fade starts.
  it("moves the heading in without a fade: the rise keyframes have no opacity", () => {
    const start = css.indexOf("@keyframes rise");
    const riseBlock = css.slice(start, css.indexOf("\n}", start));

    expect(start).toBeGreaterThan(-1);
    expect(riseBlock).not.toMatch(/opacity/u);
  });
});

describe("the fan of the Zerod card from the hub breakpoint", () => {
  // Why: the fan sits beside the text from 900 px, and it is centred on the height of the card, not pinned to its bottom, so the cards do not reach the top edge.
  it("is centred on its height: its top is at the middle of the card, moved up by its own offset", () => {
    const hubBlock = [...css.matchAll(/@media \(min-width: 900px\) \{([\s\S]*?)\n\}/gu)]
      .map((match) => match[1])
      .find((block) => /\.fan\s*\{/u.test(block));

    expect(hubBlock).toBeDefined();
    expect(hubBlock).toMatch(/top:\s*50%/u);
    expect(hubBlock).toMatch(/translate:\s*0 calc\(-50% - var\(--cw\) \* 0\.12\)/u);
  });
});

describe("the logo of the header", () => {
  // Why: the logo hops up on hover; an svg clips what lies outside its viewBox, so the logo must let its top tile show.
  it("lets its svg show what the hop lifts past the viewBox", () => {
    const rule = [...css.matchAll(RULE_BLOCK)].find((match) => match[1].trim().endsWith(".logo-link svg"));

    expect(rule).toBeDefined();
    expect(rule[2]).toMatch(/overflow:\s*visible/u);
  });
});
