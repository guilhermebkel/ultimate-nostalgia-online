import gamesJson from "../../data/games.json";
import site from "../../data/site.json";
import en from "../../locales/en.json";
import ptBr from "../../locales/pt-br.json";
import { GAME_ID_TO_ART } from "./constants.js";

const LOCALE_KEY_TO_LOCALE = { en, "pt-br": ptBr };
const PORTUGUESE = /^pt\b/i;

export const getLocaleKey = ({ lang, documentLang }) => {
  if (lang in LOCALE_KEY_TO_LOCALE) {
    return lang;
  }
  // Why: the widget speaks the language the page asked for (data-lang), else the one of <html lang>, else the default of the site.
  return PORTUGUESE.test(documentLang ?? "") ? "pt-br" : site.defaultLocale;
};

const getHost = (url) => new URL(url).hostname;

const isWidgetGame = (item) => item.status === "live" && item.maker === "uno";

export const getCurrentGameId = ({ game, hostname }) => {
  // Why: the widget lists the games made by uno only; a game of another developer has its own site and is not in the panel.
  const live = gamesJson.filter(isWidgetGame);
  if (live.some((item) => item.id === game)) {
    return game;
  }
  // Why: a game knows it is the current one when the page runs on its host; data-game says it by hand (a preview, a staging host).
  return live.find((item) => getHost(item.url) === hostname)?.id ?? "";
};

export const buildModel = ({ options, hostname, documentLang }) => {
  const localeKey = getLocaleKey({ lang: options.lang, documentLang });
  const locale = LOCALE_KEY_TO_LOCALE[localeKey];
  const currentId = getCurrentGameId({ game: options.game, hostname });
  const games = gamesJson.filter(isWidgetGame).map((item) => ({
    id: item.id,
    url: item.url,
    name: locale.games[item.id].name,
    short: locale.games[item.id].short,
    isCurrent: item.id === currentId,
    art: GAME_ID_TO_ART[item.id],
  }));
  const current = games.find((item) => item.isCurrent);
  const text = locale.widget;
  const greeting = current ? text.greetingGame.replace("{game}", current.name) : text.greetingAny;
  return {
    locale,
    text,
    greeting,
    games,
    homeUrl: `${site.url}${locale.path}`,
    links: [
      { key: "issue", href: `${site.repo}/issues/new/choose`, label: locale.issueLink },
      { key: "feedback", href: site.feedbackUrl, label: locale.feedbackLink },
      { key: "github", href: site.repo, label: locale.githubLink },
    ],
    footer: locale.expansion.join(" "),
  };
};
