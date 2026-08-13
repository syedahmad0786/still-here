import { handleHere } from "./_lib/handlers";
import { corsHeaders } from "./_lib/http";

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export function GET(req: Request) {
  return handleHere(req);
}

export function POST(req: Request) {
  return handleHere(req);
}
