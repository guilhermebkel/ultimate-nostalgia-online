import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../", import.meta.url);

// Why: AdSense reads ads.txt at the root of the site, so the publisher line must reach dist/ exactly as it is in public/.
const PUBLISHER_LINE = "google.com, pub-8181695516957399, DIRECT, f08c47fec0942fa0";

describe("ads.txt", () => {
  it("keeps the AdSense publisher line in public/", () => {
    const lines = readFileSync(new URL("public/ads.txt", root), "utf8").split(/\r?\n/);
    expect(lines).toContain(PUBLISHER_LINE);
  });

  it("is copied to dist/ at the root of the site", () => {
    const file = new URL("dist/ads.txt", root);
    expect(existsSync(file)).toBe(true);
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    expect(lines).toContain(PUBLISHER_LINE);
  });
});
