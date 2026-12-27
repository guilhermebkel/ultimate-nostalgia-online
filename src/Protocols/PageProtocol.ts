import type { LocaleKey } from "@/Protocols/SiteProtocol";

export type PageKind = "home" | "games" | "game" | "article" | "articles" | "legal" | "text";

export type PageStatus = "ready" | "planned";

export type PageId =
  | "home"
  | "games"
  | "zerod"
  | "pebo"
  | "tilo"
  | "abstruct"
  | "articles"
  | "zerod-guide"
  | "pebo-guide"
  | "fair-server"
  | "about"
  | "contact"
  | "privacy"
  | "terms";

export type Page = {
  id: PageId;
  kind: PageKind;
  status: PageStatus;
  paths: { [Key in LocaleKey]: string };
};

export type PageText = {
  title: string;
  description: string;
  ogImageAlt: string;
};
