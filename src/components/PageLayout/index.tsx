import type { ReactNode } from "react";
import { ArticlesList } from "@/components/ArticlesList";
import { ContentBlocks } from "@/components/ContentBlocks";
import { GameBand } from "@/components/GameBand";
import { GamesList } from "@/components/GamesList";
import { RelatedList } from "@/components/RelatedList";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { ContentId } from "@/Protocols/ContentProtocol";
import type { Page } from "@/Protocols/PageProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ArticleUtil } from "@/Utils/ArticleUtil";
import { ContentUtil } from "@/Utils/ContentUtil";
import { JsonLdUtil } from "@/Utils/JsonLdUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";
import { PageLayoutHeading } from "./PageLayoutHeading";

type PageLayoutProps = { id: ContentId; localeKey: LocaleKey; children?: ReactNode };

const renderKindLists = (page: Page, id: ContentId, localeKey: LocaleKey): ReactNode => {
  // Why: the kind of a page decides what is around its text: the games and the articles have their lists, and a game or an article has the pages it links to.
  if (PageDataUtil.isGamesIndex(page)) {
    return <GamesList localeKey={localeKey} />;
  }
  if (PageDataUtil.isArticlesIndex(page)) {
    return <ArticlesList localeKey={localeKey} />;
  }
  if (PageDataUtil.isGame(page) || PageDataUtil.isArticle(page)) {
    return <RelatedList id={id} localeKey={localeKey} />;
  }
  return null;
};

const getPageGames = (page: Page, id: ContentId) =>
  PageDataUtil.isGamesIndex(page) ? SiteDataUtil.GAMES : SiteDataUtil.GAMES.filter((game) => game.id === id);

export const PageLayout = ({ id, localeKey, children }: PageLayoutProps) => {
  const { SITE: site } = SiteDataUtil;
  const locale = SiteDataUtil.getLocale(localeKey);
  const page = PageDataUtil.getPage(id);
  const content = ContentUtil.getContent(localeKey, id);
  const readingMinutes = PageDataUtil.isArticle(page) ? ArticleUtil.getReadingMinutes(localeKey, id) : undefined;
  // Why: an e-mail address or a long word has no break point, so at 320 px it would widen the page; the text of the page may break anywhere when it does not fit (the class on the text wrapper below).
  return (
    <>
      <a
        className="fixed top-2 left-2 z-[1000] -translate-y-[200%] rounded-lg bg-white px-4 py-2 text-black focus-visible:translate-y-0"
        href="#content"
      >
        {locale.skipContent}
      </a>
      <div className="grain" aria-hidden="true" />
      <SiteHeader site={site} locale={locale} localeKey={localeKey} currentPageId={PageDataUtil.getNavPageId(page)} />
      <main id="content" className="relative z-[2] mx-auto w-full max-w-content flex-1 px-gutter pt-4 pb-6">
        {PageDataUtil.isGame(page) ? (
          <GameBand id={id} localeKey={localeKey} />
        ) : (
          <PageLayoutHeading
            title={content.title}
            localeKey={localeKey}
            updated={content.updated}
            readingMinutes={readingMinutes}
          />
        )}
        <div className="text-[1.1875rem] leading-[1.65] [overflow-wrap:anywhere]">
          <ContentBlocks blocks={content.blocks} localeKey={localeKey} />
          {children}
          {renderKindLists(page, id, localeKey)}
        </div>
      </main>
      <SiteFooter site={site} locale={locale} localeKey={localeKey} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            JsonLdUtil.buildGraph({
              page,
              localeKey,
              locale,
              site,
              text: ContentUtil.getText(localeKey, id),
              games: getPageGames(page, id),
            }),
          ),
        }}
      />
    </>
  );
};
