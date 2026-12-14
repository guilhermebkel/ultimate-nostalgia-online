import { GameCard } from "@/components/GameCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { Game, LocaleKey } from "@/Protocols/SiteProtocol";
import { JsonLdUtil } from "@/Utils/JsonLdUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type HubPageProps = { localeKey: LocaleKey };

export const HubPage = ({ localeKey }: HubPageProps) => {
  const { SITE: site, GAMES: games } = SiteDataUtil;
  const locale = SiteDataUtil.getLocale(localeKey);
  const unoGames = games.filter((game: Game) => game.maker === "uno");
  const otherGames = games.filter((game: Game) => game.maker === "other");
  return (
    <>
      <a
        className="fixed top-2 left-2 z-[1000] -translate-y-[200%] rounded-lg bg-white px-4 py-2 text-black focus-visible:translate-y-0"
        href="#games"
      >
        {locale.skip}
      </a>
      <div className="grain" aria-hidden="true" />
      <SiteHeader site={site} locale={locale} localeKey={localeKey} currentPageId="home" />
      <main id="games" className="relative z-[2] mx-auto w-full max-w-content flex-1 px-gutter pt-4 pb-6">
        <h1 className="mx-auto max-w-[34ch] text-center font-display text-[clamp(1.3rem,.9rem+1.2vw,2.1rem)] leading-[1.12] font-semibold tracking-[-.02em] text-balance text-brand-navy motion-safe:animate-rise">
          {locale.intro}
        </h1>
        <div className="mt-9 grid grid-cols-1 gap-5 hub:grid-cols-2">
          {unoGames.map((game) => (
            <GameCard key={game.id} game={game} locale={locale} localeKey={localeKey} />
          ))}
        </div>
        {otherGames.length > 0 && (
          <section className="mt-9" aria-labelledby="games-other-title">
            <h2
              id="games-other-title"
              className="font-display text-[clamp(1.4rem,1rem+1.2vw,2rem)] font-semibold text-brand-navy"
            >
              {locale.groups.other}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 hub:grid-cols-2">
              {otherGames.map((game) => (
                <GameCard key={game.id} game={game} locale={locale} localeKey={localeKey} />
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter site={site} locale={locale} localeKey={localeKey} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            JsonLdUtil.buildGraph({ page: PageDataUtil.getHomePage(), text: locale, localeKey, locale, games, site }),
          ),
        }}
      />
      <script src="/fan-tilt.js" defer />
    </>
  );
};
