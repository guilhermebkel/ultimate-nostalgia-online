import type { Game, GameMaker, Locale } from "@/Protocols/SiteProtocol";
import { GameCardArt } from "./GameCardArt";
import { LIVE_TEXT, LIVE_TITLE_BASE, SLAB } from "./GameCardClasses";
import type { LiveCardTheme } from "./GameCardTheme";
import { GameCardLinks } from "./GameCardLinks";
import { GameCardStatus } from "./GameCardStatus";

// Why: a game of another developer has its own button text; the map is typed so a new maker must say which text it uses.
const MAKER_TO_CTA_KEY: Record<GameMaker, "live" | "other"> = { uno: "live", other: "other" };

type LiveGameCardProps = {
  game: Game & { url: string };
  theme: LiveCardTheme;
  locale: Locale;
  text: { name: string; text: string };
  howToHref?: string;
};

export const LiveGameCard = ({ game, theme, locale, text, howToHref }: LiveGameCardProps) => {
  const titleId = `${game.id}-title`;
  return (
    <section
      id={game.id}
      aria-labelledby={titleId}
      data-track-hover="game_card_hover"
      data-track-param-game-id={game.id}
      data-track-param-status="live"
      data-tilt-card={theme.tilt}
      className={`group ${SLAB} flex flex-col justify-start ${theme.className}`}
    >
      <GameCardStatus status="live" label={locale.status.live} />
      <h2 id={titleId} className={`${LIVE_TITLE_BASE} ${theme.titleClassName}`}>
        {text.name}
      </h2>
      <p className={`${LIVE_TEXT} ${theme.textClassName}`}>{text.text}</p>
      <GameCardLinks
        url={game.url}
        cta={locale.cta[MAKER_TO_CTA_KEY[game.maker]]}
        howTo={howToHref === undefined ? undefined : { href: howToHref, label: locale.cta.howTo }}
      />
      <GameCardArt art={theme.art} />
    </section>
  );
};
