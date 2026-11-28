import { LOGO } from "./brand.js";
import { buildCard } from "./card.js";
import { fromMarkup, h } from "./dom.js";

const CLOSE_ICON = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>`;
const HELP_DELAY_MS = 760;
const LINKS_DELAY_MS = 880;

const bubble = ({ text, delayMs }) => h("div", { class: "bubble", style: `--d:${delayMs}ms` }, [text]);

const linkOf = (link) => h("a", { class: "fl", href: link.href, target: "_blank", rel: "noopener" }, [link.label]);

const buildHeader = ({ model, closeButton }) =>
  h("header", { class: "hd" }, [
    h("a", { class: "home", href: model.homeUrl, "aria-label": model.text.home }, [fromMarkup(LOGO)]),
    closeButton,
  ]);

const buildBody = ({ model, origin }) =>
  h("div", { class: "body" }, [
    bubble({ text: model.greeting, delayMs: 0 }),
    ...model.games.map((game, index) => buildCard({ game, index, text: model.text, origin })),
    bubble({ text: model.text.help, delayMs: HELP_DELAY_MS }),
    h(
      "nav",
      { class: "links", "aria-label": model.text.helpNav, style: `--d:${LINKS_DELAY_MS}ms` },
      model.links.map(linkOf),
    ),
  ]);

export const buildPanel = ({ model, origin }) => {
  const closeButton = h("button", { class: "close", type: "button", "aria-label": model.text.close }, [
    fromMarkup(CLOSE_ICON),
  ]);
  const panel = h("section", { class: "panel", role: "dialog", "aria-label": model.text.panel }, [
    buildHeader({ model, closeButton }),
    buildBody({ model, origin }),
    h("footer", { class: "ft" }, [model.footer]),
  ]);
  return { panel, closeButton };
};
