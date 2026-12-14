import type { ContentId } from "@/Protocols/ContentProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ArticleUtil } from "@/Utils/ArticleUtil";
import { ContentUtil } from "@/Utils/ContentUtil";
import { OptionUtil } from "@/Utils/OptionUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type ArticlesListProps = { localeKey: LocaleKey };

const ITEM_CLASS = "rounded-[24px] bg-white px-[26px] py-6 shadow-[0_10px_22px_rgb(20_17_15/.12)]";

const LINK_CLASS = "font-semibold text-ink underline decoration-brand-yellow decoration-[3px] underline-offset-[3px]";

const renderArticle = (id: ContentId, localeKey: LocaleKey) => {
  const { updated } = ContentUtil.getContent(localeKey, id);
  const text = ContentUtil.getText(localeKey, id);
  const href = ContentUtil.resolvePageHref(localeKey, id);
  const locale = SiteDataUtil.getLocale(localeKey);
  const minutes = ArticleUtil.getReadingMinutes(localeKey, id);
  return (
    <li key={id} className={ITEM_CLASS}>
      <h2 className="mb-1 font-display text-[1.5rem] leading-[1.15] font-semibold text-ink">
        {OptionUtil.hasValue(href) ? (
          <a className={LINK_CLASS} href={href}>
            {text.title}
          </a>
        ) : (
          text.title
        )}
      </h2>
      {OptionUtil.hasValue(updated) && (
        <p className="mb-1 text-[.95rem] font-semibold text-ink-soft">
          <time dateTime={updated}>{ContentUtil.formatUpdated(localeKey, updated)}</time>
          {` · ${locale.readingTime.replace("{minutes}", String(minutes))}`}
        </p>
      )}
      <p className="mb-1">{text.description}</p>
      <p className="m-0 text-ink">{ArticleUtil.getExcerpt(localeKey, id)}</p>
    </li>
  );
};

export const ArticlesList = ({ localeKey }: ArticlesListProps) => (
  <ul className="mt-6 grid list-none gap-5 p-0">
    {ContentUtil.getReadyArticleIds().map((id) => renderArticle(id, localeKey))}
  </ul>
);
