import pagesJson from "@/data/pages.json";
import type { Page } from "@/Protocols/PageProtocol";
import type { Site } from "@/Protocols/SiteProtocol";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export class PageDataUtil {
  static readonly PAGES: Page[] = pagesJson as Page[];

  static getReadyPages(): Page[] {
    // Why: a "planned" page is written in the registry before its route exists, so sitemap, alternates and llms.txt leave it out.
    return PageDataUtil.PAGES.filter((page) => page.status === "ready");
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
