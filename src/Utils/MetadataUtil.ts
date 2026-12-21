import type { Metadata, Viewport } from "next";
import type { Page, PageText } from "@/Protocols/PageProtocol";
import type { LocaleKey, Site } from "@/Protocols/SiteProtocol";
import type { ContentId } from "@/Protocols/ContentProtocol";
import { ContentUtil } from "@/Utils/ContentUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

const THEME_COLOR = "#F5F3EE";

type MetadataInput = { site: Site; page: Page; localeKey: LocaleKey; text: PageText };

export class MetadataUtil {
  static buildViewport(): Viewport {
    return { width: "device-width", initialScale: 1, themeColor: THEME_COLOR };
  }

  static buildContentPage(id: ContentId, localeKey: LocaleKey): Metadata {
    return MetadataUtil.buildPage({
      page: PageDataUtil.getPage(id),
      text: ContentUtil.getText(localeKey, id),
      site: SiteDataUtil.SITE,
      localeKey,
    });
  }

  static buildPage({ site, page, localeKey, text }: MetadataInput): Metadata {
    const { ogLocale } = SiteDataUtil.getLocale(localeKey);
    const url = SiteDataUtil.getPageUrl(site, page, localeKey);
    const englishUrl = SiteDataUtil.getPageUrl(site, page, site.defaultLocale);
    const image = `${site.url}/og.png`;
    return {
      metadataBase: new URL(site.url),
      title: text.title,
      description: text.description,
      alternates: {
        canonical: url,
        languages: { ...PageDataUtil.getLanguages(site, page), "x-default": englishUrl },
      },
      robots: { index: true, follow: true, "max-image-preview": "large" },
      icons: {
        icon: [
          { url: "/favicon.ico", sizes: "48x48" },
          { url: "/favicon.svg", type: "image/svg+xml" },
        ],
        apple: "/apple-touch-icon.png",
      },
      manifest: "/site.webmanifest",
      openGraph: {
        type: "website",
        siteName: site.name,
        title: text.title,
        description: text.description,
        images: [{ url: image, ...SiteDataUtil.SHARE_IMAGE, alt: text.ogImageAlt }],
        locale: ogLocale,
        url,
      },
      twitter: { card: "summary_large_image", title: text.title, description: text.description, images: [image] },
      other: MetadataUtil.buildOther(site),
    };
  }

  static buildOther(site: Site): Record<string, string> {
    // Why: `other` is the only Metadata key that writes a plain <meta name> tag; this one is the AdSense site verification, not a script.
    return { "google-adsense-account": site.adsenseAccount };
  }
}
