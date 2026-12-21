import { Fragment, type ReactNode } from "react";
import type {
  ContentExternalSegment,
  ContentPageSegment,
  ContentSegment,
  ContentStrongSegment,
} from "@/Protocols/ContentProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentUtil } from "@/Utils/ContentUtil";

type ContentInlineProps = { segments: ContentSegment[]; localeKey: LocaleKey };

const LINK_CLASS =
  "font-semibold text-ink underline decoration-brand-yellow decoration-[3px] underline-offset-[3px] hover:decoration-ink";

const isPageSegment = (segment: ContentSegment): segment is ContentPageSegment => segment.type === "page";

const isExternalSegment = (segment: ContentSegment): segment is ContentExternalSegment => segment.type === "external";

const isStrongSegment = (segment: ContentSegment): segment is ContentStrongSegment => segment.type === "strong";

const isReadyHref = (href: string | undefined): href is string => href !== undefined;

const renderSegment = (segment: ContentSegment, localeKey: LocaleKey, key: number): ReactNode => {
  if (isPageSegment(segment)) {
    const href = ContentUtil.resolvePageHref(localeKey, segment.pageId);
    if (isReadyHref(href)) {
      return (
        <a key={key} className={LINK_CLASS} href={href}>
          {segment.text}
        </a>
      );
    }
    return <Fragment key={key}>{segment.text}</Fragment>;
  }
  if (isExternalSegment(segment)) {
    return (
      <a key={key} className={LINK_CLASS} href={segment.href} target="_blank" rel="noopener">
        {segment.text}
      </a>
    );
  }
  if (isStrongSegment(segment)) {
    return (
      <strong key={key} className="font-semibold">
        {segment.text}
      </strong>
    );
  }
  return <Fragment key={key}>{segment.text}</Fragment>;
};

export const ContentInline = ({ segments, localeKey }: ContentInlineProps) => (
  <>{segments.map((segment, index) => renderSegment(segment, localeKey, index))}</>
);
