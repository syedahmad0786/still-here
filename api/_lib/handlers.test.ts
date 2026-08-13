import { describe, expect, it } from "vitest";
import { handleExcuse, handleHere } from "./handlers";
import { SEED_EXCUSES } from "./seed";
import { createStore } from "./store";

function hereReq(method: string, id?: string): Request {
  const headers = new Headers({ "content-type": "application/json" });
  if (id) headers.set("x-session-id", id);
  const body = method === "POST" ? JSON.stringify({ id }) : undefined;
  return new Request("http://localhost/api/here", { method, headers, body });
}

describe("handleHere", () => {
  it("is honestly 1 for a single heartbeat", async () => {
    const store = createStore();
    const res = await handleHere(hereReq("POST", "session01"), store);
    const data = (await res.json()) as { here: number; excuses: string[] };
    expect(data.here).toBe(1);
    expect(data.excuses).toEqual(SEED_EXCUSES);
  });

  it("GET without a session still counts the requester", async () => {
    const store = createStore();
    const res = await handleHere(hereReq("GET"), store);
    const data = (await res.json()) as { here: number };
    expect(data.here).toBe(1);
  });

  it("GET also works after a POST", async () => {
    const store = createStore();
    await handleHere(hereReq("POST", "session01"), store);
    const res = await handleHere(hereReq("GET", "session01"), store);
    const data = (await res.json()) as { here: number };
    expect(data.here).toBe(1);
  });
});

describe("handleExcuse", () => {
  it("rejects empty copy", async () => {
    const store = createStore();
    const res = await handleExcuse(
      new Request("http://localhost/api/excuse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: "  " }),
      }),
      store,
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "empty" });
  });

  it("prepends a valid excuse", async () => {
    const store = createStore();
    const res = await handleExcuse(
      new Request("http://localhost/api/excuse", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-session-id": "session01",
        },
        body: JSON.stringify({ text: "the printer jammed" }),
      }),
      store,
    );
    const data = (await res.json()) as { ok: boolean; here: number; excuses: string[] };
    expect(data.ok).toBe(true);
    expect(data.here).toBe(1);
    expect(data.excuses[0]).toBe("the printer jammed");
  });
});
