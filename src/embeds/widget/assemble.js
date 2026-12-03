import { HOST_ID } from "./constants.js";
import { createController, watchLayout } from "./controller.js";
import { buildElement } from "./dom.js";
import { buildFab, buildTab } from "./launcher.js";
import { buildModel } from "./model.js";
import { buildPanel } from "./panel.js";
import { buildCss } from "./styles.js";

const buildRootAttributes = (options) => {
  const [vertical, horizontal] = options.buttonPosition.split("-");
  const variables = `--z:${options.zIndex};--bx:${options.buttonOffsetX}px;--by:${options.buttonOffsetY}px;--ty:${options.tabOffsetY}`;
  return {
    class: "root",
    "data-open": "false",
    "data-closing": "false",
    "data-v": vertical,
    "data-h": horizontal,
    "data-side": options.tabSide,
    style: variables,
  };
};

export const buildWidget = ({ options, hostname, documentLang, origin }) => {
  const model = buildModel({ options, hostname, documentLang });
  const { panel, closeButton } = buildPanel({ model, origin });
  const fab = buildFab(model.text.open);
  const tab = buildTab(model.text.open);
  const scrim = buildElement("button", { class: "scrim", type: "button", tabindex: "-1", "aria-hidden": "true" });
  const root = buildElement("div", buildRootAttributes(options), [scrim, panel, fab, tab]);
  const host = buildElement("div", { id: HOST_ID });
  host.attachShadow({ mode: "open" }).append(buildElement("style", {}, [buildCss(origin)]), root);
  const parts = { closeButton, fab, tab, scrim };
  watchLayout({ root, layout: options.layout });
  createController({ host, root, parts });
  return { host };
};
