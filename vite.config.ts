import { defineConfig, type Connect, type Plugin } from "vite";
import { dispatch } from "./api/_lib/dispatch";

function stillHereApi(): Plugin {
  const mount = (server: { middlewares: Connect.Server }) => {
    server.middlewares.use((req, res, next) => {
      void pipeApi(req, res, next);
    });
  };
  return {
    name: "still-here-api",
    configureServer: mount,
    configurePreviewServer: mount,
  };
}

async function pipeApi(
  req: Connect.IncomingMessage,
  res: Connect.ServerResponse,
  next: Connect.NextFunction,
): Promise<void> {
  const path = (req.url ?? "").split("?")[0];
  if (path !== "/api/here" && path !== "/api/excuse") {
    next();
    return;
  }
  const raw = await readRaw(req);
  const request = toRequest(req, raw);
  const response = await dispatch(request);
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(Buffer.from(await response.arrayBuffer()));
}

function toRequest(req: Connect.IncomingMessage, raw: Buffer): Request {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === "string") headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(", "));
  }
  const method = (req.method ?? "GET").toUpperCase();
  const skipBody = method === "GET" || method === "HEAD" || method === "OPTIONS";
  return new Request(`http://127.0.0.1${req.url}`, {
    method,
    headers,
    body: skipBody ? undefined : raw,
  });
}

function readRaw(req: Connect.IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer | string) => {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export default defineConfig({
  base: "./",
  plugins: [stillHereApi()],
});
