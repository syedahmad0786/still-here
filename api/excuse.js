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
const banned = /\b(nazi|rape|suicide|kill yourself)\b/i;

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-session-id");
  res.setHeader("Cache-Control", "no-store");
}

export default function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "method not allowed" });
    return;
  }
  const body =
    req.body && typeof req.body === "object"
      ? req.body
      : typeof req.body === "string"
        ? JSON.parse(req.body || "{}")
        : {};
  const text = String(body.text || "")
    .trim()
    .slice(0, 120)
    .replace(/<[^>]*>/g, "");
  if (!text) {
    res.status(400).json({ error: "empty" });
    return;
  }
  if (banned.test(text)) {
    res.status(400).json({ error: "nope" });
    return;
  }
  excuses.unshift(text);
  if (excuses.length > 40) excuses.pop();
  res.status(200).json({ ok: true, here: Math.max(1, sessions.size), excuses: excuses.slice(0, 40) });
}
