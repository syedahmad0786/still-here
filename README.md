# Still Here

A giant live number of people currently on this page, and a ticker of anonymous excuses. Quiet accusation. A waiting room clock.

Repo: https://github.com/syedahmad0786/still-here

## Run locally

```bash
npm install
npm run dev
```

The Vite server mounts `/api/here` and `/api/excuse` so the counter works without `vercel dev`.

## How it counts

Every 15 seconds the page heartbeats `POST /api/here` with a session id. Sessions expire after 45 seconds. There is no fake crowd: if you are the only visitor, the number is 1.

## API

- `GET` / `POST` `/api/here` → `{ here: number, excuses: string[] }`
- `POST` `/api/excuse` `{ text }` → same payload, or `{ error }` if empty, too long (>120), or blocked

Presence and excuses live in memory on the serverless instance.

MIT.
