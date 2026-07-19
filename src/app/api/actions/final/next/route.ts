import { ACTIONS_CORS_HEADERS, NextActionPostRequest } from "@solana/actions";
import { FINAL_CLUSTER, getFinalConnection, shortWallet } from "@/lib/chain";
import { AWAY, HOME } from "@/lib/livematch";

export async function OPTIONS() {
  return new Response(null, { headers: ACTIONS_CORS_HEADERS });
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const goalN = Number(url.searchParams.get("goal"));
  const pick = url.searchParams.get("pick") ?? "?";
  const teamName = pick === HOME.code ? HOME.name : pick === AWAY.code ? AWAY.name : pick;

  let signature = "";
  let account = "";
  try {
    const body: NextActionPostRequest = await req.json();
    signature = body.signature ?? "";
    account = body.account ?? "";
  } catch {
    /* generic card */
  }

  let confirmed = false;
  if (signature) {
    try {
      const status = await getFinalConnection().getSignatureStatuses([signature], {
        searchTransactionHistory: true,
      });
      confirmed = status.value[0] != null && status.value[0].err == null;
    } catch {
      confirmed = false;
    }
  }

  const payload = {
    type: "completed" as const,
    icon: `${origin}/api/icon?mode=final`,
    title: "🏆 LIVE pick locked on-chain",
    label: "Locked",
    description:
      `${account ? shortWallet(account) + " picked" : "You picked"} ${teamName} ` +
      `to score goal #${goalN} of the World Cup Final. ` +
      (confirmed
        ? `${FINAL_CLUSTER === "mainnet" ? "Mainnet" : "Devnet"} tx ${signature.slice(0, 8)}… confirmed. `
        : signature
          ? `Tx ${signature.slice(0, 8)}… submitted. `
          : "") +
      `Resolves when the real goal lands on the TxLINE feed (~60s delay) — watch ${origin}/final`,
  };

  return Response.json(payload, { headers: ACTIONS_CORS_HEADERS });
}
