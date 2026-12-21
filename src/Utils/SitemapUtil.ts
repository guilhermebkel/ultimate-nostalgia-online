import type { Site } from "@/Protocols/SiteProtocol";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export class SitemapUtil {
  static build(site: Site, modified: string): string {
    const urls = PageDataUtil.getReadyPages()
      .flatMap((page) =>
        site.locales.map((key) => {
          const alternates = Object.entries(PageDataUtil.getLanguages(site, page))
            .map(([hreflang, href]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`)
            .join("\n");
          const loc = SiteDataUtil.getPageUrl(site, page, key);
          return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${modified}</lastmod>\n${alternates}\n  </url>`;
        }),
      )
      .join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
  }
}
