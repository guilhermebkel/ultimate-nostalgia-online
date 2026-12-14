import type { LocaleKey } from "@/Protocols/SiteProtocol";

export type PageKind = "home" | "games" | "game" | "article" | "articles" | "legal" | "text";

export type PageStatus = "ready" | "planned";

export type Page = {
  id: string;
  kind: PageKind;
  status: PageStatus;
  paths: { [Key in LocaleKey]: string };
};

export type PageText = {
  title: string;
  description: string;
  ogImageAlt: string;
};
