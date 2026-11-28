import { ICON, SYMBOL } from "./brand.js";
import { fromMarkup, h } from "./dom.js";

const CHEVRON = `<svg class="chev" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 2L5 8l6 6"/></svg>`;

const launcherAttributes = (label, className) => ({
  class: className,
  type: "button",
  "aria-label": label,
  "aria-expanded": "false",
});

// The floating button of the desktop: the app icon of the brand kit with a yellow outline.
export const buildFab = (label) =>
  h("button", launcherAttributes(label, "fab"), [h("span", { class: "fab-face" }, [fromMarkup(ICON)])]);

// The tab of the phone: a bookmark on the edge of the screen. It goes away while the panel is open.
export const buildTab = (label) =>
  h("button", launcherAttributes(label, "tab"), [fromMarkup(CHEVRON), fromMarkup(SYMBOL)]);
