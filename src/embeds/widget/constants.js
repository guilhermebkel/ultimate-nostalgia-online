export const HOST_ID = "uno-widget";
export const FONT_STYLE_ID = "uno-widget-fonts";
export const BREAKPOINT_QUERY = "(max-width: 899px)";
export const MOTION_QUERY = "(prefers-reduced-motion: no-preference)";
export const PANEL_MS = 300;
export const DEFAULT_Z_INDEX = 2147483000;
export const FAB_SIZE_PX = 64;
export const FAB_GAP_PX = 16;

export const COLORS = {
  navy: "#17123a",
  yellow: "#ffbb00",
  cream: "#fff1c9",
  paper: "#f5f3ee",
  ink: "#14110f",
  inkSoft: "#6b6459",
};

export const FONTS = [
  { family: "uno-fredoka", file: "fredoka.woff2" },
  { family: "uno-figtree", file: "figtree.woff2" },
];

// Why: the card colors and art of each game. A test fails when a game of games.json has no entry here (or the reverse).
export const GAME_ID_TO_ART = {
  zerod: { color: "#2f6fdd", kind: "fan" },
  // Why: the art of Bestiadle is an inline SVG of the site, which the widget does not draw; its card shows the color only, as Ogro Party does.
  bestiadle: { color: "#143b3e", kind: "none" },
  "heros-play": {
    color: "#3a1f1b",
    kind: "image",
    src: "/img/heros-play.webp",
    size: { width: 544, height: 534 },
    className: "art-heros",
  },
  pebo: {
    color: "#0f5d60",
    kind: "image",
    src: "/img/pebo-figure.webp",
    size: { width: 217, height: 514 },
    className: "art-pebo",
  },
  "ogro-party": { color: "#6f7264", kind: "none" },
};
