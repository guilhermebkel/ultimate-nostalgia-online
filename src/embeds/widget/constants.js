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

// Why: the card colors and art of each game of uno that the widget lists. A test fails when a game of uno that is live has no entry here, or when an entry is for a game of another maker.
export const GAME_ID_TO_ART = {
  zerod: { color: "#2f6fdd", kind: "fan" },
  pebo: {
    color: "#0f5d60",
    kind: "image",
    src: "/img/pebo-figure.webp",
    size: { width: 217, height: 514 },
    className: "art-pebo",
  },
  tilo: {
    color: "#c8431f",
    kind: "image",
    src: "/img/tilo.webp",
    size: { width: 512, height: 512 },
    className: "art-tilo",
  },
  abstruct: {
    color: "#46318f",
    kind: "image",
    src: "/img/abstruct.webp",
    size: { width: 512, height: 512 },
    className: "art-abstruct",
  },
};
