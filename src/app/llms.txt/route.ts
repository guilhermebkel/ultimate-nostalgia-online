import { LlmsUtil } from "@/Utils/LlmsUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

export const dynamic = "force-static";

export const GET = () => {
  const english = SiteDataUtil.getLocale(SiteDataUtil.SITE.defaultLocale);
  // Why: the other pages have no title or description in the locales yet (they come with their routes), so the list of pages is empty for now.
  return new Response(LlmsUtil.build({ games: SiteDataUtil.GAMES, pages: [], english }), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
