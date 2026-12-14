import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { getPageRoutes, readPageRegistry } from "./page-routes.mjs";

const BYTES_PER_KIB = 1024;
// Why: the home page's JavaScript, gzipped, is 132 KiB when the budget is set; 140 KiB leaves about 6% for the next change. A raise needs a line in docs/adr/0013-performance-budgets.md.
const SCRIPT_BUDGET_KIB = 140;
export const SCRIPT_BUDGET_BYTES = SCRIPT_BUDGET_KIB * BYTES_PER_KIB;

const SCRIPT_TAG = /<script\b[^>]*>/gu;
const SOURCE_ATTRIBUTE = /\ssrc="([^"]+)"/u;
// Why: a script with noModule is only run by browsers without ES modules, which this budget does not count.
const NO_MODULE_ATTRIBUTE = /\snoModule\b/u;
const STYLESHEET = /<link[^>]*\brel="stylesheet"[^>]*\shref="([^"]+)"/gu;
const FONT_FACE = /@font-face\s*\{([^}]*)\}/gu;
const FIRST_URL = /url\(["']?([^"')]+)/u;
const WOFF2_SUFFIX = ".woff2";
// Why: a path that starts with a slash is a file of this site; any other source is the owner's tag loader, which is outside this repository.
const LOCAL_PREFIX = "/";

export const collectModernScriptSources = (html) => {
  return [...html.matchAll(SCRIPT_TAG)]
    .map((match) => match[0])
    .filter((tag) => !NO_MODULE_ATTRIBUTE.test(tag))
    .map((tag) => SOURCE_ATTRIBUTE.exec(tag)?.[1])
    .filter((source) => source !== undefined && source.startsWith(LOCAL_PREFIX));
};

export const collectStylesheetSources = (html) => {
  return [...html.matchAll(STYLESHEET)].map((match) => match[1]).filter((source) => source.startsWith(LOCAL_PREFIX));
};

const computeTotal = (sizesByPath) => Object.values(sizesByPath).reduce((sum, size) => sum + size, 0);

export const findOverBudget = ({ sizesByPath, budget }) => {
  // Why: the sizes are summed first, so the budget is for the page as a whole, not for each file.
  const total = computeTotal(sizesByPath);
  return total > budget ? { total, budget } : undefined;
};

export const findFontFaceProblems = (css) => {
  // Why: each @font-face must load woff2 first (the smallest format a browser reads) and name a unicode-range, so the file is a subset of one script.
  return [...css.matchAll(FONT_FACE)].flatMap((match) => {
    const block = match[1];
    const firstUrl = FIRST_URL.exec(block)?.[1] ?? "";
    const problems = [];
    if (!firstUrl.endsWith(WOFF2_SUFFIX)) {
      problems.push(`first format is not woff2: ${firstUrl || "(no url)"}`);
    }
    if (!block.includes("unicode-range")) {
      problems.push(`no unicode-range (not a subset): ${firstUrl || "(no url)"}`);
    }
    return problems;
  });
};

const readGzipSize = (path) => gzipSync(readFileSync(path)).length;

export const findPageProblems = ({ route, html, readGzipSize: sizeOf, readText }) => {
  const scripts = collectModernScriptSources(html);
  const sizesByPath = Object.fromEntries(scripts.map((source) => [source, sizeOf(source)]));
  const total = computeTotal(sizesByPath);
  const over = findOverBudget({ sizesByPath, budget: SCRIPT_BUDGET_BYTES });
  const fontProblems = collectStylesheetSources(html).flatMap((source) => findFontFaceProblems(readText(source)));
  const problems = [];
  if (over !== undefined) {
    problems.push(`${route} over the script budget: ${over.total} bytes gzip > ${over.budget}`);
  }
  for (const problem of fontProblems) {
    problems.push(`${route} font: ${problem}`);
  }
  return { scriptCount: scripts.length, total, problems };
};

const isMain = () => {
  return process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
};

if (isMain()) {
  // Why: the budgets are checked on the same pages as the performance run: one page of each kind, in both languages (docs/adr/0017-performance-pages-by-kind.md).
  const root = join(process.cwd(), "dist");
  const routes = getPageRoutes(readPageRegistry());
  let failed = false;
  for (const route of routes) {
    const html = readFileSync(join(root, route.path, "index.html"), "utf8");
    const report = findPageProblems({
      route: route.path,
      readGzipSize: (source) => readGzipSize(join(root, source)),
      readText: (source) => readFileSync(join(root, source), "utf8"),
      html,
    });
    process.stdout.write(
      `check-budgets: ${report.scriptCount} scripts on ${route.path}, ${report.total} bytes gzip (budget ${SCRIPT_BUDGET_BYTES}).\n`,
    );
    for (const problem of report.problems) {
      process.stderr.write(`${problem}\n`);
    }
    failed ||= report.problems.length > 0;
  }
  if (failed) {
    process.exit(1);
  }
}
