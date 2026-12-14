import type { ContentBlock, ContentTextBlock, ContentId } from "@/Protocols/ContentProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentUtil } from "@/Utils/ContentUtil";

const MINIMUM_EXCERPT_WORDS = 60;
const MAXIMUM_EXCERPT_WORDS = 90;
const WORDS_PER_MINUTE = 200;

const isParagraphBlock = (block: ContentBlock): block is ContentTextBlock => block.type === "p";

const countWords = (text: string): number => text.split(/\s+/).filter(Boolean).length;

export class ArticleUtil {
  static getReadingMinutes(localeKey: LocaleKey, id: ContentId): number {
    const words = ContentUtil.getContent(localeKey, id)
      .blocks.map((block) => ArticleUtil.getBlockText(block))
      .reduce((total, text) => total + countWords(text), 0);
    return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
  }

  static getExcerpt(localeKey: LocaleKey, id: ContentId): string {
    // Why: the excerpt of an article is its first paragraphs, cut at the end of a sentence, between 60 and 90 words, as the prototype cuts it.
    const paragraphs = ContentUtil.getContent(localeKey, id)
      .blocks.filter(isParagraphBlock)
      .map((block) => ArticleUtil.getBlockText(block));
    const sentences = paragraphs.join(" ").split(/(?<=[.!?])\s+/);
    const picked: string[] = [];
    let total = 0;
    for (const sentence of sentences) {
      const words = countWords(sentence);
      if (total >= MINIMUM_EXCERPT_WORDS || (total + words > MAXIMUM_EXCERPT_WORDS && total > 0)) {
        break;
      }
      picked.push(sentence);
      total += words;
    }
    if (total < MINIMUM_EXCERPT_WORDS || total > MAXIMUM_EXCERPT_WORDS) {
      throw new Error(`The excerpt of "${id}" has ${total} words; it must have 60 to 90.`);
    }
    return picked.join(" ");
  }

  private static getBlockText(block: ContentBlock): string {
    return ContentUtil.getBlockSegments(block)
      .map((segment) => segment.text)
      .join("");
  }
}
