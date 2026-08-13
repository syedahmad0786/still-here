export const MAX_EXCUSE_LENGTH = 120;

const SLURS = [
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "kike",
  "spic",
  "chink",
  "tranny",
  "wetback",
];

const SPAM = [
  "viagra",
  "cialis",
  "crypto airdrop",
  "buy followers",
  "click here",
  "free bitcoin",
  "weight loss miracle",
];

export type FilterError = "empty" | "too long" | "blocked";
export type FilterResult = { ok: true; text: string } | { ok: false; error: FilterError };

export function stripHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/&lt;/gi, " ")
    .replace(/&gt;/gi, " ")
    .replace(/[<>]/g, " ");
}

export function normalizeExcuse(input: string): string {
  return stripHtml(input).replace(/\s+/g, " ").trim();
}

function hasUrl(text: string): boolean {
  return /https?:\/\//i.test(text) || /\bwww\./i.test(text);
}

function hasTerm(text: string, terms: string[]): boolean {
  const lower = text.toLowerCase();
  return terms.some((term) => lower.includes(term));
}

export function filterExcuse(raw: unknown): FilterResult {
  if (typeof raw !== "string") return { ok: false, error: "empty" };
  const text = normalizeExcuse(raw);
  if (!text) return { ok: false, error: "empty" };
  if (text.length > MAX_EXCUSE_LENGTH) return { ok: false, error: "too long" };
  if (hasUrl(text) || hasTerm(text, SLURS) || hasTerm(text, SPAM)) {
    return { ok: false, error: "blocked" };
  }
  return { ok: true, text };
}
