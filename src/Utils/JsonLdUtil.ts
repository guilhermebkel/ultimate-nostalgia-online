import type { Game, Locale, Site } from "@/Protocols/SiteProtocol";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type JsonLdInput = { site: Site; locale: Locale; games: Game[] };

export class JsonLdUtil {
  static buildGraph({ site, locale, games }: JsonLdInput) {
    const liveGames = games.filter((game) => game.status === "live");
    const pageUrl = `${site.url}${locale.path}`;
    return {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          "@id": `${site.url}/#website`,
          url: `${site.url}/`,
          name: site.name,
          alternateName: "Ultimate Nostalgia Online",
          description: locale.description,
          inLanguage: locale.htmlLang,
          publisher: { "@id": `${site.url}/#autor` },
        },
        {
          "@type": "Person",
          "@id": `${site.url}/#autor`,
          name: site.author.name,
          url: site.author.url,
          sameAs: [site.author.url, site.repo],
        },
        ...liveGames.map((game) => JsonLdUtil.buildApplication(site, locale, game)),
        {
          "@type": "WebPage",
          "@id": `${pageUrl}#pagina`,
          url: pageUrl,
          name: locale.title,
          inLanguage: locale.htmlLang,
          isPartOf: { "@id": `${site.url}/#website` },
          about: liveGames.map((game) => ({ "@id": JsonLdUtil.getAppId(game) })),
          primaryImageOfPage: { "@type": "ImageObject", url: `${site.url}/og.png`, ...SiteDataUtil.SHARE_IMAGE },
        },
      ],
    };
  }

  private static getAppId(game: Game): string {
    // Why: the id is the game url plus "#app", and a url that already ends in a slash must not get a second one.
    return `${(game.url ?? "").replace(/\/$/, "")}/#app`;
  }

  private static buildApplication(site: Site, locale: Locale, game: Game) {
    const text = JsonLdUtil.getText(locale, game);
    return {
      "@type": "WebApplication",
      "@id": JsonLdUtil.getAppId(game),
      name: text.name,
      url: game.url,
      description: text.text,
      applicationCategory: "GameApplication",
      operatingSystem: "Any (web browser)",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@id": `${site.url}/#autor` },
    };
  }

  private static getText(locale: Locale, game: Game) {
    const text = (locale.games as Record<string, { name: string; text: string } | undefined>)[game.id];
    if (text === undefined) {
      throw new Error(`Game "${game.id}" has no text in the locale files.`);
    }
    return text;
  }
}
