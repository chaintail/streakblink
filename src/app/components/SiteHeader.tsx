"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

const LINKS = [
  { href: "/", label: "Now" },
  { href: "/final", label: "The Final" },
  { href: "/live", label: "Odds" },
  { href: "/leaderboard", label: "Board" },
  { href: "/blink", label: "Blink" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-4 px-5">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-chalk"
          aria-label="StreakBlink home"
        >
          <span className="grid h-7 w-7 place-items-center rounded-md bg-volt text-ink">
            <Icon name="bolt" size={16} strokeWidth={2.2} />
          </span>
          <span className="text-sm font-extrabold uppercase tracking-[0.22em]">
            StreakBlink
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="-mb-px flex flex-1 items-center gap-1 overflow-x-auto"
        >
          {LINKS.map((l) => {
            const active =
              l.href === "/"
                ? pathname === "/"
                : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`relative whitespace-nowrap px-3 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  active ? "text-volt" : "text-mute hover:text-chalk"
                }`}
              >
                {l.label}
                <span
                  className={`absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-volt transition-opacity ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mute sm:flex">
          <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-volt" />
          Devnet
        </span>
      </div>
    </header>
  );
}
