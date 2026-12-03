import { describe, expect, it } from "vitest";
import {
  getCeilingShare,
  checkPyramid,
  computeE2eShare,
  countPlaywrightCases,
  countVitestCases,
  readLimits,
} from "./check-pyramid.mjs";

describe("computeE2eShare()", () => {
  it("is the e2e cases out of all the cases of the pyramid", () => {
    expect(computeE2eShare({ unit: 95, e2e: 5 })).toBe(0.05);
  });
});

describe("getCeilingShare()", () => {
  it("rounds a share up, so the share measured today is always allowed", () => {
    expect(getCeilingShare({ e2e: 38, total: 363 })).toBe(0.105);
  });

  it("keeps a share that already has three decimals", () => {
    expect(getCeilingShare({ e2e: 5, total: 100 })).toBe(0.05);
  });
});

describe("countPlaywrightCases()", () => {
  it("counts every test of every spec, in nested suites, once per project", () => {
    const report = {
      suites: [
        {
          specs: [{ tests: [{}, {}] }],
          suites: [{ specs: [{ tests: [{}] }] }],
        },
        { specs: [{ tests: [{}, {}, {}] }] },
      ],
    };
    expect(countPlaywrightCases(report)).toBe(6);
  });
});

describe("countVitestCases()", () => {
  it("reads the total of the JSON report of a run", () => {
    expect(countVitestCases({ numTotalTests: 7 })).toBe(7);
  });
});

describe("readLimits()", () => {
  it("reads the goal and the limit of scripts/pyramid.json", () => {
    expect(readLimits('{"goalE2eShare":0.05,"maxE2eShare":0.105}')).toEqual({
      goalE2eShare: 0.05,
      maxE2eShare: 0.105,
    });
  });

  it("refuses a share with four decimals, since the ratchet is written to the thousandth", () => {
    expect(() => readLimits('{"goalE2eShare":0.05,"maxE2eShare":0.1055}')).toThrow(/maxE2eShare/);
  });

  it("refuses a file without the goal", () => {
    expect(() => readLimits('{"maxE2eShare":0.105}')).toThrow(/goalE2eShare/);
  });
});

describe("checkPyramid()", () => {
  it("passes with nothing to say when the e2e share is exactly at the limit and the goal", () => {
    const result = checkPyramid({ unit: 95, e2e: 5, limits: { goalE2eShare: 0.05, maxE2eShare: 0.05 } });
    expect(result).toEqual({ ok: true, share: 0.05, messages: [] });
  });

  it("fails and also notes the goal when the e2e share is above the limit", () => {
    const result = checkPyramid({ unit: 89, e2e: 11, limits: { goalE2eShare: 0.05, maxE2eShare: 0.1 } });
    expect(result.ok).toBe(false);
    expect(result.messages).toEqual([expect.stringContaining("FAIL:"), expect.stringContaining("NOTICE:")]);
  });

  it("passes and only notes the goal when the share is between the goal and the limit", () => {
    const result = checkPyramid({ unit: 90, e2e: 10, limits: { goalE2eShare: 0.05, maxE2eShare: 0.2 } });
    expect(result.ok).toBe(true);
    expect(result.messages).toEqual([expect.stringContaining("NOTICE: e2e is 10.0%; the goal is 5.0%.")]);
  });
});
