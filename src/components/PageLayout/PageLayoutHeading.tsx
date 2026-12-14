import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentUtil } from "@/Utils/ContentUtil";
import { OptionUtil } from "@/Utils/OptionUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type PageLayoutHeadingProps = { title: string; localeKey: LocaleKey; updated?: string; readingMinutes?: number };

const META_CLASS = "mt-3 text-[.95rem] font-semibold text-ink-soft";

export const PageLayoutHeading = ({ title, localeKey, updated, readingMinutes }: PageLayoutHeadingProps) => {
  const locale = SiteDataUtil.getLocale(localeKey);
  return (
    <header className="mb-8">
      <h1 className="font-display text-[clamp(2rem,1.2rem+3vw,3.25rem)] leading-[1.05] font-bold tracking-[-.02em] text-brand-navy motion-safe:animate-rise">
        {title}
      </h1>
      {OptionUtil.hasValue(updated) && OptionUtil.hasValue(readingMinutes) && (
        <p className={META_CLASS}>
          <time dateTime={updated}>{ContentUtil.formatUpdated(localeKey, updated)}</time>
          {` · ${locale.readingTime.replace("{minutes}", String(readingMinutes))}`}
        </p>
      )}
      {OptionUtil.hasValue(updated) && !OptionUtil.hasValue(readingMinutes) && (
        <p className={META_CLASS}>
          {locale.updated} <time dateTime={updated}>{ContentUtil.formatUpdated(localeKey, updated)}</time>
        </p>
      )}
    </header>
  );
};
