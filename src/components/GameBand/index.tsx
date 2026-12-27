import { BUTTON_LIVE } from "@/components/GameCard/GameCardClasses";
import { GameCardStatus } from "@/components/GameCard/GameCardStatus";
import { ArrowIcon } from "@/components/Icons/ArrowIcon";
import type { ContentId } from "@/Protocols/ContentProtocol";
import type { LocaleKey } from "@/Protocols/SiteProtocol";
import { ContentUtil } from "@/Utils/ContentUtil";
import { OptionUtil } from "@/Utils/OptionUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

type GameBandProps = { id: ContentId; localeKey: LocaleKey };

// Why: the space under the band is 32 px on a phone and 64 px on a wide screen, so the text below never touches the colour of the band.
const BAND_CLASS =
  "relative mb-[clamp(2rem,1.5rem+2vw,4rem)] flex flex-col items-start rounded-[30px] px-[clamp(20px,4vw,44px)] pt-[clamp(24px,4vw,44px)] pb-[clamp(24px,4vw,44px)] text-white motion-safe:animate-rise";

// Why: the band takes the colour of the game's card, so the page of a game and its card read as one game.
const ID_TO_BAND_CLASS: Partial<Record<ContentId, string>> = {
  zerod: "bg-zerod",
  pebo: "bg-pebo",
  tilo: "bg-tilo",
  abstruct: "bg-abstruct",
};

export const GameBand = ({ id, localeKey }: GameBandProps) => {
  const locale = SiteDataUtil.getLocale(localeKey);
  const content = ContentUtil.getContent(localeKey, id);
  const game = SiteDataUtil.GAMES.find((entry) => entry.id === id);
  if (game === undefined || !OptionUtil.hasValue(game.url)) {
    throw new Error(`Game page "${id}" has no game with a url in games.json.`);
  }
  return (
    <header className={`${BAND_CLASS} ${ID_TO_BAND_CLASS[id] ?? ""}`}>
      <GameCardStatus status={game.status} label={locale.status[game.status]} />
      <h1 className="mt-[18px] max-w-[22ch] font-display text-[clamp(2rem,1.2rem+3vw,3.6rem)] leading-[1.02] font-bold tracking-[-.02em]">
        {content.title}
      </h1>
      <a className={`${BUTTON_LIVE} mt-[22px]`} href={game.url} target="_blank" rel="noopener">
        {locale.cta.live}
        <ArrowIcon />
      </a>
    </header>
  );
};
