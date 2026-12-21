import site from "../../data/site.json";
import { buildWidget } from "./assemble.js";
import { HOST_ID } from "./constants.js";
import { injectFonts } from "./fonts.js";
import { parseOptions } from "./options.js";

// The embeddable widget (docs/widget.md): <script src="https://ultimatenostalgiaonline.com/widget.js" defer></script>
const script = document.currentScript;

const getOrigin = () => {
  try {
    // Why: the fonts and images are served by the same host as this script, so a page that loads it from a mirror gets them from the mirror.
    return new URL(script.src).origin;
  } catch {
    return site.url;
  }
};

const mount = () => {
  if (document.getElementById(HOST_ID)) {
    return;
  }
  const options = parseOptions(script?.dataset ?? {});
  const origin = getOrigin();
  const { host } = buildWidget({
    options,
    origin,
    hostname: location.hostname,
    documentLang: document.documentElement.lang,
  });
  injectFonts(origin);
  document.body.append(host);
};

// Why: a script that loads before <body> exists waits for it; one that loads later mounts at once.
const WHEN_READY = { loading: () => document.addEventListener("DOMContentLoaded", mount, { once: true }) };
(WHEN_READY[document.readyState] ?? mount)();
