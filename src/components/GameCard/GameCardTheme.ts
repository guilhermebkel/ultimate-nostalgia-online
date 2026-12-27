import type { GameId } from "@/Protocols/SiteProtocol";

export type CardArt =
  { kind: "fan" } | { kind: "image"; src: string; width: number; height: number; className: string };

type CardBase = {
  tilt: number;
  className: string;
};

export type LiveCardTheme = CardBase & {
  status: "live";
  titleClassName: string;
  textClassName: string;
  art: CardArt;
};

export type SoonCardTheme = CardBase & {
  status: "soon";
  title: { className: string };
  art: CardArt;
};

export type CardTheme = LiveCardTheme | SoonCardTheme;

export type ArtKind = CardArt["kind"];

export type ArtOfKind<Kind extends ArtKind> = Extract<CardArt, { kind: Kind }>;

// Why: the titles of the cards of other developers and of Pebo share one size and line height, as in the prototype.
const CARD_TITLE_LARGE = "mt-[14px] text-[clamp(2.6rem,1rem+4.4vw,5.2rem)] leading-[.95]";

// Why: the cards of other developers are smaller than the cards of uno, so their titles are too; a card of two columns holds the title beside the art.
const CARD_TITLE_OTHER = "mt-[14px] text-[clamp(1.7rem,1.2rem+1.4vw,2.4rem)] leading-[.95]";

// Why: keyed by GameId, so a game added to the union does not compile until it has a card; games.json is checked against the union by a test.
export const GAME_ID_TO_CARD_THEME: Record<GameId, CardTheme> = {
  zerod: {
    status: "live",
    tilt: 8,
    // Why: the numbers of the fan are the largest element on a phone (the LCP); a card that fades in hides them until the fade ends, so the Zerod card has no entrance.
    className:
      "col-span-full min-h-[600px] bg-zerod p-(--pad) pb-[calc(var(--pad)+var(--cw)*1.75+28px)] text-white [--cw:min(25vw,130px)] [--pad:clamp(24px,3.2vw,48px)] hub:min-h-0 hub:pb-(--pad) hub:[--cw:clamp(112px,min(10vw,18vh),160px)]",
    titleClassName: "mt-[18px] text-[clamp(2.6rem,1rem+4.4vw,5.2rem)]",
    // Why: from the hub breakpoint the fan is on the right, so the text stops before the fan's cards (3 card widths from the right edge), whatever the width.
    textClassName: "mt-[18px] hub:max-w-[min(40ch,calc(100%-var(--cw)*3))]",
    art: { kind: "fan" },
  },
  bestiadle: {
    status: "live",
    tilt: 8,
    // Why: below the hub breakpoint the art is under the text (its padding is reserved), so the text never sits under it; from the hub breakpoint the card is a rectangle whose height comes from its text and button (the two cards of a row share it), the text on the left and the art on the right, and the right padding keeps the text out of the art's column.
    className:
      "min-h-[420px] overflow-visible bg-bestiadle p-(--pad) pb-[calc(var(--pad)+var(--bw)+36px)] text-white [--pad:clamp(24px,3.2vw,48px)] [--bw:min(39vw,150px)] hub:min-h-[240px] hub:p-[22px] hub:pr-[calc(28%+34px)] hub:pb-[22px] motion-safe:animate-pop-2",
    titleClassName: CARD_TITLE_OTHER,
    textClassName: "mt-4",
    art: {
      kind: "image",
      src: "/img/bestiadle.webp",
      width: 192,
      height: 192,
      className:
        "absolute left-1/2 bottom-[24px] z-[3] w-(--bw) -translate-x-1/2 rotate-[calc(-4deg+var(--tilt,0)*1deg)] rounded-[10px] transition-[rotate] duration-[400ms] ease-out hub:top-1/2 hub:right-[22px] hub:bottom-auto hub:left-auto hub:w-[28%] hub:translate-x-0 hub:-translate-y-1/2",
    },
  },
  "heros-play": {
    status: "live",
    tilt: 8,
    className:
      "min-h-[420px] overflow-visible bg-heros p-(--pad) pb-[calc(var(--pad)+var(--pw)+36px)] text-white [--pad:clamp(24px,3.2vw,48px)] [--pw:min(62vw,300px)] hub:min-h-[240px] hub:p-[22px] hub:pr-[calc(28%+34px)] hub:pb-[22px] motion-safe:animate-pop-2",
    titleClassName: CARD_TITLE_OTHER,
    textClassName: "mt-4",
    art: {
      kind: "image",
      src: "/img/heros-play.webp",
      width: 544,
      height: 534,
      className:
        "absolute left-1/2 bottom-[24px] z-[3] w-(--pw) -translate-x-1/2 rotate-[calc(-4deg+var(--tilt,0)*1deg)] rounded-[10px] transition-[rotate] duration-[400ms] ease-out shadow-[0_18px_34px_rgb(0_0_0/.45)] hub:top-1/2 hub:right-[22px] hub:bottom-auto hub:left-auto hub:w-[28%] hub:translate-x-0 hub:-translate-y-1/2",
    },
  },
  pebo: {
    status: "live",
    tilt: 8,
    className:
      "col-span-full min-h-[420px] overflow-visible bg-pebo p-(--pad) pb-[calc(var(--pad)+var(--ph)*1.05)] text-white [--pad:clamp(24px,3.2vw,48px)] [--ph:250px] hub:min-h-[340px] hub:pb-(--pad) motion-safe:animate-pop-2",
    titleClassName: CARD_TITLE_LARGE,
    textClassName: "mt-4",
    art: {
      kind: "image",
      src: "/img/pebo-figure.webp",
      width: 217,
      height: 514,
      className:
        "absolute left-1/2 bottom-[4%] z-[3] h-(--ph) w-auto -translate-x-1/2 origin-bottom rotate-[calc(4deg+var(--tilt,0)*1deg)] [filter:drop-shadow(0_14px_16px_rgb(0_0_0/.3))] transition-[rotate] duration-[400ms] ease-out hub:top-1/2 hub:right-[6%] hub:bottom-auto hub:left-auto hub:h-[84%] hub:translate-x-0 hub:-translate-y-1/2",
    },
  },
  tilo: {
    status: "live",
    tilt: 8,
    // Why: uno's cards of this kind follow Pebo's (full width, large title); the app icon is square, so from the hub breakpoint it sits on the right, centred on the height, and the right padding keeps the text out of its column.
    className:
      "col-span-full min-h-[420px] overflow-visible bg-tilo p-(--pad) pb-[calc(var(--pad)+var(--aw)+36px)] text-white [--pad:clamp(24px,3.2vw,48px)] [--aw:min(39vw,150px)] hub:min-h-[340px] hub:pb-(--pad) hub:pr-[calc(6%+var(--aw)+24px)] hub:[--aw:clamp(160px,20vw,240px)] motion-safe:animate-pop-2",
    titleClassName: CARD_TITLE_LARGE,
    textClassName: "mt-4",
    art: {
      kind: "image",
      src: "/img/tilo.webp",
      width: 512,
      height: 512,
      className:
        "absolute left-1/2 bottom-[24px] z-[3] w-(--aw) -translate-x-1/2 rotate-[calc(-4deg+var(--tilt,0)*1deg)] rounded-[22px] shadow-[0_18px_34px_rgb(0_0_0/.45)] transition-[rotate] duration-[400ms] ease-out hub:top-1/2 hub:right-[6%] hub:bottom-auto hub:left-auto hub:translate-x-0 hub:-translate-y-1/2",
    },
  },
  abstruct: {
    status: "live",
    tilt: 8,
    // Why: uno's cards of this kind follow Pebo's (full width, large title); the app icon is square, so from the hub breakpoint it sits on the right, centred on the height, and the right padding keeps the text out of its column.
    className:
      "col-span-full min-h-[420px] overflow-visible bg-abstruct p-(--pad) pb-[calc(var(--pad)+var(--aw)+36px)] text-white [--pad:clamp(24px,3.2vw,48px)] [--aw:min(39vw,150px)] hub:min-h-[340px] hub:pb-(--pad) hub:pr-[calc(6%+var(--aw)+24px)] hub:[--aw:clamp(160px,20vw,240px)] motion-safe:animate-pop-2",
    titleClassName: CARD_TITLE_LARGE,
    textClassName: "mt-4",
    art: {
      kind: "image",
      src: "/img/abstruct.webp",
      width: 512,
      height: 512,
      className:
        "absolute left-1/2 bottom-[24px] z-[3] w-(--aw) -translate-x-1/2 rotate-[calc(-4deg+var(--tilt,0)*1deg)] rounded-[22px] shadow-[0_18px_34px_rgb(0_0_0/.45)] transition-[rotate] duration-[400ms] ease-out hub:top-1/2 hub:right-[6%] hub:bottom-auto hub:left-auto hub:translate-x-0 hub:-translate-y-1/2",
    },
  },
};
