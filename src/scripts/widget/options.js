import { DEFAULT_Z_INDEX } from "./constants.js";

// The data-* attributes of the script tag that the page can set. An invalid value falls back to the default.
const LAYOUTS = new Set(["auto", "button", "tab"]);
const BUTTON_POSITIONS = new Set(["bottom-right", "bottom-left", "top-right", "top-left"]);
const TAB_SIDES = new Set(["right", "left"]);
const LENGTH = /^\d+(\.\d+)?(px|%)$/;

export const DEFAULTS = {
  layout: "auto",
  buttonPosition: "bottom-right",
  buttonOffsetX: 24,
  buttonOffsetY: 24,
  tabSide: "right",
  tabOffsetY: "50%",
  zIndex: DEFAULT_Z_INDEX,
  game: "",
  lang: "",
};

const pick = (value, allowed, fallback) => (allowed.has(value) ? value : fallback);

const toLength = (value, fallback) => (LENGTH.test(value ?? "") ? value : fallback);

const toWholeNumber = (value, fallback) => {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
};

export const parseOptions = (dataset) => ({
  layout: pick(dataset.layout, LAYOUTS, DEFAULTS.layout),
  buttonPosition: pick(dataset.buttonPosition, BUTTON_POSITIONS, DEFAULTS.buttonPosition),
  buttonOffsetX: toWholeNumber(dataset.buttonOffsetX, DEFAULTS.buttonOffsetX),
  buttonOffsetY: toWholeNumber(dataset.buttonOffsetY, DEFAULTS.buttonOffsetY),
  tabSide: pick(dataset.tabSide, TAB_SIDES, DEFAULTS.tabSide),
  tabOffsetY: toLength(dataset.tabOffsetY, DEFAULTS.tabOffsetY),
  zIndex: toWholeNumber(dataset.zIndex, DEFAULTS.zIndex),
  game: dataset.game ?? DEFAULTS.game,
  lang: (dataset.lang ?? DEFAULTS.lang).toLowerCase(),
});
