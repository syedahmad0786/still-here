const sessions = new Map();
const excuses = [
  "the meeting ran long",
  "just waiting on a reply",
  "this counts as research",
  "the build is still running",
  "i already started, technically",
  "five more minutes",
  "my coffee isn't cool enough",
  "somebody has to keep the chair warm",
];
const TTL = 45_000;
const banned = /\b(nazi|rape|suicide|kill yourself)\b/i;

function prune(now) {
  for (const [id, t] of sessions) if (now - t > TTL) sessions.delete(id);
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-session-id");
  res.setHeader("Cache-Control", "no-store");
}

function sid(req) {
  const h = req.headers["x-session-id"];
  if (typeof h === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(h)) return h;
  return null;
}

export default function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  const now = Date.now();
  prune(now);
  const id = sid(req);
  if (id) sessions.set(id, now);
  res.status(200).json({ here: Math.max(1, sessions.size), excuses: excuses.slice(0, 40) });
}
