import site from "../../data/site.json";
import { HOST_ID } from "./constants.js";
import { createController, watchLayout } from "./controller.js";
import { buildElement } from "./dom.js";
import { injectFonts } from "./fonts.js";
import { buildFab, buildTab } from "./launcher.js";
import { buildModel } from "./model.js";
import { parseOptions } from "./options.js";
import { buildPanel } from "./panel.js";
import { buildCss } from "./styles.js";

// The embeddable widget (docs/widget.md): <script src="https://uno.guilherr.me/widget.js" defer></script>
const script = document.currentScript;

const getOrigin = () => {
  try {
    // Why: the fonts and images are served by the same host as this script, so a page that loads it from a mirror gets them from the mirror.
    return new URL(script.src).origin;
  } catch {
    return site.url;
  }
};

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

const mount = () => {
  if (document.getElementById(HOST_ID)) {
    return;
  }
  const options = parseOptions(script?.dataset ?? {});
  const model = buildModel({ options, hostname: location.hostname, documentLang: document.documentElement.lang });
  const origin = getOrigin();
  const { panel, closeButton } = buildPanel({ model, origin });
  const fab = buildFab(model.text.open);
  const tab = buildTab(model.text.open);
  const scrim = buildElement("button", { class: "scrim", type: "button", tabindex: "-1", "aria-hidden": "true" });
  const root = buildElement("div", buildRootAttributes(options), [scrim, panel, fab, tab]);
  const host = buildElement("div", { id: HOST_ID });
  host.attachShadow({ mode: "open" }).append(buildElement("style", {}, [buildCss(origin)]), root);
  injectFonts(origin);
  watchLayout({ root, layout: options.layout });
  createController({ host, root, parts: { closeButton, fab, tab, scrim } });
  document.body.append(host);
};

// Why: a script that loads before <body> exists waits for it; one that loads later mounts at once.
const WHEN_READY = { loading: () => document.addEventListener("DOMContentLoaded", mount, { once: true }) };
(WHEN_READY[document.readyState] ?? mount)();
