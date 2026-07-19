"use client";

import { useEffect, useState } from "react";

type ActionState = {
  title: string;
  description: string;
  disabled?: boolean;
  links?: { actions: { label: string; href: string }[] };
};

export default function LiveQuestion() {
  const [state, setState] = useState<ActionState | null>(null);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/actions/predict", { cache: "no-store" });
        const json = await res.json();
        if (alive) setState(json);
      } catch {
        /* retry on next tick */
      }
    };
    load();
    const t = setInterval(load, 5000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const actionUrl = `${origin}/api/actions/predict`;
  const dialTo = `https://dial.to/?action=${encodeURIComponent(
    `solana-action:${actionUrl}`
  )}&cluster=devnet`;

  if (!state) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 animate-pulse">
        <p className="text-slate-400">Loading the live round…</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
      <div className="flex items-center gap-2">
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full ${
            state.disabled ? "bg-amber-400" : "bg-emerald-400 animate-pulse"
          }`}
        />
        <h3 className="text-lg font-semibold text-white">{state.title}</h3>
      </div>
      <p className="text-sm text-slate-300 whitespace-pre-line">{state.description}</p>
      <div className="flex flex-wrap gap-3">
        {state.disabled ? (
          <span className="rounded-lg bg-amber-500/20 text-amber-300 px-4 py-2 text-sm font-medium">
            Locked — next round opens shortly
          </span>
        ) : (
          state.links?.actions.map((a) => (
            <a
              key={a.href}
              href={dialTo}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white px-4 py-2 text-sm font-semibold transition"
            >
              {a.label}
            </a>
          ))
        )}
      </div>
      <p className="text-xs text-slate-500">
        Buttons open this Blink in the dial.to inspector (devnet) — the same
        endpoint a wallet or feed unfurls natively.
      </p>
    </div>
  );
}
