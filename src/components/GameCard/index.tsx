import type { ReactElement } from "react";
import type { Game, GameMaker, GameStatus, Locale, LocaleKey } from "@/Protocols/SiteProtocol";
import { OptionUtil } from "@/Utils/OptionUtil";
import { PageDataUtil } from "@/Utils/PageDataUtil";
import type { CardTheme, LiveCardTheme, SoonCardTheme } from "./GameCardTheme";
import { GAME_ID_TO_CARD_THEME } from "./GameCardTheme";
import { LiveGameCard } from "./LiveGameCard";
import { SoonGameCard } from "./SoonGameCard";

type GameCardProps = { game: Game; locale: Locale; localeKey: LocaleKey };

type GameText = { name: string; text: string };

type CardProps = { game: Game; theme: CardTheme; locale: Locale; text: GameText; howToHref?: string };

const isLiveTheme = (theme: CardTheme): theme is LiveCardTheme => theme.status === "live";

const isSoonTheme = (theme: CardTheme): theme is SoonCardTheme => theme.status === "soon";

const buildMismatchError = ({ game, theme }: CardProps): Error =>
  new Error(`Game "${game.id}" is "${game.status}" in games.json but its card is "${theme.status}".`);

const STATUS_TO_CARD: Record<GameStatus, (props: CardProps) => ReactElement> = {
  live: (props) => {
    const { game, theme, locale, text, howToHref } = props;
    if (!isLiveTheme(theme) || game.url === undefined) {
      throw buildMismatchError(props);
    }
    return (
      <LiveGameCard game={{ ...game, url: game.url }} theme={theme} locale={locale} text={text} howToHref={howToHref} />
    );
  },
  soon: (props) => {
    const { game, theme, locale, text } = props;
    if (!isSoonTheme(theme) || game.url !== undefined) {
      throw buildMismatchError(props);
    }
    return <SoonGameCard game={game} theme={theme} locale={locale} text={text} />;
  },
};

const MAKER_TO_HAS_PAGE: Record<GameMaker, boolean> = { uno: true, other: false };

export const GameCard = ({ game, locale, localeKey }: GameCardProps) => {
  const theme = GAME_ID_TO_CARD_THEME[game.id];
  const text: GameText = locale.games[game.id];
  // Why: only a game of uno has a page of its own, so only it gets the how-to link; the map is typed so a new maker must say which it is.
  const pageHref = MAKER_TO_HAS_PAGE[game.maker] ? PageDataUtil.getReadyPath(game.id, localeKey) : undefined;
  return STATUS_TO_CARD[game.status]({
    game,
    theme,
    locale,
    text,
    howToHref: OptionUtil.hasValue(pageHref) ? pageHref : undefined,
  });
};
