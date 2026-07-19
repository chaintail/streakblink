// Populate your devnet board with simulated fans: generates K ephemeral
// wallets, funds them from a funder keypair, and has each one tap the Blink
// with a random pick for N rounds. Picks are random (~50% accuracy), so
// streaks emerge naturally — nothing is oracle-fed.
// Usage: node scripts/simulate-fans.mjs <base> <funder.json> [wallets=3] [rounds=6]
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { readFileSync } from "fs";

const base = process.argv[2] ?? "http://localhost:58960";
const funder = Keypair.fromSecretKey(
  new Uint8Array(JSON.parse(readFileSync(process.argv[3], "utf8")))
);
const K = Number(process.argv[4] ?? 3);
const N = Number(process.argv[5] ?? 6);

const conn = new Connection(
  process.env.RPC_URL ?? "https://api.devnet.solana.com",
  "confirmed"
);

const fans = Array.from({ length: K }, () => Keypair.generate());
console.log("funding", K, "fan wallets from", funder.publicKey.toBase58());
for (const f of fans) {
  const tx = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: funder.publicKey,
      toPubkey: f.publicKey,
      lamports: 0.01 * LAMPORTS_PER_SOL,
    })
  );
  const sig = await conn.sendTransaction(tx, [funder]);
  await conn.confirmTransaction(sig, "confirmed");
  console.log("  fan", f.publicKey.toBase58(), "funded");
}

let seenQids = new Set();
while (seenQids.size < N) {
  const get = await (await fetch(`${base}/api/actions/predict`)).json();
  const m = /Round #(\d+)/.exec(get.description ?? "");
  const qid = m ? Number(m[1]) : NaN;
  if (get.disabled || !get.links?.actions?.length || seenQids.has(qid)) {
    await new Promise((r) => setTimeout(r, 4000));
    continue;
  }
  seenQids.add(qid);
  console.log(`round #${qid}: ${get.title}`);
  for (const f of fans) {
    if (Math.random() < 0.15) continue; // some fans sit a round out
    const opt =
      get.links.actions[Math.floor(Math.random() * get.links.actions.length)];
    try {
      const post = await (
        await fetch(opt.href, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ account: f.publicKey.toBase58() }),
        })
      ).json();
      if (!post.transaction) throw new Error(post.message ?? "no tx");
      const tx = Transaction.from(Buffer.from(post.transaction, "base64"));
      tx.sign(f);
      const sig = await conn.sendRawTransaction(tx.serialize());
      console.log("  ", f.publicKey.toBase58().slice(0, 4), "→", opt.label, sig.slice(0, 8));
    } catch (e) {
      console.log("  ", f.publicKey.toBase58().slice(0, 4), "skip:", e.message);
    }
  }
  await new Promise((r) => setTimeout(r, 5000));
}
console.log("done —", seenQids.size, "rounds played");
