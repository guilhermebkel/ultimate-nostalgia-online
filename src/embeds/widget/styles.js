import { CARDS_CSS } from "./styles-cards.js";
import { LAUNCHER_CSS } from "./styles-launcher.js";
import { buildPanelCss } from "./styles-panel.js";

export const buildCss = (origin) => `${LAUNCHER_CSS}${buildPanelCss(origin)}${CARDS_CSS}`;
