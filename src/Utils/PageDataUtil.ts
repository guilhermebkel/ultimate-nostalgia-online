import pagesJson from "@/data/pages.json";
import type { Page, PageId } from "@/Protocols/PageProtocol";
import type { LocaleKey, Site } from "@/Protocols/SiteProtocol";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export class PageDataUtil {
  static readonly PAGES: Page[] = pagesJson as Page[];

  static getReadyPages(): Page[] {
    // Why: a "planned" page is written in the registry before its route exists, so sitemap, alternates and llms.txt leave it out.
    return PageDataUtil.PAGES.filter((page) => page.status === "ready");
  }

  static getReadyPath(id: string, key: LocaleKey): string | undefined {
    // Why: a link to a page that is only planned would lead nowhere, so the navigation asks for the path only of a ready page.
    const page = PageDataUtil.getReadyPages().find((entry) => entry.id === id);
    return page?.paths[key];
  }

  static getPage(id: PageId): Page {
    const page = PageDataUtil.PAGES.find((entry) => entry.id === id);
    if (page === undefined) {
      throw new Error(`pages.json has no page "${id}".`);
    }
    return page;
  }

  static getHomePage(): Page {
    const home = PageDataUtil.PAGES.find((page) => page.kind === "home");
    if (home === undefined) {
      throw new Error("pages.json has no home page.");
    }
    return home;
  }

  static getLanguages(site: Site, page: Page): Record<string, string> {
    // Why: hreflang lists the URL of the page in every language, keyed by the html lang the way the tags spell it.
    return Object.fromEntries(
      site.locales.map((key) => [SiteDataUtil.getLocale(key).htmlLang, SiteDataUtil.getPageUrl(site, page, key)]),
    );
  }
}
