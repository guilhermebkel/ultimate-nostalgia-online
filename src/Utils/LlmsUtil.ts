import type { Game, Locale } from "@/Protocols/SiteProtocol";

export type LlmsPage = { name: string; description: string; href: string };

type LlmsInput = { games: Game[]; english: Locale; pages: LlmsPage[] };

export class LlmsUtil {
  static build({ games, english, pages }: LlmsInput): string {
    const texts = english.games as Record<string, { name: string; text: string }>;
    const live = games
      .filter((game) => game.status === "live")
      .map((game) => `- [${texts[game.id]?.name}](${game.url}): ${texts[game.id]?.text}`)
      .join("\n");
    const soon = games
      .filter((game) => game.status === "soon")
      .map((game) => `- ${texts[game.id]?.name}: ${texts[game.id]?.text}`)
      .join("\n");
    // Why: the sections of the other pages and of the soon games appear only when there is something in them, so an empty list never prints a heading.
    const pageList = pages.map((page) => `- [${page.name}](${page.href}): ${page.description}`).join("\n");
    const pagesSection = pages.length > 0 ? `\n## Pages\n\n${pageList}\n` : "";
    const soonSection = soon === "" ? "" : `\n## Coming soon\n\n${soon}\n`;
    return `# uno\n\n> ${english.description}\n\n## Games\n\n${live}\n${pagesSection}${soonSection}`;
  }
}
