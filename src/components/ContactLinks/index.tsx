import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type ContactLinksProps = { localeKey: LocaleKey };

const LINK_CLASS =
  "font-semibold text-ink underline decoration-brand-yellow decoration-[3px] underline-offset-[3px] hover:decoration-ink";

export const ContactLinks = ({ localeKey }: ContactLinksProps) => {
  const { SITE: site } = SiteDataUtil;
  const locale = SiteDataUtil.getLocale(localeKey);
  return (
    <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
      <a
        className={LINK_CLASS}
        href={site.feedbackUrl}
        target="_blank"
        rel="noopener"
        data-track-event="footer_link_click"
        data-track-param-link="feedback"
      >
        {locale.feedbackLink}
      </a>
      <a
        className={LINK_CLASS}
        href={`${site.repo}/issues/new/choose`}
        target="_blank"
        rel="noopener"
        data-track-event="footer_link_click"
        data-track-param-link="issue"
      >
        {locale.issueLink}
      </a>
    </div>
  );
};
