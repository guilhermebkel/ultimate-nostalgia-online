import { ICON, SYMBOL } from "./brand.js";
import { parseMarkup, buildElement } from "./dom.js";

const CHEVRON = `<svg class="chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 2L5 8l6 6"/></svg>`;

const buildLauncherAttributes = (label, className) => ({
  class: className,
  type: "button",
  "aria-label": label,
  "aria-expanded": "false",
});

export const buildFab = (label) =>
  buildElement("button", buildLauncherAttributes(label, "fab"), [
    buildElement("span", { class: "fab-face" }, [parseMarkup(ICON)]),
  ]);

export const buildTab = (label) =>
  buildElement("button", buildLauncherAttributes(label, "tab"), [parseMarkup(CHEVRON), parseMarkup(SYMBOL)]);
