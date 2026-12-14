import aboutEn from "@/content/en/about.json";
import contactEn from "@/content/en/contact.json";
import privacyEn from "@/content/en/privacy.json";
import termsEn from "@/content/en/terms.json";
import aboutPtBr from "@/content/pt-br/about.json";
import contactPtBr from "@/content/pt-br/contact.json";
import privacyPtBr from "@/content/pt-br/privacy.json";
import termsPtBr from "@/content/pt-br/terms.json";
import type { ContentId, PageContent } from "@/Protocols/ContentProtocol";
import type { PageId, PageText } from "@/Protocols/PageProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export class ContentUtil {
  private static readonly LOCALE_KEY_TO_CONTENT: Record<LocaleKey, Record<ContentId, PageContent>> = {
    en: {
      about: aboutEn as PageContent,
      contact: contactEn as PageContent,
      privacy: privacyEn as PageContent,
      terms: termsEn as PageContent,
    },
    "pt-br": {
      about: aboutPtBr as PageContent,
      contact: contactPtBr as PageContent,
      privacy: privacyPtBr as PageContent,
      terms: termsPtBr as PageContent,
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
}
