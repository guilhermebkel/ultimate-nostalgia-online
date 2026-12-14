import gamesJson from "@/data/games.json";
import siteJson from "@/data/site.json";
import en from "@/locales/en.json";
import ptBr from "@/locales/pt-br.json";
import type { Page } from "@/Protocols/PageProtocol";
import type { Game, Locale, LocaleKey, Site } from "@/Protocols/SiteProtocol";

export class SiteDataUtil {
  static readonly SITE = siteJson as Site;
  static readonly SHARE_IMAGE = { width: 1200, height: 630 };

  static readonly GAMES: Game[] = gamesJson as Game[];

  private static readonly LOCALE_KEY_TO_LOCALE: Record<LocaleKey, Locale> = { en, "pt-br": ptBr };

  static getLocale(key: LocaleKey): Locale {
    return SiteDataUtil.LOCALE_KEY_TO_LOCALE[key];
  }

  static getPageUrl(site: Site, page: Page, key: LocaleKey): string {
    return `${site.url}${page.paths[key]}`;
  }
}
