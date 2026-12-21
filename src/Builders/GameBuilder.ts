import type { Game } from "@/Protocols/SiteProtocol";

export class GameBuilder {
  static buildLive(overrides: Partial<Game> = {}): Game {
    return { id: "zerod", status: "live", maker: "uno", url: "https://zerod.example", ...overrides };
  }

  static buildSoon(overrides: Partial<Game> = {}): Game {
    // Why: no game is soon now; the test game takes a real id, since GameId lists only the games with a card, and the status rule stays tested.
    return { id: "pebo", status: "soon", maker: "uno", ...overrides };
  }
}
