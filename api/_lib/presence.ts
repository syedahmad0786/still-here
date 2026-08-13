export const SESSION_TTL_MS = 45_000;

export type Sessions = Map<string, number>;

export function pruneSessions(
  sessions: Sessions,
  now: number,
  ttl = SESSION_TTL_MS,
): void {
  for (const [id, seen] of sessions) {
    if (now - seen > ttl) sessions.delete(id);
  }
}

export function heartbeat(
  sessions: Sessions,
  id: string,
  now: number,
  ttl = SESSION_TTL_MS,
): number {
  pruneSessions(sessions, now, ttl);
  sessions.set(id, now);
  return sessions.size;
}

export function visibleCount(
  sessions: Sessions,
  requesterId: string | null,
  now: number,
  ttl = SESSION_TTL_MS,
): number {
  pruneSessions(sessions, now, ttl);
  if (requesterId && sessions.has(requesterId)) return sessions.size;
  return sessions.size + 1;
}
