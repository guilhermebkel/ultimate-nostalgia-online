import { buildElement, parseMarkup } from "./dom.js";

// The art of the cards of the site (src/components/GameCard/FanArt.tsx and the images in public/img), redrawn small.
export const FAN_CARDS = [
  { k: -2, z: 1, color: "#397be9", symbol: "5" },
  { k: -1, z: 2, color: "#f14a43", symbol: "7" },
  { k: 0, z: 3, color: "#fdcc31", symbol: "0", isYellow: true },
  { k: 1, z: 4, color: "#44c875", symbol: "2" },
  { k: 2, z: 5, color: "oklch(0.15 0.02 258)", symbol: "" },
];

const WHEEL = `<svg viewBox="0 0 256 256" aria-hidden="true"><g>
<path fill="#f14a43" d="M128.00 48.00A80.00 80.00 0 0 1 208.00 128.00L180.99 128.00A52.99 52.99 0 0 0 128.00 75.01Z"/>
<path fill="#fdcc31" d="M208.00 128.00A80.00 80.00 0 0 1 128.00 208.00L128.00 180.99A52.99 52.99 0 0 0 180.99 128.00Z"/>
<path fill="#44c875" d="M128.00 208.00A80.00 80.00 0 0 1 48.00 128.00L75.01 128.00A52.99 52.99 0 0 0 128.00 180.99Z"/>
<path fill="#397be9" d="M48.00 128.00A80.00 80.00 0 0 1 128.00 48.00L128.00 75.01A52.99 52.99 0 0 0 75.01 128.00Z"/>
</g></svg>`;

const buildFace = (card) =>
  card.symbol
    ? [
        buildElement("span", { class: "co a" }, [card.symbol]),
        buildElement("span", { class: "n" }, [card.symbol]),
        buildElement("span", { class: "co b" }, [card.symbol]),
      ]
    : [parseMarkup(WHEEL)];

const buildFanCard = (card) =>
  buildElement(
    "div",
    { class: card.isYellow ? "pc y" : "pc", style: `--k:${card.k};--z:${card.z};--c:${card.color}` },
    buildFace(card),
  );

const buildFan = () => buildElement("div", { class: "fan art", "aria-hidden": "true" }, FAN_CARDS.map(buildFanCard));

const buildImage = ({ art, origin }) =>
  buildElement("img", {
    class: `art ${art.className}`,
    src: `${origin}${art.src}`,
    width: art.size.width,
    height: art.size.height,
    alt: "",
    "aria-hidden": "true",
  });

const ART_KIND_TO_BUILDER = { fan: () => buildFan(), image: buildImage, none: () => null };

export const buildArt = ({ art, origin }) => ART_KIND_TO_BUILDER[art.kind]({ art, origin });
