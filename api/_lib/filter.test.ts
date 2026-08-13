import { describe, expect, it } from "vitest";
import { filterExcuse, normalizeExcuse } from "./filter";

describe("filterExcuse", () => {
  it("rejects empty and whitespace", () => {
    expect(filterExcuse("")).toEqual({ ok: false, error: "empty" });
    expect(filterExcuse("   ")).toEqual({ ok: false, error: "empty" });
    expect(filterExcuse(null)).toEqual({ ok: false, error: "empty" });
  });

  it("strips HTML and keeps the line", () => {
    expect(filterExcuse("<b>the build is still running</b>")).toEqual({
      ok: true,
      text: "the build is still running",
    });
  });

  it("rejects more than 120 characters", () => {
    expect(filterExcuse("x".repeat(121))).toEqual({ ok: false, error: "too long" });
  });

  it("blocks slurs and spam", () => {
    expect(filterExcuse("what a retard")).toEqual({ ok: false, error: "blocked" });
    expect(filterExcuse("buy followers now")).toEqual({ ok: false, error: "blocked" });
    expect(filterExcuse("see https://spam.test")).toEqual({ ok: false, error: "blocked" });
  });

  it("accepts a plain excuse", () => {
    expect(filterExcuse("  five more minutes  ")).toEqual({
      ok: true,
      text: "five more minutes",
    });
  });
});

describe("normalizeExcuse", () => {
  it("collapses leftover tags to spaces", () => {
    expect(normalizeExcuse("wait <script>alert(1)</script> here")).toBe("wait alert(1) here");
  });
});
