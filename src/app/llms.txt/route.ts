import { ContentUtil } from "@/Utils/ContentUtil";
import { LlmsUtil } from "@/Utils/LlmsUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export const dynamic = "force-static";

export const GET = () => {
  const english = SiteDataUtil.getLocale(SiteDataUtil.SITE.defaultLocale);
  // Why: the list has every ready page but the home, which is the root of the file, with its English title and description and its English address.
  const pages = ContentUtil.getReadyContentIds().map((id) => ({
    name: ContentUtil.getText("en", id).title,
    description: ContentUtil.getText("en", id).description,
    href: `${SiteDataUtil.SITE.url}${PageDataUtil.getPage(id).paths.en}`,
  }));
  return new Response(LlmsUtil.build({ games: SiteDataUtil.GAMES, pages, english }), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
