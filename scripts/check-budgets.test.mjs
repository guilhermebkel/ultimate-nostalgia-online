import { describe, it, expect } from "vitest";
import { collectModernScriptSources, findFontFaceProblems, findOverBudget } from "./check-budgets.mjs";

describe("collectModernScriptSources()", () => {
  describe("a page with a module script, a no-module fallback and the owner's tag loader", () => {
    it("keeps only the local scripts that modern browsers load", () => {
      const html = [
        '<script src="/_next/static/chunks/app.js" async=""></script>',
        '<script src="/_next/static/chunks/legacy.js" noModule=""></script>',
        '<script async src="https://static.guilherr.me/js/gbkel.js"></script>',
        '<script src="/fan-tilt.js" defer=""></script>',
        '<script type="application/ld+json">{}</script>',
      ].join("");

      expect(collectModernScriptSources(html)).toStrictEqual(["/_next/static/chunks/app.js", "/fan-tilt.js"]);
    });
  });
});

describe("findOverBudget()", () => {
  describe("scripts that add up to exactly the budget", () => {
    it("is within budget", () => {
      expect(findOverBudget({ sizesByPath: { "a.js": 100, "b.js": 50 }, budget: 150 })).toBeUndefined();
    });
  });

  describe("scripts that add up to one byte over the budget", () => {
    it("names the total and the budget", () => {
      expect(findOverBudget({ sizesByPath: { "a.js": 100, "b.js": 51 }, budget: 150 })).toStrictEqual({
        total: 151,
        budget: 150,
      });
    });
  });
});

describe("findFontFaceProblems()", () => {
  describe("a font face that loads woff2 first and names a unicode-range", () => {
    it("reports nothing", () => {
      const css =
        '@font-face{font-family:"Fredoka";src:url(/fonts/fredoka.woff2) format("woff2");font-display:swap;unicode-range:U+0000-00FF,U+2000-206F}';

      expect(findFontFaceProblems(css)).toStrictEqual([]);
    });
  });

  describe("a font face whose first format is woff", () => {
    it("names the file", () => {
      const css =
        '@font-face{font-family:"Fredoka";src:url(/fonts/fredoka.woff) format("woff");unicode-range:U+0000-00FF}';

      expect(findFontFaceProblems(css)).toStrictEqual(["first format is not woff2: /fonts/fredoka.woff"]);
    });
  });

  describe("a font face with no unicode-range", () => {
    it("reports that it is not a subset", () => {
      const css = '@font-face{font-family:"Figtree";src:url(/fonts/figtree.woff2) format("woff2")}';

      expect(findFontFaceProblems(css)).toStrictEqual(["no unicode-range (not a subset): /fonts/figtree.woff2"]);
    });
  });
});
