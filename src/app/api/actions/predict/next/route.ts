import { ACTIONS_CORS_HEADERS, NextActionPostRequest } from "@solana/actions";
import { nowSec, optionLabel, roundFor } from "@/lib/replay";
import { getConnection, shortWallet } from "@/lib/chain";

// Action-chaining callback: the Blink client calls this after the prediction
// transaction is confirmed, passing the signature. We verify it landed on
// devnet and show the "locked in" completion card.
export async function OPTIONS() {
  return new Response(null, { headers: ACTIONS_CORS_HEADERS });
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const qid = Number(url.searchParams.get("qid"));
  const pick = url.searchParams.get("pick") ?? "?";

  let signature = "";
  let account = "";
  try {
    const body: NextActionPostRequest = await req.json();
    signature = body.signature ?? "";
    account = body.account ?? "";
  } catch {
    // fall through — we can still render a generic completion card
  }

  let confirmed = false;
  if (signature) {
    try {
      const conn = getConnection();
      const status = await conn.getSignatureStatuses([signature], {
        searchTransactionHistory: true,
      });
      confirmed = status.value[0] != null && status.value[0].err == null;
    } catch {
      confirmed = false;
    }
  }

  const round = roundFor(qid);
  const now = nowSec();
  const secsToReveal = Math.max(round.locksAt - now, 0);

  const payload = {
    type: "completed" as const,
    icon: `${origin}/api/icon`,
    title: confirmed
      ? "⚡ Prediction locked on-chain"
      : "⚡ Prediction submitted",
    label: "Locked",
    description:
      `${account ? shortWallet(account) + " picked " : "You picked "}` +
      `${optionLabel(round, pick)} for round #${qid}. ` +
      (confirmed
        ? `Devnet tx ${signature.slice(0, 8)}… confirmed. `
        : signature
          ? `Tx ${signature.slice(0, 8)}… submitted to devnet. `
          : "") +
      (secsToReveal > 0
        ? `Result in ${secsToReveal}s — `
        : `Result: ${round.outcomeLabel} — `) +
      `watch your streak at ${origin}/leaderboard`,
  };

  return Response.json(payload, { headers: ACTIONS_CORS_HEADERS });
}
