import "./style.css";
import { animate, press } from "motion";
import { bindTilt, grainCss, reducedMotion } from "./studio";

const SID_KEY = "still-here:sid";
const HEARTBEAT_MS = 15_000;
const FALLBACK = [
  "the meeting ran long",
  "just waiting on a reply",
  "this counts as research",
  "the build is still running",
  "i already started, technically",
  "five more minutes",
  "my coffee isn't cool enough",
  "somebody has to keep the chair warm",
];

type HerePayload = { here?: number; excuses?: string[]; error?: string; ok?: boolean };

const countEl = document.querySelector<HTMLElement>("#count")!;
const trackEl = document.querySelector<HTMLElement>("#ticker-track")!;
const form = document.querySelector<HTMLFormElement>("#excuse-form")!;
const input = document.querySelector<HTMLInputElement>("#excuse")!;
const note = document.querySelector<HTMLElement>("#note")!;

let shown = -1;

function sessionId(): string {
  let id = localStorage.getItem(SID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SID_KEY, id);
  }
  return id;
}

function apiHeaders(): HeadersInit {
  return {
    "content-type": "application/json",
    "x-session-id": sessionId(),
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showCount(n: number): void {
  if (n === shown) return;
  countEl.textContent = String(n);
  countEl.classList.remove("is-changing");
  void countEl.offsetWidth;
  if (shown >= 0) countEl.classList.add("is-changing");
  shown = n;
}

function showTicker(excuses: string[]): void {
  const items = excuses.length ? excuses : FALLBACK;
  const loop = [...items, ...items];
  trackEl.innerHTML = loop.map((line) => `<span>${escapeHtml(line)}</span>`).join("");
}

function apply(data: HerePayload): void {
  const here = typeof data.here === "number" ? data.here : 1;
  const excuses = Array.isArray(data.excuses) ? data.excuses : FALLBACK;
  showCount(here);
  showTicker(excuses);
}

async function readPayload(res: Response): Promise<HerePayload> {
  return (await res.json()) as HerePayload;
}

async function heartbeat(): Promise<void> {
  try {
    const res = await fetch("/api/here", {
      method: "POST",
      headers: apiHeaders(),
      body: JSON.stringify({ id: sessionId() }),
    });
    if (!res.ok) return;
    apply(await readPayload(res));
  } catch {
    if (shown < 0) apply({ here: 1, excuses: FALLBACK });
  }
}

function messageFor(error: string | undefined): string {
  if (error === "empty") return "say it.";
  if (error === "too long") return "shorter.";
  if (error === "blocked") return "not that.";
  return "it didn't file.";
}

async function submitExcuse(text: string): Promise<void> {
  const res = await fetch("/api/excuse", {
    method: "POST",
    headers: apiHeaders(),
    body: JSON.stringify({ text }),
  });
  const data = await readPayload(res);
  if (!res.ok) {
    note.textContent = messageFor(data.error);
    return;
  }
  note.textContent = "";
  input.value = "";
  apply(data);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  void submitExcuse(input.value);
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") void heartbeat();
});

function mountGrain(opacity: number): void {
  const css = document.createElement("style");
  css.textContent = grainCss(opacity);
  document.head.append(css);
  const el = document.createElement("div");
  el.className = "studio-grain";
  el.setAttribute("aria-hidden", "true");
  document.body.append(el);
}

function mountStudio(): void {
  bindTilt(document.querySelector(".masthead"), 8, 14);
  mountGrain(0.13);
  if (reducedMotion()) return;
  const count = document.querySelector<HTMLElement>(".count");
  const head = document.querySelector<HTMLElement>(".masthead");
  if (head) void animate(head, { opacity: [0, 1], transform: ["translateY(-12px)", "translateY(0px)"] }, { duration: 0.7 });
  if (count) void animate(count, { opacity: [0, 1], transform: ["translateY(18px)", "translateY(0px)"] }, { duration: 0.8, delay: 0.12 });
  press(".classified button", (el) => {
    animate(el, { scale: 0.97 }, { duration: 0.1 });
    return () => animate(el, { scale: 1 }, { duration: 0.2 });
  });
}

mountStudio();
showTicker(FALLBACK);
void heartbeat();
setInterval(() => void heartbeat(), HEARTBEAT_MS);
