import { BUTTON_LIVE } from "@/components/GameCard/GameCardClasses";
import { ArrowIcon } from "@/components/Icons/ArrowIcon";
import type { Game, GameMaker, LocaleKey } from "@/Protocols/SiteProtocol";
import { OptionUtil } from "@/Utils/OptionUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type GamesListProps = { localeKey: LocaleKey };

// Why: a game of uno has its own page and the button says "Play now"; a game of another developer has no page and its button says where it opens.
const MAKER_TO_CTA_KEY: Record<GameMaker, "live" | "other"> = { uno: "live", other: "other" };

const ITEM_CLASS =
  "flex flex-col items-start gap-3 rounded-[24px] bg-white px-[26px] py-6 shadow-[0_10px_22px_rgb(20_17_15/.12)]";

const LINK_CLASS = "font-semibold text-ink underline decoration-brand-yellow decoration-[3px] underline-offset-[3px]";

const renderGame = (game: Game, localeKey: LocaleKey) => {
  const locale = SiteDataUtil.getLocale(localeKey);
  const text = locale.games[game.id];
  const pageHref = PageDataUtil.getReadyPath(game.id, localeKey);
  return (
    <li key={game.id} className={ITEM_CLASS}>
      <h2 className="font-display text-[1.5rem] leading-[1.15] font-semibold text-ink">
        {OptionUtil.hasValue(pageHref) ? (
          <a className={LINK_CLASS} href={pageHref}>
            {text.name}
          </a>
        ) : (
          text.name
        )}
      </h2>
      <p className="m-0">{text.text}</p>
      {OptionUtil.hasValue(game.url) && (
        <a className={`${BUTTON_LIVE} mt-1`} href={game.url} target="_blank" rel="noopener">
          {locale.cta[MAKER_TO_CTA_KEY[game.maker]]}
          <ArrowIcon />
        </a>
      )}
    </li>
  );
};

export const GamesList = ({ localeKey }: GamesListProps) => {
  const locale = SiteDataUtil.getLocale(localeKey);
  const unoGames = SiteDataUtil.GAMES.filter((game) => game.maker === "uno");
  const otherGames = SiteDataUtil.GAMES.filter((game) => game.maker === "other");
  return (
    <>
      <ul className="mt-8 grid list-none grid-cols-1 gap-5 p-0 hub:grid-cols-2">
        {unoGames.map((game) => renderGame(game, localeKey))}
      </ul>
      {OptionUtil.hasItems(otherGames) && (
        <>
          <h2 className="mt-10 font-display text-[clamp(1.4rem,1rem+1.2vw,2rem)] font-semibold text-ink">
            {locale.groups.other}
          </h2>
          <ul className="mt-5 grid list-none grid-cols-1 gap-5 p-0 hub:grid-cols-2">
            {otherGames.map((game) => renderGame(game, localeKey))}
          </ul>
        </>
      )}
    </>
  );
};
