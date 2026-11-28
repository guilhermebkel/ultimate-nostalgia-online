import { execFileSync } from "node:child_process";

const ISO_DATE_LENGTH = 10;

export class GitAdapter {
  static getLastModified(): string {
    try {
      const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", "src", "design"], {
        encoding: "utf8",
      }).trim();
      // Why: the sitemap needs the date of the last commit that touched the site, and today is the answer when git has none.
      return date === "" ? GitAdapter.getToday() : date;
    } catch {
      return GitAdapter.getToday();
    }
  }

  private static getToday(): string {
    return new Date().toISOString().slice(0, ISO_DATE_LENGTH);
  }
}
