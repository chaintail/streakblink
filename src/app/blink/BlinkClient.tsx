"use client";

import "@dialectlabs/blinks/index.css";
import "@solana/wallet-adapter-react-ui/styles.css";
import { useEffect, useMemo, useState } from "react";
import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import {
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";
import { Blink, useBlink } from "@dialectlabs/blinks";
import { useBlinkSolanaWalletAdapter } from "@dialectlabs/blinks/hooks/solana";

const DEVNET_RPC = "https://api.devnet.solana.com";

function BlinkSurface({
  actionUrl,
  rpc,
}: {
  actionUrl: string;
  rpc: string;
}) {
  const { adapter } = useBlinkSolanaWalletAdapter(rpc);
  const { blink, isLoading } = useBlink({ url: `solana-action:${actionUrl}` });

  if (isLoading || !blink) {
    return (
      <div className="animate-pulse rounded-2xl border border-white/10 bg-raise p-8">
        <div className="h-4 w-40 rounded bg-white/10" />
        <div className="mt-4 h-24 rounded-xl bg-white/10" />
        <div className="mt-4 h-10 rounded-lg bg-white/10" />
      </div>
    );
  }
  return (
    <Blink
      blink={blink}
      adapter={adapter}
      securityLevel="all"
      stylePreset="x-dark"
    />
  );
}

export default function BlinkClient({
  actionPath = "/api/actions/predict",
  rpcUrl,
}: {
  actionPath?: string;
  // Cluster the wallet adapter connects to when signing/submitting. Defaults
  // to devnet (unchanged demo-game behavior); the LIVE Final page passes a
  // mainnet endpoint here when FINAL_CLUSTER=mainnet, so the wallet submits
  // to the same cluster the server built the transaction's blockhash on.
  rpcUrl?: string;
}) {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const wallets = useMemo(() => [], []);
  const rpc = rpcUrl ?? DEVNET_RPC;

  if (!origin) return null;
  return (
    <ConnectionProvider endpoint={rpc}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="space-y-4">
            <div className="flex justify-end [&_button]:!rounded-xl">
              <WalletMultiButton />
            </div>
            <BlinkSurface actionUrl={`${origin}${actionPath}`} rpc={rpc} />
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
