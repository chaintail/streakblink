// Server-side JSON-RPC proxy for the LIVE wcfinal mainnet market. The
// wallet-adapter's ConnectionProvider runs in the browser, so it can never
// be pointed directly at a keyed RPC endpoint (MAINNET_RPC_URL, which may
// carry a provider API key) without leaking that key into the client
// bundle. This route relays a small allowlisted set of read/write RPC
// methods to the real endpoint, key attached server-side only.
const ALLOWED_METHODS = new Set([
  "getLatestBlockhash",
  "sendTransaction",
  "getSignatureStatuses",
  "simulateTransaction",
  "getMinimumBalanceForRentExemption",
  "getAccountInfo",
  "getFeeForMessage",
  // Added live 2026-07-19 ~17:15 ET: real mobile-wallet "Signing failed"
  // reports on /final -- these are the other read-only calls a
  // wallet-adapter confirm/connect flow commonly makes (blockheight-based
  // confirm strategy, cluster/version checks on connect). All read-only,
  // additive, zero risk to allowlist.
  "getBlockHeight",
  "getEpochInfo",
  "getVersion",
  "getGenesisHash",
  "getSlot",
]);

export async function POST(req: Request) {
  const upstream =
    process.env.MAINNET_RPC_URL ?? "https://api.mainnet-beta.solana.com";

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const calls = Array.isArray(body) ? body : [body];
  for (const call of calls) {
    const method = (call as { method?: string })?.method;
    if (!method || !ALLOWED_METHODS.has(method)) {
      return Response.json(
        { error: `method not allowed: ${method}` },
        { status: 403 }
      );
    }
  }

  const res = await fetch(upstream, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const text = await res.text();
  return new Response(text, {
    status: res.status,
    headers: { "Content-Type": "application/json" },
  });
}
