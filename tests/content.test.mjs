import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readFile } from "./read-html.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root));
const pages = JSON.parse(read("src/data/pages.json"));
const site = JSON.parse(read("src/data/site.json"));
const LOCALES = ["en", "pt-br"];
const TEXT_KINDS = new Set(["text", "legal"]);
const LIST_BLOCK_TYPES = new Set(["ul", "ol"]);
const BLOCK_TYPES = ["h2", "h3", "p", "ul", "ol"];
const SEGMENT_TYPES = ["text", "strong", "page", "external"];

// Why: the text pages are the ones whose long text lives in src/content (ADR 0016); the home and the games keep theirs in src/locales.
const TEXT_PAGES = pages.filter((page) => TEXT_KINDS.has(page.kind));
const CASES = LOCALES.flatMap((locale) => TEXT_PAGES.map((page) => ({ id: page.id, locale, page })));

// Why: the words each text page must have at least; the prototype has 380 to 1,500 words per page, and these minimums leave a margin under it.
const MINIMUM_WORDS = { about: 380, contact: 160, privacy: 900, terms: 480 };

const isListBlock = (block) => LIST_BLOCK_TYPES.has(block.type);
const isPageSegment = (segment) => segment.type === "page";
const isExternalSegment = (segment) => segment.type === "external";
const isReadyPage = (entry) => entry.status === "ready";

const loadContent = (locale, id) => JSON.parse(read(`src/content/${locale}/${id}.json`));
const getContentFile = (page, locale) => `dist${page.paths[locale]}index.html`;
const getSegments = (block) => (isListBlock(block) ? block.items.flat() : block.inline);
const getContentSegments = (content) => content.blocks.flatMap(getSegments);
const getText = (content) =>
  getContentSegments(content)
    .map((segment) => segment.text)
    .join(" ");
const countWords = (text) => text.split(/\s+/).filter(Boolean).length;
const getVisibleText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<svg[\s\S]*?<\/svg>/g, "")
    .replace(/<[^<>]+>/g, " ");

const checkSegment = (segment) => {
  expect(SEGMENT_TYPES).toContain(segment.type);
  expect(segment.text).toMatch(/\S/);
  expect(segment.text).not.toMatch(/[<>]/);
  if (isExternalSegment(segment)) {
    expect(segment.href).toMatch(/^https:\/\//);
  }
};

const checkBlock = (block) => {
  expect(BLOCK_TYPES).toContain(block.type);
  if (isListBlock(block)) {
    expect(block.items.length, block.type).toBeGreaterThan(0);
  } else {
    expect(block.inline.length, block.type).toBeGreaterThan(0);
  }
  getSegments(block).forEach(checkSegment);
};

describe("the content files", () => {
  it("has one file per text page in each language, with the same name", () => {
    const expected = TEXT_PAGES.map((page) => `${page.id}.json`).sort();
    for (const locale of LOCALES) {
      expect(readdirSync(new URL(`src/content/${locale}/`, root)).sort(), locale).toEqual(expected);
    }
  });

  it.each(TEXT_PAGES.map((page) => ({ id: page.id })))("$id has the same blocks in both languages", ({ id }) => {
    const [en, ptBr] = LOCALES.map((locale) => loadContent(locale, id));
    expect(en.blocks.map((block) => block.type)).toEqual(ptBr.blocks.map((block) => block.type));
    expect(en.updated).toBe(ptBr.updated);
  });

  it.each(CASES)("$locale $id has only valid blocks and segments, and no HTML", ({ locale, id }) => {
    const content = loadContent(locale, id);
    expect(content.title).toMatch(/\S/);
    expect(content.blocks.length).toBeGreaterThan(0);
    content.blocks.forEach(checkBlock);
    for (const segment of getContentSegments(content).filter(isPageSegment)) {
      expect(pages.map((page) => page.id)).toContain(segment.pageId);
    }
  });

  it.each(CASES)(
    "$locale $id links to the registry, and only a ready page is a link in the html",
    ({ locale, id, page }) => {
      const html = read(getContentFile(page, locale));
      for (const target of getContentSegments(loadContent(locale, id)).filter(isPageSegment)) {
        const entry = pages.find((candidate) => candidate.id === target.pageId);
        const href = `href="${entry.paths[locale]}"`;
        if (isReadyPage(entry)) {
          expect(html, target.pageId).toContain(href);
        } else {
          // Why: a planned page has no address yet, so its link is written as plain text.
          expect(html, target.pageId).not.toContain(href);
        }
      }
    },
  );

  it.each(CASES)("$locale $id writes the date of its last update in the page", ({ locale, id, page }) => {
    const { updated } = loadContent(locale, id);
    expect(read(getContentFile(page, locale))).toContain(`<time datetime="${updated}">`);
  });

  it.each(CASES)("$locale $id has at least the words of the prototype, less a margin", ({ locale, id }) => {
    const words = countWords(getText(loadContent(locale, id)));
    expect(words, `${locale} ${id}`).toBeGreaterThanOrEqual(MINIMUM_WORDS[id]);
  });

  it("writes uno in lowercase, and never says famous, remastered or UNO", () => {
    for (const { id, locale, page } of CASES) {
      const text = `${getText(loadContent(locale, id))} ${getVisibleText(read(getContentFile(page, locale)))}`;
      expect(text, `${locale} ${id}`).not.toMatch(/\bUno\b|\bUNO\b/);
      expect(text, `${locale} ${id}`).not.toMatch(/famous|remaster/i);
    }
  });

  it("gives each text page its address on the site in both languages", () => {
    for (const { locale, page } of CASES) {
      expect(read(getContentFile(page, locale))).toContain(`${site.url}${page.paths[locale]}`);
    }
  });
});
