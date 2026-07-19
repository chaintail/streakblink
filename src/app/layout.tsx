import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StreakBlink — next-event streaks via Solana Blinks",
  description:
    "Predict the next match event straight from your social feed. Tap a Blink, sign on devnet, grow your on-chain streak. World Cup hackathon demo on a synthetic TxLINE-shaped fixture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0b0f1a] text-slate-200">
        {children}
      </body>
    </html>
  );
}
