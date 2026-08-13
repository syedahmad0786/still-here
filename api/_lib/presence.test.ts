import { describe, expect, it } from "vitest";
import { heartbeat, pruneSessions, visibleCount } from "./presence";

describe("presence", () => {
  it("counts only the current requester as 1", () => {
    const sessions = new Map<string, number>();
    expect(heartbeat(sessions, "aaaaaaa1", 1_000)).toBe(1);
  });

  it("counts two live sessions as 2", () => {
    const sessions = new Map<string, number>();
    heartbeat(sessions, "aaaaaaa1", 1_000);
    expect(heartbeat(sessions, "bbbbbbb2", 2_000)).toBe(2);
  });

  it("drops sessions after 45s", () => {
    const sessions = new Map<string, number>();
    heartbeat(sessions, "old-sess", 0);
    expect(heartbeat(sessions, "new-sess", 45_001)).toBe(1);
  });

  it("adds the current requester when they are not in the map", () => {
    const sessions = new Map<string, number>([["aaaaaaa1", 1_000]]);
    expect(visibleCount(sessions, null, 1_000)).toBe(2);
    expect(visibleCount(sessions, "aaaaaaa1", 1_000)).toBe(1);
  });

  it("prunes without touching a fresh id", () => {
    const sessions = new Map<string, number>([
      ["stale-id", 0],
      ["fresh-id", 10_000],
    ]);
    pruneSessions(sessions, 45_001);
    expect([...sessions.keys()]).toEqual(["fresh-id"]);
  });
});
