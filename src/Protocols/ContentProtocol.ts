import type { PageId } from "@/Protocols/PageProtocol";

export type ContentId = "about" | "contact" | "privacy" | "terms";

export type ContentTextSegment = { type: "text"; text: string };

export type ContentStrongSegment = { type: "strong"; text: string };

export type ContentPageSegment = { type: "page"; pageId: PageId; text: string };

export type ContentExternalSegment = { type: "external"; href: string; text: string };

export type ContentSegment = ContentTextSegment | ContentStrongSegment | ContentPageSegment | ContentExternalSegment;

export type ContentTextBlock = { type: "h2" | "h3" | "p"; inline: ContentSegment[] };

export type ContentListBlock = { type: "ul" | "ol"; items: ContentSegment[][] };

export type ContentBlock = ContentTextBlock | ContentListBlock;

export type PageContent = {
  title: string;
  description: string;
  updated: string;
  blocks: ContentBlock[];
};
