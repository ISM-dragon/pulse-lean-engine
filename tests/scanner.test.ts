import { describe, expect, it } from "vitest";
import { analyzeCode } from "../lib/scanner";

describe("analyzeCode", () => {
  it("يحدد فرص الضغط في JavaScript المطوّل", () => {
    const result = analyzeCode("// one\n// two\n// three\n// four\nvar x = null; if (x === null || x === undefined) {}", "javascript");
    expect(result.findings.map(f => f.id)).toEqual(expect.arrayContaining(["comments", "null", "var"]));
    expect(result.score).toBeLessThan(100);
    expect(result.estimatedSavings).toBeGreaterThan(0);
  });

  it("لا يخفض الدرجة لمقطع لا يطابق القواعد", () => {
    const result = analyzeCode("const greeting = `Hello ${name}`;", "typescript");
    expect(result.score).toBe(100);
    expect(result.findings).toHaveLength(0);
  });
});
