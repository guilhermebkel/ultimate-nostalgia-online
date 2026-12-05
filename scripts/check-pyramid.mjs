import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const PERMILLE = 1000;
const LIMITS_PATH = fileURLToPath(new URL("./pyramid.json", import.meta.url));

const getPermille = (share) => Math.round(share * PERMILLE);

export const computeE2eShare = ({ unit, e2e }) => e2e / (unit + e2e);

export const getCeilingShare = ({ e2e, total }) => {
  // Why: the ratchet is written with three decimals, rounded up, so the share that is measured today is always allowed.
  return Math.ceil((e2e * PERMILLE) / total) / PERMILLE;
};

const countSpecTests = (suite) => {
  const ownTests = (suite.specs ?? []).reduce((sum, spec) => sum + spec.tests.length, 0);
  return (suite.suites ?? []).reduce((sum, child) => sum + countSpecTests(child), ownTests);
};

export const countPlaywrightCases = (report) => {
  // Why: Playwright lists one entry per spec and per project; a case that runs in two projects is two cases.
  return (report.suites ?? []).reduce((sum, suite) => sum + countSpecTests(suite), 0);
};

export const countVitestCases = (report) => {
  // Why: `vitest list` fails on the rule tests (ESLint's RuleTester registers them), so the count comes from the JSON report of a run.
  return report.numTotalTests;
};

export const readLimits = (text) => {
  const limits = JSON.parse(text);
  for (const key of ["goalE2eShare", "maxE2eShare"]) {
    const value = limits[key];
    if (!(value >= 0 && value <= 1 && getPermille(value) / PERMILLE === value)) {
      throw new Error(`scripts/pyramid.json: ${key} must be a share between 0 and 1 with at most three decimals.`);
    }
  }
  return { goalE2eShare: limits.goalE2eShare, maxE2eShare: limits.maxE2eShare };
};

const formatShare = (share) => `${(share * 100).toFixed(1)}%`;

export const checkPyramid = ({ unit, e2e, limits }) => {
  const share = computeE2eShare({ unit, e2e });
  const messages = [];
  // Why: a share is compared in thousandths with integers, so 0.05 and 5 out of 100 are the same and no float rounding decides a check.
  const isOverLimit = e2e * PERMILLE > getPermille(limits.maxE2eShare) * (unit + e2e);
  const isOverGoal = e2e * PERMILLE > getPermille(limits.goalE2eShare) * (unit + e2e);
  if (isOverLimit) {
    messages.push(
      `FAIL: e2e is ${formatShare(share)} of ${unit + e2e} cases; the limit in scripts/pyramid.json is ${formatShare(limits.maxE2eShare)}. Move an e2e case down to a unit test, or do not add one.`,
    );
  }
  if (isOverGoal) {
    messages.push(`NOTICE: e2e is ${formatShare(share)}; the goal is ${formatShare(limits.goalE2eShare)}.`);
  }
  return { ok: !isOverLimit, share, messages };
};

const runVitestReport = (reportPath) => {
  const status = spawnSync("pnpm", ["exec", "vitest", "run", "--reporter=json", `--outputFile=${reportPath}`], {
    stdio: ["ignore", "inherit", "inherit"],
  }).status;
  return status === 0;
};

const runPlaywrightReport = (reportPath) => {
  // Why: `--list` only collects the specs; it starts neither the web server of the config nor a browser.
  const status = spawnSync("pnpm", ["exec", "playwright", "test", "--list", "--reporter=json"], {
    stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: reportPath },
  }).status;
  return status === 0;
};

const readReport = (reportPath) => JSON.parse(readFileSync(reportPath, "utf8"));

const runPyramidCheck = () => {
  const dir = join(tmpdir(), `uno-pyramid-${process.pid}`);
  const vitestReport = `${dir}-vitest.json`;
  const playwrightReport = `${dir}-playwright.json`;
  try {
    if (!runVitestReport(vitestReport) || !runPlaywrightReport(playwrightReport)) {
      process.stdout.write("check:pyramid could not count the cases: a runner failed.\n");
      return 1;
    }
    const unit = countVitestCases(readReport(vitestReport));
    const e2e = countPlaywrightCases(readReport(playwrightReport));
    const result = checkPyramid({ unit, e2e, limits: readLimits(readFileSync(LIMITS_PATH, "utf8")) });
    process.stdout.write(`Pyramid: ${unit} unit and integration cases, ${e2e} e2e cases.\n`);
    for (const message of result.messages) {
      process.stdout.write(`${message}\n`);
    }
    return result.ok ? 0 : 1;
  } finally {
    rmSync(vitestReport, { force: true });
    rmSync(playwrightReport, { force: true });
  }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(runPyramidCheck());
}
