import type { PageId } from "@/Protocols/PageProtocol";
import type { Locale, LocaleKey, Site } from "@/Protocols/SiteProtocol";
import { PageDataUtil } from "@/Utils/PageDataUtil";

type SiteFooterProps = { site: Site; locale: Locale; localeKey: LocaleKey };

type FooterItem = { pageId: PageId; label: (locale: Locale) => string };

// Why: the footer lists the pages of the site and the GitHub link; the feedback and issue links are on the contact page.
const FOOTER_ITEMS: FooterItem[] = [
  { pageId: "about", label: (locale) => locale.nav.about },
  { pageId: "contact", label: (locale) => locale.nav.contact },
  { pageId: "privacy", label: (locale) => locale.footer.privacy },
  { pageId: "terms", label: (locale) => locale.footer.terms },
];

// Why: below 600 px the five links make two rows, three and two, centred: the second row has no empty cell. The first row holds three links.
const FOOTER_FIRST_ROW = 3;

// Why: the underline fills with the card yellow on hover and focus; both states share one class string. Below 600 px a link is at least 44 px tall, the touch target.
const FOOTER_LINK =
  "-mx-1.5 rounded-md bg-[linear-gradient(var(--color-brand-yellow),var(--color-brand-yellow))] bg-size-[100%_2px] bg-bottom bg-no-repeat px-1.5 py-1.5 text-inherit no-underline transition-[background-size,color] duration-200 ease-out hover:bg-size-[100%_100%] hover:text-ink focus-visible:bg-size-[100%_100%] focus-visible:text-ink motion-reduce:transition-none max-[600px]:inline-flex max-[600px]:min-h-11 max-[600px]:items-center";

export const SiteFooter = ({ site, locale, localeKey }: SiteFooterProps) => {
  const pageLinks = FOOTER_ITEMS.flatMap((item) => {
    const href = PageDataUtil.getReadyPath(item.pageId, localeKey);
    return href === undefined ? [] : [{ href, label: item.label(locale), key: item.pageId }];
  });
  const links = [
    ...pageLinks.map((link) => (
      <a key={link.key} className={FOOTER_LINK} href={link.href}>
        {link.label}
      </a>
    )),
    <a
      key="github"
      className={FOOTER_LINK}
      href={site.repo}
      target="_blank"
      rel="noopener"
      data-track-event="footer_link_click"
      data-track-param-link="github"
    >
      {locale.githubLink}
    </a>,
  ];
  return (
    <footer className="relative z-[2] mx-auto flex w-full max-w-content flex-col gap-5 px-gutter pt-6 pb-7 text-[.9375rem] text-ink-soft min-[600px]:flex-row min-[600px]:items-start min-[600px]:justify-between">
      <div className="max-[600px]:text-center">
        <p className="font-display text-base font-bold text-ink">{locale.expansion.join(" ")}</p>
        <p>{locale.footer.tagline}</p>
      </div>
      <nav
        className="flex flex-col items-center gap-4 min-[600px]:flex-row min-[600px]:items-start min-[600px]:justify-end min-[600px]:gap-x-6"
        aria-label={locale.footer.label}
      >
        <div className="flex flex-wrap justify-center gap-4 min-[600px]:contents">
          {links.slice(0, FOOTER_FIRST_ROW)}
        </div>
        <div className="flex flex-wrap justify-center gap-4 min-[600px]:contents">{links.slice(FOOTER_FIRST_ROW)}</div>
      </nav>
    </footer>
  );
};
