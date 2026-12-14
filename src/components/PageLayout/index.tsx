import type { ReactNode } from "react";
import { ContentBlocks } from "@/components/ContentBlocks";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { ContentId } from "@/Protocols/ContentProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentUtil } from "@/Utils/ContentUtil";
import { JsonLdUtil } from "@/Utils/JsonLdUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";
import { PageLayoutHeading } from "./PageLayoutHeading";

type PageLayoutProps = { id: ContentId; localeKey: LocaleKey; children?: ReactNode };

export const PageLayout = ({ id, localeKey, children }: PageLayoutProps) => {
  const { SITE: site } = SiteDataUtil;
  const locale = SiteDataUtil.getLocale(localeKey);
  const page = PageDataUtil.getPage(id);
  const content = ContentUtil.getContent(localeKey, id);
  return (
    <>
      <a
        className="fixed top-2 left-2 z-[1000] -translate-y-[200%] rounded-lg bg-white px-4 py-2 text-black focus-visible:translate-y-0"
        href="#content"
      >
        {locale.skipContent}
      </a>
      <div className="grain" aria-hidden="true" />
      <SiteHeader site={site} locale={locale} localeKey={localeKey} currentPageId={page.id} />
      <main id="content" className="relative z-[2] mx-auto w-full max-w-content flex-1 px-gutter pt-4 pb-6">
        <PageLayoutHeading title={content.title} updated={content.updated} localeKey={localeKey} />
        <div className="text-[1.1875rem] leading-[1.65]">
          <ContentBlocks blocks={content.blocks} localeKey={localeKey} />
          {children}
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
              games: [],
            }),
          ),
        }}
      />
    </>
  );
};
