import type en from "@/locales/en.json";

export type Locale = typeof en;

export type GameStatus = "live" | "soon";

export type GameId = "zerod" | "pebo" | "tilo" | "abstruct" | "bestiadle" | "heros-play";

export type LocaleKey = "en" | "pt-br";

export type GameMaker = "uno" | "other";

export type Game = {
  id: GameId;
  status: GameStatus;
  maker: GameMaker;
  url?: string;
};

export type Site = {
  url: string;
  name: string;
  repo: string;
  feedbackUrl: string;
  author: { name: string; url: string };
  defaultLocale: LocaleKey;
  locales: LocaleKey[];
  gtmScript: string;
  adsenseAccount: string;
};
