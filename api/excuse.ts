import { handleExcuse } from "./_lib/handlers";
import { corsHeaders, json } from "./_lib/http";

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export function GET() {
  return json({ error: "method not allowed" }, 405);
}

export function POST(req: Request) {
  return handleExcuse(req);
}
