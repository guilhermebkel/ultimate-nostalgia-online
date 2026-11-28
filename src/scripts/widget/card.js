import { buildArt } from "./art.js";
import { fromMarkup, h } from "./dom.js";

const ARROW = `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg>`;
const POP_START_MS = 180;
const POP_STEP_MS = 130;

const linkAttributes = (game) => ({ href: game.url, target: "_blank", rel: "noopener" });

// Why: like the cards of the site, the whole card is a link for the pointer, while the button is the one a keyboard and a screen reader reach.
const actionOf = ({ game, text }) =>
  game.isCurrent
    ? h("span", { class: "chip" }, [text.current])
    : h("a", { class: "cta", ...linkAttributes(game) }, [h("span", {}, [text.play]), fromMarkup(ARROW)]);

export const buildCard = ({ game, index, text, origin }) =>
  h("div", { class: "card", style: `--c:${game.art.color};--d:${POP_START_MS + index * POP_STEP_MS}ms` }, [
    game.isCurrent ? null : h("a", { class: "banner", ...linkAttributes(game), tabindex: "-1", "aria-hidden": "true" }),
    buildArt({ art: game.art, origin }),
    h("div", { class: "copy" }, [h("div", { class: "name" }, [game.name]), h("p", { class: "short" }, [game.short])]),
    h("div", { class: "action" }, [actionOf({ game, text })]),
  ]);
