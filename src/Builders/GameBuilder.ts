import type { Game } from "@/Protocols/SiteProtocol";

export class GameBuilder {
  static buildLive(overrides: Partial<Game> = {}): Game {
    return { id: "zerod", status: "live", url: "https://zerod.example", ...overrides };
  }

  static buildSoon(overrides: Partial<Game> = {}): Game {
    return { id: "ogro-party", status: "soon", ...overrides };
  }
}
