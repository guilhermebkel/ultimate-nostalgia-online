# Harness standards

The harness is `AGENTS.md`, the standards docs, lint rules, check scripts, `package.json` commands, templates (pull request and issue), and `docs/agents/`.

How to change it: each rule is one line; **(review)** is answered in review.

**A tool before a sentence (review).** A new pattern is enforced by a type, a lint rule or a script first; it becomes a line of text only when no tool can express it. e.g. `pnpm ensure-deps` runs `pnpm install` when the lockfile is newer than `node_modules`, instead of telling agents to install by hand.

## Classes and where the fix goes

Each finding is exactly one class; the class picks the fix.

| Class               | When                                                                                                                                                                         | Fix                                                                                            |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Rule ignored        | The harness already says it and the agent still does the opposite                                                                                                            | A check; never more text                                                                       |
| Partial or outdated | The rule exists but is incomplete, ambiguous or false today                                                                                                                  | Fix the line where it lives                                                                    |
| Missing             | Nothing covers it                                                                                                                                                            | Add it in the piece that does the work, not in `AGENTS.md`, unless it applies to every session |
| Structure change    | A request repeats (a skill), a fixed sequence is rediscovered (a script), a piece is never used (remove it), a large always-loaded piece is needed only sometimes (split it) | Change the structure, not a longer rule                                                        |
| Out of scope        | The cause is outside the harness                                                                                                                                             | A recommendation only                                                                          |
| Already handled     | An open issue or pull request covers it                                                                                                                                      | Listed with its number; not suggested again                                                    |

- **Placement order (review).** Take the first of these that can express the rule: a type or compiler option; a lint rule (built-in, then local in `scripts/eslint-local-rules.mjs` with its test), set at today's worst case when it is a limit; a script or test that `pnpm check` runs; a template or checklist; a line in `AGENTS.md` or a standards doc marked **(review)** with the reason no tool can check it; an ADR when it is a decision with a cost.
- **Cheapest adequate fix (review).** Delete or tighten before adding. A script before a longer prompt. Rarely needed detail out of `AGENTS.md`.
- **A ratchet is a limit that only goes down (review).** `maxE2eShare` in `scripts/pyramid.json` is measured, rounded up and written in the same change that migrates the tests; a later change may only lower it. This is the one limit set at today's value instead of the worst case above. `pnpm check:pyramid` fails when the share passes it, but it does not stop the limit being raised, so a raise is refused in review (`docs/test-standards.md`, "The pyramid").
- **Conflict is a finding (review).** Two rules for the same thing are fixed by keeping the one where the work is done and removing the other.
- **A budget is a check with a number (review).** `pnpm check:budgets` and `pnpm perf` hold the numbers (`scripts/check-budgets.mjs`, `scripts/perf.mjs`). A budget is raised only in a pull request that adds a line to `docs/adr/0013-performance-budgets.md` saying why and the new value; a check is never passed by an ignore.
- **Chromium for the browser runs (review).** `pnpm perf` and `pnpm test:e2e` run the Chromium of this project's Playwright version: once per machine, `pnpm exec playwright install chromium` (CI does it in its jobs). `CHROME_PATH` makes `pnpm perf` use another Chromium (`findChromePath` in `scripts/perf.mjs`, tested).
- **The changed-files check has a full-check fallback.** `pnpm check:changed` runs the full `pnpm check` when the base cannot be resolved or when a shared root changed (`scripts/check-changed.mjs`, tested); a new shared root is added there.
