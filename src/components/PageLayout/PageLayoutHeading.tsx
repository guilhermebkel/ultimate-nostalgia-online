import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentUtil } from "@/Utils/ContentUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type PageLayoutHeadingProps = { title: string; updated: string; localeKey: LocaleKey };

export const PageLayoutHeading = ({ title, updated, localeKey }: PageLayoutHeadingProps) => {
  const locale = SiteDataUtil.getLocale(localeKey);
  return (
    <header className="mb-8">
      <h1 className="font-display text-[clamp(2rem,1.2rem+3vw,3.25rem)] leading-[1.05] font-bold tracking-[-.02em] text-brand-navy motion-safe:animate-rise">
        {title}
      </h1>
      <p className="mt-3 text-[.95rem] font-semibold text-ink-soft">
        {locale.updated} <time dateTime={updated}>{ContentUtil.formatUpdated(localeKey, updated)}</time>
      </p>
    </header>
  );
};
