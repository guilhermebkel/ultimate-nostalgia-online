import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { GAME_ID_TO_CARD_THEME } from "../src/components/GameCard/GameCardTheme.ts";
import { GAME_ID_TO_ART } from "../src/embeds/widget/constants.js";

const publicDir = fileURLToPath(new URL("../public", import.meta.url));
const WEBP_FORMAT_OFFSET = 12;
const WEBP_FORMAT_LENGTH = 4;
// Why: a lossy WebP keeps its size in the VP8 frame header, after the RIFF and chunk headers and the frame tag and start code.
const VP8_WIDTH_OFFSET = 26;
const VP8_HEIGHT_OFFSET = 28;
// Why: a WebP with alpha is extended (VP8X); its canvas size is three bytes each, one less than the stored value.
const VP8X_WIDTH_OFFSET = 24;
const VP8X_HEIGHT_OFFSET = 27;
const UINT24_BYTES = 3;
const DIMENSION_MASK = 0x3fff;
// Why: a lossless WebP (VP8L) keeps its size in the 14-bit fields that follow its signature byte, and the second field starts 14 bits later.
const VP8L_HEADER_OFFSET = 21;
const VP8L_HEIGHT_SHIFT = 14;

// Why: the sizes are written here by hand, so a change of the file alone fails the test until the cards and the widget agree with it.
const EXPECTED_IMAGE_SIZES = {
  "/img/heros-play.webp": { format: "VP8 ", width: 544, height: 534 },
  "/img/pebo-figure.webp": { format: "VP8X", width: 217, height: 514 },
  "/img/bestiadle.webp": { format: "VP8L", width: 192, height: 192 },
  "/img/tilo.webp": { format: "VP8L", width: 512, height: 512 },
  "/img/abstruct.webp": { format: "VP8L", width: 512, height: 512 },
};

// Why: each WebP container keeps its size at its own offsets, so each format has its own reader.
const FORMAT_TO_HEADER_READER = {
  "VP8 ": (bytes) => ({
    format: "VP8 ",
    width: bytes.readUInt16LE(VP8_WIDTH_OFFSET) & DIMENSION_MASK,
    height: bytes.readUInt16LE(VP8_HEIGHT_OFFSET) & DIMENSION_MASK,
  }),
  VP8X: (bytes) => ({
    format: "VP8X",
    width: bytes.readUIntLE(VP8X_WIDTH_OFFSET, UINT24_BYTES) + 1,
    height: bytes.readUIntLE(VP8X_HEIGHT_OFFSET, UINT24_BYTES) + 1,
  }),
  VP8L: (bytes) => {
    const bits = bytes.readUInt32LE(VP8L_HEADER_OFFSET);
    return {
      format: "VP8L",
      width: (bits & DIMENSION_MASK) + 1,
      height: ((bits >>> VP8L_HEIGHT_SHIFT) & DIMENSION_MASK) + 1,
    };
  },
};

const readWebpHeader = (src) => {
  const bytes = readFileSync(join(publicDir, src));
  const format = bytes.toString("ascii", WEBP_FORMAT_OFFSET, WEBP_FORMAT_OFFSET + WEBP_FORMAT_LENGTH);
  const readHeader = FORMAT_TO_HEADER_READER[format];
  if (readHeader === undefined) {
    throw new Error(`${src} is not a WebP format the test reads: "${format}"`);
  }
  return readHeader(bytes);
};

const cardImages = Object.values(GAME_ID_TO_CARD_THEME)
  .map((theme) => theme.art)
  .filter((art) => art.kind === "image");
const widgetImages = Object.values(GAME_ID_TO_ART).filter((art) => art.kind === "image");

describe("the images of the game cards", () => {
  describe.each(Object.entries(EXPECTED_IMAGE_SIZES))("%s", (src, size) => {
    it("is a WebP of the size and format the test expects", () => {
      expect(readWebpHeader(src)).toStrictEqual(size);
    });
  });

  it("gives every card image the size of its file, so the layout does not move", () => {
    const sizes = cardImages.map((art) => ({ src: art.src, width: art.width, height: art.height }));

    expect(sizes).toStrictEqual(
      cardImages.map((art) => ({
        src: art.src,
        width: EXPECTED_IMAGE_SIZES[art.src].width,
        height: EXPECTED_IMAGE_SIZES[art.src].height,
      })),
    );
  });

  // Why: a lossless WebP keeps its alpha flag in the bit after the two 14-bit sizes; the Tilo icon is a full square, so its header must say it has no alpha and its corners cannot show the card behind them.
  it("has an opaque Tilo icon, so its corners do not show the coral of the card", () => {
    const bits = readFileSync(join(publicDir, "/img/tilo.webp")).readUInt32LE(VP8L_HEADER_OFFSET);
    const ALPHA_IS_USED_BIT = 28;
    expect((bits >>> ALPHA_IS_USED_BIT) & 1).toBe(0);
  });

  // Why: the widget lists the games of uno only, so its images are the images of the uno cards.
  it("gives the widget the same images and sizes as the cards of the games of uno", () => {
    const unoIds = new Set(
      JSON.parse(readFileSync(new URL("../src/data/games.json", import.meta.url), "utf8"))
        .filter((game) => game.maker === "uno")
        .map((game) => game.id),
    );
    const unoCardImages = Object.entries(GAME_ID_TO_CARD_THEME)
      .filter(([id]) => unoIds.has(id))
      .map(([, theme]) => theme.art)
      .filter((art) => art.kind === "image");
    const sizes = widgetImages.map((art) => ({ src: art.src, ...art.size }));

    expect(sizes).toStrictEqual(unoCardImages.map((art) => ({ src: art.src, width: art.width, height: art.height })));
  });
});
