import { filterExcuse } from "./filter";
import { json } from "./http";
import { heartbeat, visibleCount } from "./presence";
import { addExcuse, getStore, type Store } from "./store";

const ID = /^[A-Za-z0-9_-]{8,64}$/;

export function readSessionId(req: Request): string | null {
  const header = req.headers.get("x-session-id")?.trim();
  if (header && ID.test(header)) return header;
  const cookie = cookieValue(req.headers.get("cookie"), "sid");
  if (cookie && ID.test(cookie)) return cookie;
  return null;
}

function cookieValue(header: string | null, name: string): string | null {
  if (!header) return null;
  const prefix = `${name}=`;
  const row = header.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  return row ? decodeURIComponent(row.slice(prefix.length)) : null;
}

export async function resolveSessionId(req: Request): Promise<string | null> {
  const known = readSessionId(req);
  if (known) return known;
  return idFromBody(req);
}

async function idFromBody(req: Request): Promise<string | null> {
  if (req.method !== "POST") return null;
  try {
    const data = (await req.clone().json()) as { id?: unknown };
    if (typeof data.id === "string" && ID.test(data.id.trim())) return data.id.trim();
  } catch {
    return null;
  }
  return null;
}

function countHere(store: Store, id: string | null, now: number): number {
  if (id) return heartbeat(store.sessions, id, now);
  return visibleCount(store.sessions, null, now);
}

export async function handleHere(req: Request, store: Store = getStore()): Promise<Response> {
  const id = await resolveSessionId(req);
  const here = countHere(store, id, Date.now());
  return json({ here, excuses: store.excuses });
}

export async function handleExcuse(req: Request, store: Store = getStore()): Promise<Response> {
  const id = await resolveSessionId(req);
  const payload = await readJson(req);
  const result = filterExcuse(payload?.text);
  if (!result.ok) return json({ error: result.error }, 400);
  addExcuse(store, result.text);
  return json({ ok: true, here: countHere(store, id, Date.now()), excuses: store.excuses });
}

async function readJson(req: Request): Promise<{ text?: unknown } | null> {
  try {
    return (await req.json()) as { text?: unknown };
  } catch {
    return null;
  }
}
