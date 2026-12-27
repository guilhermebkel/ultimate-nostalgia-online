import peboGuideEn from "@/content/en/pebo-guide.json";
import aboutEn from "@/content/en/about.json";
import articlesEn from "@/content/en/articles.json";
import contactEn from "@/content/en/contact.json";
import fairServerEn from "@/content/en/fair-server.json";
import gamesEn from "@/content/en/games.json";
import abstructEn from "@/content/en/abstruct.json";
import peboEn from "@/content/en/pebo.json";
import privacyEn from "@/content/en/privacy.json";
import tiloEn from "@/content/en/tilo.json";
import termsEn from "@/content/en/terms.json";
import zerodGuideEn from "@/content/en/zerod-guide.json";
import zerodEn from "@/content/en/zerod.json";
import peboGuidePtBr from "@/content/pt-br/pebo-guide.json";
import aboutPtBr from "@/content/pt-br/about.json";
import articlesPtBr from "@/content/pt-br/articles.json";
import contactPtBr from "@/content/pt-br/contact.json";
import fairServerPtBr from "@/content/pt-br/fair-server.json";
import gamesPtBr from "@/content/pt-br/games.json";
import abstructPtBr from "@/content/pt-br/abstruct.json";
import peboPtBr from "@/content/pt-br/pebo.json";
import privacyPtBr from "@/content/pt-br/privacy.json";
import tiloPtBr from "@/content/pt-br/tilo.json";
import termsPtBr from "@/content/pt-br/terms.json";
import zerodGuidePtBr from "@/content/pt-br/zerod-guide.json";
import zerodPtBr from "@/content/pt-br/zerod.json";
import type {
  ContentBlock,
  ContentId,
  ContentListBlock,
  ContentPageSegment,
  ContentSegment,
  PageContent,
} from "@/Protocols/ContentProtocol";
import type { PageId, PageText } from "@/Protocols/PageProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

const isContentId = (pageId: PageId): pageId is ContentId => pageId !== "home";

const isPageSegment = (segment: ContentSegment): segment is ContentPageSegment => segment.type === "page";

const LIST_BLOCK_TYPES: ReadonlySet<ContentBlock["type"]> = new Set<ContentBlock["type"]>(["ul", "ol"]);

const isListBlock = (block: ContentBlock): block is ContentListBlock => LIST_BLOCK_TYPES.has(block.type);

export class ContentUtil {
  private static readonly LOCALE_KEY_TO_CONTENT: Record<LocaleKey, Record<ContentId, PageContent>> = {
    en: {
      about: aboutEn as PageContent,
      contact: contactEn as PageContent,
      privacy: privacyEn as PageContent,
      terms: termsEn as PageContent,
      games: gamesEn as PageContent,
      zerod: zerodEn as PageContent,
      pebo: peboEn as PageContent,
      tilo: tiloEn as PageContent,
      abstruct: abstructEn as PageContent,
      articles: articlesEn as PageContent,
      "zerod-guide": zerodGuideEn as PageContent,
      "pebo-guide": peboGuideEn as PageContent,
      "fair-server": fairServerEn as PageContent,
    },
    "pt-br": {
      about: aboutPtBr as PageContent,
      contact: contactPtBr as PageContent,
      privacy: privacyPtBr as PageContent,
      terms: termsPtBr as PageContent,
      games: gamesPtBr as PageContent,
      zerod: zerodPtBr as PageContent,
      pebo: peboPtBr as PageContent,
      tilo: tiloPtBr as PageContent,
      abstruct: abstructPtBr as PageContent,
      articles: articlesPtBr as PageContent,
      "zerod-guide": zerodGuidePtBr as PageContent,
      "pebo-guide": peboGuidePtBr as PageContent,
      "fair-server": fairServerPtBr as PageContent,
    },
  };

  static getContent(localeKey: LocaleKey, id: ContentId): PageContent {
    return ContentUtil.LOCALE_KEY_TO_CONTENT[localeKey][id];
  }

  static getText(localeKey: LocaleKey, id: ContentId): PageText {
    // Why: a text page has no image of its own, so it shares the share image of the home page and its alt text.
    const content = ContentUtil.getContent(localeKey, id);
    return {
      title: content.title,
      description: content.description,
      ogImageAlt: SiteDataUtil.getLocale(localeKey).ogImageAlt,
    };
  }

  static resolvePageHref(localeKey: LocaleKey, pageId: PageId): string | undefined {
    // Why: a planned page has no route yet, so a link to it is written as plain text until the page is ready.
    return PageDataUtil.getReadyPath(pageId, localeKey);
  }

  static formatUpdated(localeKey: LocaleKey, iso: string): string {
    const { htmlLang } = SiteDataUtil.getLocale(localeKey);
    return new Intl.DateTimeFormat(htmlLang, { dateStyle: "long", timeZone: "UTC" }).format(
      new Date(`${iso}T00:00:00Z`),
    );
  }

  static getLinkedPageIds(id: ContentId): PageId[] {
    const pageIds = ContentUtil.getContentSegments(ContentUtil.getContentOf(id)).flatMap((segment) =>
      isPageSegment(segment) ? [segment.pageId] : [],
    );
    return [...new Set(pageIds)];
  }

  static getRelatedPageIds(id: ContentId): ContentId[] {
    // Why: a game lists the articles its text links to; an article lists the games and articles it links to, then the other articles.
    const page = PageDataUtil.getPage(id);
    const linked = ContentUtil.getLinkedPageIds(id).filter(isContentId);
    if (PageDataUtil.isGame(page)) {
      return linked.filter((pageId) => PageDataUtil.isArticle(PageDataUtil.getPage(pageId)));
    }
    const picked = linked.filter((pageId) => {
      const target = PageDataUtil.getPage(pageId);
      return pageId !== id && (PageDataUtil.isArticle(target) || PageDataUtil.isGame(target));
    });
    const others = ContentUtil.getReadyArticleIds().filter((pageId) => pageId !== id && !picked.includes(pageId));
    return [...picked, ...others];
  }

  static getReadyContentIds(): ContentId[] {
    return PageDataUtil.getReadyPages()
      .map((page) => page.id)
      .filter(isContentId);
  }

  static getReadyArticleIds(): ContentId[] {
    return ContentUtil.getReadyContentIds().filter((pageId) => PageDataUtil.isArticle(PageDataUtil.getPage(pageId)));
  }

  private static getContentOf(id: ContentId): PageContent {
    // Why: the links of a page are the same in both languages, so the English text is read for them.
    return ContentUtil.getContent("en", id);
  }

  static getBlockSegments(block: ContentBlock): ContentSegment[] {
    return isListBlock(block) ? block.items.flat() : block.inline;
  }

  private static getContentSegments(content: PageContent): ContentSegment[] {
    return content.blocks.flatMap((block) => ContentUtil.getBlockSegments(block));
  }
}
