import { FONT_STYLE_ID, FONTS } from "./constants.js";
import { buildElement } from "./dom.js";

export const injectFonts = (origin) => {
  if (document.getElementById(FONT_STYLE_ID)) {
    return;
  }
  // Why: @font-face does not work inside a shadow tree, so the two self-hosted fonts are declared once on the page, under names of our own that cannot clash with the page's fonts.
  const style = buildElement("style", { id: FONT_STYLE_ID });
  style.textContent = FONTS.map(
    ({ family, file }) =>
      `@font-face{font-family:"${family}";src:url("${origin}/fonts/${file}") format("woff2");font-weight:300 700;font-display:swap}`,
  ).join("");
  document.head.append(style);
};
