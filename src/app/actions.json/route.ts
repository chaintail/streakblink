import { ACTIONS_CORS_HEADERS } from "@solana/actions";

export async function GET() {
  return Response.json(
    {
      rules: [
        { pathPattern: "/api/actions/**", apiPath: "/api/actions/**" },
      ],
    },
    { headers: ACTIONS_CORS_HEADERS }
  );
}

export async function OPTIONS() {
  return new Response(null, { headers: ACTIONS_CORS_HEADERS });
}
