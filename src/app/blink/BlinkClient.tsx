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

const RPC = "https://api.devnet.solana.com";

function BlinkSurface({ actionUrl }: { actionUrl: string }) {
  const { adapter } = useBlinkSolanaWalletAdapter(RPC);
  const { blink, isLoading } = useBlink({ url: `solana-action:${actionUrl}` });

  if (isLoading || !blink) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-slate-400 animate-pulse">
        Loading the Blink…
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
}: {
  actionPath?: string;
}) {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const wallets = useMemo(() => [], []);

  if (!origin) return null;
  return (
    <ConnectionProvider endpoint={RPC}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="space-y-4">
            <div className="flex justify-end">
              <WalletMultiButton />
            </div>
            <BlinkSurface actionUrl={`${origin}${actionPath}`} />
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
