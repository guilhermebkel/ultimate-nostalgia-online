import { fileURLToPath } from "node:url";
import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { afterAll, describe, it } from "vitest";
import eslintLocalRules from "./eslint-local-rules.mjs";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: { parser: tseslint.parser, ecmaVersion: 2024, sourceType: "module" },
});

const plainTester = new RuleTester({ languageOptions: { ecmaVersion: 2024, sourceType: "module" } });

const { rules } = eslintLocalRules;

const PROTOCOL_FILE = "src/Protocols/ChatProtocol.ts";
const SERVICE_FILE = "src/Utils/ChatUtil.ts";
const TIME_UTIL_FILE = "src/Utils/TimeUtil.ts";
const CHAT_SCHEMA_FILE = "src/Schemas/ChatSchema.ts";

const buildValid = (name, filename) => ({ name, filename, code: "export const value = 1;" });
const buildMissing = (name, filename) => ({ ...buildValid(name, filename), errors: [{ messageId: "missing" }] });

plainTester.run("file-suffix", rules["file-suffix"], {
  valid: [
    buildValid("an adapter", "/repo/src/Adapters/GitAdapter.ts"),
    buildValid("a builder", "/repo/src/Builders/GameBuilder.ts"),
    buildValid("a protocol", "/repo/src/Protocols/SiteProtocol.ts"),
    buildValid("a util and its test", "/repo/src/Utils/SitemapUtil.test.ts"),
    buildValid("a file in a subfolder of a mapped folder", "/repo/src/Utils/Deep/ThingUtil.ts"),
    buildValid("a barrel", "/repo/src/Utils/index.ts"),
    buildValid("a component, outside the map", "/repo/src/components/GameCard/LiveGameCard.tsx"),
    buildValid("a route, outside the map", "/repo/src/app/(en)/page.tsx"),
    buildValid("a browser script, outside the map", "/repo/src/scripts/fan-tilt.js"),
    buildValid("a tool script, outside the map", "/repo/scripts/prepare.mjs"),
    buildValid("a test of the built site, outside the map", "/repo/tests/seo.test.mjs"),
    buildValid("an e2e spec, outside the map", "/repo/e2e/tracking.spec.mjs"),
  ],
  invalid: [
    buildMissing("an adapter without the suffix", "/repo/src/Adapters/Git.ts"),
    buildMissing("a builder without the suffix", "/repo/src/Builders/Game.ts"),
    buildMissing("a protocol without the suffix", "/repo/src/Protocols/Site.ts"),
    buildMissing("a util with a plural suffix", "/repo/src/Utils/SitemapUtils.ts"),
  ],
});

ruleTester.run("known-keys", rules["known-keys"], {
  valid: [
    { name: "a record keyed by a union", code: "const LEVEL_TO_RANK: Record<Level, number> = { low: 1, high: 2 };" },
    { name: "a list typed with a union", code: 'const LEVELS: readonly Level[] = ["low", "high"];' },
    {
      name: "a set typed with a union",
      code: 'const OPEN: ReadonlySet<Status> = new Set(["submitted", "streaming"]);',
    },
    {
      name: "a record whose keys are computed",
      code: "const KEY_TO_VALUE: Record<string, number> = { [first]: 1, [second]: 2 };",
    },
    { name: "a list that is not all literals", code: 'const NAMES: string[] = [first, "b"];' },
    { name: "a set built from a variable", code: "const SEEN: ReadonlySet<string> = new Set(names);" },
    {
      name: "a map keyed by a union",
      code: 'const NAME_TO_TEXT = new Map<SkillName, string>([["analyze-case", "x"]]);',
    },
    {
      name: "a map built from computed keys",
      code: "const IDS = new Map<string, number>(items.map((item) => [item.id, 1]));",
    },
    { name: "a map keyed by free text, filled later", code: "const doiToRanked = new Map<string, Ranked>();" },
    {
      name: "a map keyed by free text entries",
      code: "const doiToRanked = new Map<string, Ranked>([[first.doi, first]]);",
    },
  ],
  invalid: [
    {
      name: "a record keyed by string with all keys known",
      code: 'class A { static readonly CODE_TO_TEXT: Record<string, string> = { a: "x", b: "y" }; }',
      errors: [{ messageId: "keys" }],
    },
    {
      name: "a list of string with all values known",
      code: 'const LEVELS: string[] = ["low", "high"];',
      errors: [{ messageId: "values" }],
    },
    {
      name: "a readonly list of string",
      code: 'const LEVELS: readonly string[] = ["low", "high"];',
      errors: [{ messageId: "values" }],
    },
    {
      name: "a set of string with all values known",
      code: 'const KEYS: ReadonlySet<string> = new Set(["Escape"]);',
      errors: [{ messageId: "values" }],
    },
    {
      name: "a new Map keyed by string with fixed keys",
      code: 'const NAME_TO_TEXT = new Map<string, string>([["analyze-case", "x"]]);',
      errors: [{ messageId: "keys" }],
    },
    {
      name: "an annotated Map built from fixed keys",
      code: 'const NAME_TO_TEXT: ReadonlyMap<string, string> = new Map([["a", "x"], ["b", "y"]]);',
      errors: [{ messageId: "keys" }],
    },
  ],
});

ruleTester.run("literal-dispatch", rules["literal-dispatch"], {
  valid: [
    {
      name: "one comparison that leaves early is a guard",
      code: 'function f(threshold) { if (threshold === "always") { return true; } return false; }',
    },
    {
      name: "the same subject in different functions",
      code: 'function f(kind) { if (kind === "a") { return 1; } } function g(kind) { return kind === "b"; }',
    },
    {
      name: "comparisons with values that aren't fixed",
      code: "function f(kind, other) { if (kind === other) { return 1; } if (kind === other.kind) { return 2; } }",
    },
    {
      name: "a comparison stored once and reused",
      code: 'function f(mode) { const isText = mode === "text"; if (isText) { return 1; } return isText ? 2 : 3; }',
    },
    {
      name: "a comparison that only becomes a value, in a callback or an argument",
      code: 'function f(calls) { return calls.filter((call) => call.category === "edit"); }',
    },
    {
      name: "a guard that throws or continues",
      code: 'function f(items) { for (const item of items) { if (item.kind === "skip") continue; } if (items.mode === "x") { throw new Error(); } }',
    },
    {
      name: "type checks and emptiness checks",
      code: 'function f(value) { return typeof value === "string" && value !== "" ? value : undefined; }',
    },
    {
      name: "a lookup in a map",
      code: "const KIND_TO_HANDLER = { a: () => 1, b: () => 2 }; function f(kind) { return KIND_TO_HANDLER[kind](); }",
    },
  ],
  invalid: [
    {
      name: "if statements one after another",
      code: 'function f(lineType) { if (lineType === "user") { return 1; } if (lineType === "assistant") { return 2; } }',
      errors: [{ messageId: "repeated", data: { subject: "lineType" } }],
    },
    {
      name: "an else-if chain",
      code: 'function f(kind) { if (kind === "a") { return 1; } else if (kind === "b") { return 2; } else { return 3; } }',
      errors: [{ messageId: "branch" }, { messageId: "repeated" }],
    },
    {
      name: "a ternary after an if, through optional chaining",
      code: 'function f(match) { if (match?.kind === "none") { return []; } return match.kind === "language" ? [1] : [2]; }',
      errors: [{ messageId: "repeated", data: { subject: "match.kind" } }],
    },
    {
      name: "comparisons joined by || or &&",
      code:
        'function f(result) { return result.kind !== "interrupted" && result.kind !== "user_rejected"; }' +
        ' function g(result) { if (result.kind === "interrupted" || result.kind === "user_rejected") { return 1; } }',
      errors: [{ messageId: "repeated" }, { messageId: "repeated" }],
    },
    {
      name: "a single if that does work instead of leaving",
      code: 'function f(options) { let fingerprint; if (options.status === "applied") { fingerprint = 1; } return fingerprint; }',
      errors: [{ messageId: "branch", data: { subject: "options.status" } }],
    },
    {
      name: "a single ternary, also inside && or ||",
      code: 'function f(metadata, isOn) { return isOn && metadata?.trigger === "manual" ? "manual" : "auto"; }',
      errors: [{ messageId: "branch", data: { subject: "metadata.trigger" } }],
    },
    {
      name: "a switch over fixed values",
      code: 'function f(kind) { switch (kind) { case "a": return 1; case "b": return 2; default: return 3; } }',
      errors: [{ messageId: "switchCases" }],
    },
  ],
});

ruleTester.run("map-name", rules["map-name"], {
  valid: [
    {
      name: "a property named after key and value",
      code: "interface R { suggestionIdToCost: Record<string, number> }",
    },
    { name: "a constant map", code: "const STATUS_TO_RECORD: Record<string, () => void> = {};" },
    { name: "a new Map named after key and value", code: "const pathToDate = new Map<string, number>();" },
    { name: "a record of unknown values is a plain object", code: "type UnknownRecord = Record<string, unknown>;" },
    { name: "a list is not a map", code: "interface R { costs: number[] }" },
  ],
  invalid: [
    {
      name: "a Record property",
      code: "interface R { costs: Record<string, number> }",
      errors: [{ messageId: "unnamed" }],
    },
    {
      name: "a type alias of a Record",
      code: "type PriceTable = Record<string, number>;",
      errors: [{ messageId: "unnamed" }],
    },
    {
      name: "a Map inside Partial, and a Map parameter",
      code: "interface R { counters: Partial<Record<string, number>> }\nfunction f(seen: Map<string, number>) {}",
      errors: [{ messageId: "unnamed" }, { messageId: "unnamed" }],
    },
    {
      name: "a new Map without a type",
      code: "const seen = new Map();",
      errors: [{ messageId: "unnamed" }],
    },
  ],
});

ruleTester.run("no-bare-string-field", rules["no-bare-string-field"], {
  valid: [
    { name: "a property typed with a union", code: 'type A = { state: "running" | "done" };' },
    { name: "a property typed with a declared type", code: "type A = { state: StepState; role?: Role };" },
    { name: "a property typed with a template literal", code: "type A = { type: `tool-${string}` };" },
    { name: "a free text property with another name", code: "type A = { title: string; label: string };" },
    { name: "a type literal with a declared type", code: "type A = { kind: Kind; mode?: Mode | null };" },
  ],
  invalid: [
    {
      name: "state typed string",
      code: "type A = { state: string };",
      errors: [{ messageId: "bare", data: { name: "state" } }],
    },
    {
      name: "an optional type",
      code: "type A = { type?: string };",
      errors: [{ messageId: "bare", data: { name: "type" } }],
    },
    {
      name: "string or undefined",
      code: "type A = { role: string | undefined };",
      errors: [{ messageId: "bare", data: { name: "role" } }],
    },
    {
      name: "kind, status, mode and phase",
      code: "type A = { kind: string; status: string | null; mode: string; phase: string };",
      errors: [{ messageId: "bare" }, { messageId: "bare" }, { messageId: "bare" }, { messageId: "bare" }],
    },
  ],
});

const BOX_FILE = "/repo/src/components/Box.tsx";
const SPEC_FILE = "/repo/e2e/tracking.spec.mjs";
const UTIL_TEST = fileURLToPath(new URL("../src/Utils/SitemapUtil.test.ts", import.meta.url));

ruleTester.run("e2e-tag", rules["e2e-tag"], {
  valid: [
    { name: "a literal tag", code: 'test("a", { tag: "@critical-flow" }, async () => {});', filename: SPEC_FILE },
    { name: "a tag constant", code: 'test("a", { tag: NEEDS_BROWSER }, async () => {});', filename: SPEC_FILE },
    {
      name: "both tags",
      code: 'test("a", { tag: [CRITICAL_FLOW, NEEDS_BROWSER] }, async () => {});',
      filename: SPEC_FILE,
    },
  ],
  invalid: [
    { name: "no tag", code: 'test("a", async () => {});', filename: SPEC_FILE, errors: [{ messageId: "missing" }] },
    {
      name: "an unknown tag",
      code: 'test("a", { tag: "@slow" }, async () => {});',
      filename: SPEC_FILE,
      errors: [{ messageId: "unknown" }],
    },
    {
      name: "a skipped test without a tag",
      code: 'test.skip("a", async () => {});',
      filename: SPEC_FILE,
      errors: [{ messageId: "missing" }],
    },
    {
      name: "a fixme test with an unknown tag",
      code: 'test.fixme("a", { tag: "@slow" }, async () => {});',
      filename: SPEC_FILE,
      errors: [{ messageId: "unknown" }],
    },
  ],
});

ruleTester.run("no-fixed-wait", rules["no-fixed-wait"], {
  valid: [
    { name: "an expect that retries", code: "await expect(page.locator('a')).toBeVisible();" },
    { name: "a wait on a condition", code: "await page.waitForFunction(() => window.ready);" },
  ],
  invalid: [
    { name: "waitForTimeout", code: "await page.waitForTimeout(500);", errors: [{ messageId: "fixed" }] },
    { name: "setTimeout", code: "setTimeout(done, 500);", errors: [{ messageId: "fixed" }] },
  ],
});

ruleTester.run("no-test-retries", rules["no-test-retries"], {
  valid: [{ name: "retries at zero", code: "export default { retries: 0 };" }],
  invalid: [{ name: "retries above zero", code: "export default { retries: 2 };", errors: [{ messageId: "retries" }] }],
});

ruleTester.run("no-inline-svg", rules["no-inline-svg"], {
  valid: [
    {
      name: "an svg in the own icons",
      code: "const A = () => <svg />;",
      filename: "/repo/src/components/Icons/ArrowIcon.tsx",
    },
    { name: "a component without svg", code: "const A = () => <div />;", filename: BOX_FILE },
  ],
  invalid: [
    {
      name: "an svg outside the icons",
      code: "const A = () => <svg />;",
      filename: "/repo/src/components/GameCard/Art.tsx",
      errors: [{ messageId: "inlineSvg" }],
    },
  ],
});

ruleTester.run("one-component-per-file", rules["one-component-per-file"], {
  valid: [
    {
      name: "one component named after the file",
      code: "export const Box = () => <div />;",
      filename: BOX_FILE,
    },
    {
      name: "the root of a folder",
      code: "export const Card = () => <div />;",
      filename: "/repo/src/components/Card/index.tsx",
    },
  ],
  invalid: [
    {
      name: "a second component",
      code: "const Title = () => <h2 />;\nexport const Box = () => <Title />;",
      filename: BOX_FILE,
      errors: [{ messageId: "extra" }],
    },
  ],
});

ruleTester.run("arrow-function", rules["arrow-function"], {
  valid: [
    { name: "an arrow", code: "const build = () => 1;" },
    { name: "a function that reads this", code: "function read() { return this.value; }" },
    { name: "a generator", code: "function* walk() { yield 1; }" },
  ],
  invalid: [
    {
      name: "a function declaration",
      code: "function build() { return 1; }",
      output: "const build = () => { return 1; };",
      errors: [{ messageId: "declaration" }],
    },
    {
      name: "a function expression",
      code: "const build = function () { return 1; };",
      output: "const build = () => { return 1; };",
      errors: [{ messageId: "expression" }],
    },
  ],
});

ruleTester.run("describe-target", rules["describe-target"], {
  valid: [
    {
      name: "a describe named after the class and a public method",
      code: 'describe("SitemapUtil.build()", () => {});',
      filename: UTIL_TEST,
    },
  ],
  invalid: [
    {
      name: "a describe without the method",
      code: 'describe("SitemapUtil", () => {});',
      filename: UTIL_TEST,
      errors: [{ messageId: "format" }],
    },
    {
      name: "a method the class does not have",
      code: 'describe("SitemapUtil.buildMissing()", () => {});',
      filename: UTIL_TEST,
      errors: [{ messageId: "notPublic" }],
    },
    {
      name: "a test outside a describe",
      code: 'it("a", () => {});',
      filename: UTIL_TEST,
      errors: [{ messageId: "outside" }],
    },
  ],
});

plainTester.run("class-matches-file", rules["class-matches-file"], {
  valid: [
    {
      name: "one exported class named after its file",
      filename: TIME_UTIL_FILE,
      code: "export class TimeUtil {}",
    },
    {
      name: "a class expression inside a function is not the file's class",
      filename: TIME_UTIL_FILE,
      code: "export class TimeUtil { static make() { return class {}; } }",
    },
  ],
  invalid: [
    {
      name: "a second class in the file",
      filename: "src/Adapters/ClaudeCode/Services/ClaudeCodeInventoryService.ts",
      code: "class InventoryBuilder {} export class ClaudeCodeInventoryService {}",
      errors: [{ messageId: "mismatch", data: { name: "InventoryBuilder", file: "ClaudeCodeInventoryService" } }],
    },
    {
      name: "a file named after something else",
      filename: "src/Utils/SessionFactsFixtureUtil.ts",
      code: "export class SessionFactsBuilder {}",
      errors: [{ messageId: "mismatch", data: { name: "SessionFactsBuilder", file: "SessionFactsFixtureUtil" } }],
    },
  ],
});

ruleTester.run("comment-placement", rules["comment-placement"], {
  valid: [
    {
      name: "a comment next to the line whose rule it explains",
      filename: TIME_UTIL_FILE,
      code: 'export class TimeUtil {\n  static parse(value: string) {\n    // Why: "3m" means months.\n    return value;\n  }\n}',
    },
    {
      name: "a comment on a constant",
      filename: "src/Utils/GitUtil.ts",
      code: 'import { x } from "y";\n// Why: porcelain prints a status and a space first.\nconst OFFSET = 3;',
    },
    {
      name: "tool directives anywhere, even in a type file",
      filename: "src/Protocols/SessionProtocol.ts",
      code: "// eslint-disable-next-line no-var\nexport interface ThreadRef { id: string }",
    },
  ],
  invalid: [
    {
      name: "a file header",
      filename: "src/Modules/CLIModule.ts",
      code: '// Why: the only module that writes to stdout.\n\nimport { x } from "y";',
      errors: [{ messageId: "header" }],
    },
    {
      name: "any comment in a type file",
      filename: "src/Protocols/ConfigProtocol.ts",
      code: "export interface ModelPrice {\n  // Why: USD per million tokens.\n  input: number;\n}",
      errors: [{ messageId: "protocol" }],
    },
    {
      name: "a comment above a method, once for consecutive lines",
      filename: "src/Services/StoreService.ts",
      code: "export class StoreService {\n  // Why: writes atomically,\n  // so a crash never leaves half a file.\n  async writeJson() {}\n}",
      errors: [{ messageId: "declaration", line: 2 }],
    },
    {
      name: "a comment above an exported class or a function constant",
      filename: "src/Services/GapService.ts",
      code: 'import { x } from "y";\n// Why: what the script couldn\'t map.\nexport class GapService {}\n// Why: numeric order.\nconst compare = () => 0;',
      errors: [
        { messageId: "declaration", line: 2 },
        { messageId: "declaration", line: 4 },
      ],
    },
  ],
});

plainTester.run("verb-function-name", rules["verb-function-name"], {
  valid: [
    { name: "a function that starts with a verb", code: "function getBlocks() {}" },
    { name: "an arrow function that starts with a verb", code: "const buildCard = () => {};" },
    { name: "a method that starts with a verb", code: "class A { findLicense() {} }" },
    { name: "a predicate", code: "const isVisible = () => true; function hasLicense() {}" },
    { name: "a React hook", code: "function useWorkspaceLayout() {}" },
    { name: "a PascalCase component", code: "function ChatThread() {}\nconst Panel = () => null;" },
    { name: "a constructor and a getter", code: "class A { constructor() {} get title() { return 1; } }" },
    { name: "a value that is not a function", code: "const blocks = [];" },
    { name: "a predicate with a modal prefix", code: "const canEdit = () => true; const mustReview = () => true;" },
  ],
  invalid: [
    {
      name: "a name that reads as a noun phrase",
      code: "function blocksOf() {}",
      errors: [{ messageId: "verb", data: { name: "blocksOf" } }],
    },
    {
      name: "a preposition as the first word",
      code: "function fromHtml() {}",
      errors: [{ messageId: "verb", data: { name: "fromHtml" } }],
    },
    {
      name: "a noun or a third-person verb as the first word",
      code: "const htmlToText = () => {}; function issueList() {} const needsSkill = () => {};",
      errors: [{ messageId: "verb" }, { messageId: "verb" }, { messageId: "verb" }],
    },
    {
      name: "an arrow function and a method with no verb",
      code: "const cardOf = () => {};\nclass A { history() {} }",
      errors: [{ messageId: "verb" }, { messageId: "verb" }],
    },
    {
      name: "a verb stuck to another word",
      code: "const getter = () => {}; function reader() {}",
      errors: [{ messageId: "verb" }, { messageId: "verb" }],
    },
  ],
});

ruleTester.run("protocol-types-only", rules["protocol-types-only"], {
  valid: [
    {
      name: "types, interfaces, enums and imports in a Protocol file",
      filename: PROTOCOL_FILE,
      code: 'import type { A } from "x"; export type B = A; export interface CPort { run(): void } export enum D { E } export type { A };',
    },
    {
      name: "values in a Schema file",
      filename: CHAT_SCHEMA_FILE,
      code: "export const MAX = 1; export function f() {}",
    },
    { name: "values in any other file", filename: SERVICE_FILE, code: "export const MAX = 1; export class A {}" },
  ],
  invalid: [
    { name: "a constant", filename: PROTOCOL_FILE, code: "export const MAX = 1;", errors: [{ messageId: "value" }] },
    {
      name: "a function and a class",
      filename: PROTOCOL_FILE,
      code: "function f() {} export class A {}",
      errors: [{ messageId: "value" }, { messageId: "value" }],
    },
  ],
});

ruleTester.run("interface-for-contracts", rules["interface-for-contracts"], {
  valid: [
    { name: "an interface that is the contract of a class", code: "interface ChatRepositoryPort { find(): void }" },
    { name: "a type", code: "type Chat = { id: string };" },
  ],
  invalid: [
    { name: "an interface for data", code: "interface Chat { id: string }", errors: [{ messageId: "contract" }] },
    {
      name: "an exported interface that extends",
      code: "export interface Chat extends Base { id: string }",
      errors: [{ messageId: "contract" }],
    },
  ],
});

ruleTester.run("comment-marker", rules["comment-marker"], {
  valid: [
    { name: "a comment with its Why marker", code: "// Why: the page loads the script late.\nexport const value = 1;" },
    { name: "a legacy marker", code: "// @legacy: old stored shape.\nexport const value = 1;" },
    {
      name: "a vitest environment directive",
      // Why: vitest looks for this directive in the text of every file, so the sample is joined here, not written out.
      code: `// ${["@vitest", "environment jsdom"].join("-")}\nexport const value = 1;`,
      filename: "/repo/tests/widget-controller.test.mjs",
    },
  ],
  invalid: [
    {
      name: "a comment that says what the code does",
      code: "// Opens the panel.\nexport const value = 1;",
      errors: [{ messageId: "missing" }],
    },
  ],
});

ruleTester.run("no-focused-or-skipped-tests", rules["no-focused-or-skipped-tests"], {
  valid: [
    { name: "a plain test", code: 'test("a", async () => {});' },
    { name: "a plain describe", code: 'describe("a", () => {});' },
  ],
  invalid: [
    { name: "test.only", code: 'test.only("a", () => {});', errors: [{ messageId: "focused" }] },
    { name: "it.skip", code: 'it.skip("a", () => {});', errors: [{ messageId: "focused" }] },
    { name: "test.fixme", code: 'test.fixme("a", () => {});', errors: [{ messageId: "focused" }] },
    { name: "describe.skip", code: 'describe.skip("a", () => {});', errors: [{ messageId: "focused" }] },
    { name: "test.describe.only", code: 'test.describe.only("a", () => {});', errors: [{ messageId: "focused" }] },
  ],
});

ruleTester.run("no-network-idle", rules["no-network-idle"], {
  valid: [
    { name: "a load event", code: 'await page.waitForLoadState("load");' },
    { name: "an expect that retries", code: "await expect(page.locator('main')).toBeVisible();" },
  ],
  invalid: [
    {
      name: "waitForLoadState networkidle",
      code: 'await page.waitForLoadState("networkidle");',
      errors: [{ messageId: "networkIdle" }],
    },
    {
      name: "goto with networkidle",
      code: 'await page.goto("/", { waitUntil: "networkidle" });',
      errors: [{ messageId: "networkIdle" }],
    },
  ],
});

ruleTester.run("no-force-option", rules["no-force-option"], {
  valid: [
    { name: "a click that waits", code: 'await page.locator("a").click();' },
    { name: "force false", code: 'await page.locator("a").click({ force: false });' },
  ],
  invalid: [
    {
      name: "a click forced through",
      code: 'await page.locator("a").click({ force: true });',
      errors: [{ messageId: "force" }],
    },
  ],
});

ruleTester.run("no-nondeterminism-in-tests", rules["no-nondeterminism-in-tests"], {
  valid: [
    { name: "a fixed date", code: 'const day = new Date("2026-01-01T00:00:00Z");' },
    {
      name: "a clock read that says why it needs the real one",
      code: "// Why: the harness measures real elapsed time.\nconst start = Date.now();",
    },
  ],
  invalid: [
    { name: "Date.now", code: "const start = Date.now();", errors: [{ messageId: "clock" }] },
    { name: "new Date without an argument", code: "const now = new Date();", errors: [{ messageId: "clock" }] },
    { name: "Math.random", code: "const roll = Math.random();", errors: [{ messageId: "clock" }] },
    { name: "performance.now", code: "const at = performance.now();", errors: [{ messageId: "clock" }] },
  ],
});

ruleTester.run("no-empty-catch-in-tests", rules["no-empty-catch-in-tests"], {
  valid: [{ name: "a catch that rethrows", code: "try { run(); } catch (error) { throw error; }" }],
  invalid: [
    { name: "an empty catch", code: "try { run(); } catch {}", errors: [{ messageId: "empty" }] },
    {
      name: "a catch with only a comment",
      code: "try { run(); } catch (error) {\n  // nothing to do\n}",
      errors: [{ messageId: "empty" }],
    },
  ],
});

ruleTester.run("e2e-fixture-import", rules["e2e-fixture-import"], {
  valid: [
    { name: "test from the fixture", code: 'import { expect, test } from "./fixtures.mjs";', filename: SPEC_FILE },
    {
      name: "the fixture itself imports the base test",
      code: 'import { test as base, expect } from "@playwright/test";',
      filename: "/repo/e2e/fixtures.mjs",
    },
    {
      name: "a helper that is not a test",
      code: 'import { defineConfig } from "@playwright/test";',
      filename: SPEC_FILE,
    },
  ],
  invalid: [
    {
      name: "test from @playwright/test",
      code: 'import { test } from "@playwright/test";',
      filename: SPEC_FILE,
      errors: [{ messageId: "source" }],
    },
    {
      name: "expect from @playwright/test next to the fixture",
      code: 'import { expect, test } from "@playwright/test";',
      filename: SPEC_FILE,
      errors: [{ messageId: "source" }, { messageId: "source" }],
    },
  ],
});
