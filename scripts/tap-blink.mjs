// Simulates what a Blink client (dial.to / wallet) does: GET the action,
// POST the chosen option, sign the returned tx, send to devnet, call the
// next-action callback. Usage: node tap-blink.mjs <base> <keypair.json> [choiceIndex]
import { Connection, Keypair, Transaction } from "@solana/web3.js";
import { readFileSync } from "fs";

const base = process.argv[2] ?? "http://localhost:58960";
const kpPath = process.argv[3];
const choiceIdx = Number(process.argv[4] ?? 0);

const kp = Keypair.fromSecretKey(
  new Uint8Array(JSON.parse(readFileSync(kpPath, "utf8")))
);
console.log("wallet:", kp.publicKey.toBase58());

const get = await (await fetch(`${base}/api/actions/predict`)).json();
console.log("TITLE:", get.title);
console.log("DESC :", get.description.split("\n").slice(-1)[0]);
if (get.disabled) {
  console.log("Round locked — wait for next round");
  process.exit(2);
}
const action = get.links.actions[Math.min(choiceIdx, get.links.actions.length - 1)];
console.log("TAP  :", action.label, "→", action.href);

const post = await (
  await fetch(action.href, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ account: kp.publicKey.toBase58() }),
  })
).json();
if (!post.transaction) {
  console.error("POST error:", post);
  process.exit(1);
}
console.log("MSG  :", post.message);

const tx = Transaction.from(Buffer.from(post.transaction, "base64"));
tx.sign(kp);
const conn = new Connection(process.env.RPC_URL ?? "https://api.devnet.solana.com", "confirmed");
const sig = await conn.sendRawTransaction(tx.serialize());
console.log("SIG  :", sig);
await conn.confirmTransaction(sig, "confirmed");
console.log("CONFIRMED on devnet");

const nextHref = post.links?.next?.href;
if (nextHref) {
  const next = await (
    await fetch(nextHref, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ signature: sig, account: kp.publicKey.toBase58() }),
    })
  ).json();
  console.log("NEXT :", next.title, "—", next.description);
}
