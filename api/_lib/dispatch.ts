import { corsHeaders, json } from "./http";
import { handleExcuse, handleHere } from "./handlers";

export async function dispatch(req: Request): Promise<Response> {
  const path = new URL(req.url).pathname;
  const method = req.method.toUpperCase();
  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }
  if (path === "/api/here" && (method === "GET" || method === "POST")) {
    return handleHere(req);
  }
  if (path === "/api/excuse" && method === "POST") return handleExcuse(req);
  if (path === "/api/excuse") return json({ error: "method not allowed" }, 405);
  return json({ error: "not found" }, 404);
}
