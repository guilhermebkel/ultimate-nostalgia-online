import { MenuIcon } from "@/components/Icons/MenuIcon";
import { UnoLogoIcon } from "@/components/Icons/UnoLogoIcon";
import type { PageId } from "@/Protocols/PageProtocol";
import type { Locale, LocaleKey, Site } from "@/Protocols/SiteProtocol";
import { PageDataUtil } from "@/Utils/PageDataUtil";

type SiteHeaderProps = { site: Site; locale: Locale; localeKey: LocaleKey; currentPageId: PageId };

type NavItem = { pageId: PageId; label: (locale: Locale) => string };

// Why: the order of the navigation is the order of this list; a page that is not ready is left out of it by SiteHeader.
const NAV_ITEMS: NavItem[] = [
  { pageId: "games", label: (locale) => locale.nav.games },
  { pageId: "articles", label: (locale) => locale.nav.articles },
  { pageId: "about", label: (locale) => locale.nav.about },
  { pageId: "contact", label: (locale) => locale.nav.contact },
];

const LINK =
  "flex min-h-12 items-center rounded-lg px-3 font-display text-[1.05rem] font-semibold text-ink no-underline hover:bg-brand-yellow focus-visible:bg-brand-yellow aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4";

export const SiteHeader = ({ site, locale, localeKey, currentPageId }: SiteHeaderProps) => {
  const home = PageDataUtil.getReadyPath("home", localeKey) ?? locale.path;
  const items = NAV_ITEMS.flatMap((item) => {
    const href = PageDataUtil.getReadyPath(item.pageId, localeKey);
    return href === undefined ? [] : [{ ...item, href }];
  });
  return (
    <header className="relative z-[20] mx-auto flex w-full max-w-content items-center justify-between gap-4 px-gutter pt-6 pb-4 motion-safe:animate-rise">
      <a className="logo-link flex-none" href={home} aria-label={site.name}>
        <UnoLogoIcon className="h-12 w-auto" />
      </a>
      {/* Why: with no ready page there is nothing to navigate to, so the menu is not rendered at all. */}
      {items.length > 0 && (
        <details className="menu">
          <summary className="menu-summary flex min-h-12 cursor-pointer items-center gap-2 rounded-lg px-3 font-display text-[1.05rem] font-semibold text-ink hover:bg-brand-yellow focus-visible:bg-brand-yellow">
            <MenuIcon />
            <span>{locale.nav.menu}</span>
          </summary>
          <nav className="menu-nav" aria-label={locale.nav.label}>
            {items.map((item) => (
              <a
                key={item.pageId}
                className={LINK}
                href={item.href}
                aria-current={item.pageId === currentPageId ? "page" : undefined}
              >
                {item.label(locale)}
              </a>
            ))}
          </nav>
        </details>
      )}
    </header>
  );
};
