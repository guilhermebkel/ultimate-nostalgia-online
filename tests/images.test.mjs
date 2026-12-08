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

// Why: the sizes are written here by hand, so a change of the file alone fails the test until the cards and the widget agree with it.
const EXPECTED_IMAGE_SIZES = {
  "/img/heros-play.webp": { format: "VP8 ", width: 544, height: 534 },
  "/img/pebo-figure.webp": { format: "VP8X", width: 217, height: 514 },
};

const readWebpHeader = (src) => {
  const bytes = readFileSync(join(publicDir, src));
  const format = bytes.toString("ascii", WEBP_FORMAT_OFFSET, WEBP_FORMAT_OFFSET + WEBP_FORMAT_LENGTH);
  if (format === "VP8X") {
    return {
      format,
      width: bytes.readUIntLE(VP8X_WIDTH_OFFSET, UINT24_BYTES) + 1,
      height: bytes.readUIntLE(VP8X_HEIGHT_OFFSET, UINT24_BYTES) + 1,
    };
  }
  return {
    format,
    width: bytes.readUInt16LE(VP8_WIDTH_OFFSET) & DIMENSION_MASK,
    height: bytes.readUInt16LE(VP8_HEIGHT_OFFSET) & DIMENSION_MASK,
  };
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

  it("gives the widget the same images and sizes as the cards", () => {
    const sizes = widgetImages.map((art) => ({ src: art.src, ...art.size }));

    expect(sizes).toStrictEqual(cardImages.map((art) => ({ src: art.src, width: art.width, height: art.height })));
  });
});
