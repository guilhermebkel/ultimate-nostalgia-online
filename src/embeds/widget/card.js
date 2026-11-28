import { buildArt } from "./art.js";
import { parseMarkup, buildElement } from "./dom.js";

const ARROW = `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg>`;
const POP_START_MS = 180;
const POP_STEP_MS = 130;

const linkAttributes = (game) => ({ href: game.url, target: "_blank", rel: "noopener" });

const buildAction = ({ game, text }) =>
  game.isCurrent
    ? buildElement("span", { class: "chip" }, [text.current])
    : // Why: like the cards of the site, the whole card is a link for the pointer, while the button is the one a keyboard and a screen reader reach.
      buildElement("a", { class: "cta", ...linkAttributes(game) }, [
        buildElement("span", {}, [text.play]),
        parseMarkup(ARROW),
      ]);

export const buildCard = ({ game, index, text, origin }) =>
  buildElement("div", { class: "card", style: `--c:${game.art.color};--d:${POP_START_MS + index * POP_STEP_MS}ms` }, [
    game.isCurrent
      ? null
      : buildElement("a", { class: "banner", ...linkAttributes(game), tabindex: "-1", "aria-hidden": "true" }),
    buildArt({ art: game.art, origin }),
    buildElement("div", { class: "copy" }, [
      buildElement("div", { class: "name" }, [game.name]),
      buildElement("p", { class: "short" }, [game.short]),
    ]),
    buildElement("div", { class: "action" }, [buildAction({ game, text })]),
  ]);
