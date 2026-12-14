import type { ContentId } from "@/Protocols/ContentProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentUtil } from "@/Utils/ContentUtil";
import { OptionUtil } from "@/Utils/OptionUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type RelatedListProps = { id: ContentId; localeKey: LocaleKey };

const LINK_CLASS = "inline-flex min-h-11 items-center font-semibold text-ink";

export const RelatedList = ({ id, localeKey }: RelatedListProps) => {
  const locale = SiteDataUtil.getLocale(localeKey);
  const items = ContentUtil.getRelatedPageIds(id).flatMap((target) => {
    const href = ContentUtil.resolvePageHref(localeKey, target);
    return OptionUtil.hasValue(href) ? [{ href, title: ContentUtil.getText(localeKey, target).title }] : [];
  });
  if (!OptionUtil.hasItems(items)) {
    return null;
  }
  return (
    <div className="mt-12 border-t-2 border-ink-soft/25 pt-6">
      <h2 className="mb-2 font-display text-[1.4rem] font-semibold text-ink">{locale.related}</h2>
      <ul className="m-0 list-none p-0">
        {items.map((item) => (
          <li key={item.href}>
            <a className={LINK_CLASS} href={item.href}>
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};
