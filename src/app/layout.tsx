import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Required for URL-based metadata fields (e.g. openGraph.images) that use a
// relative path to resolve to a fully-qualified absolute URL in the actual
// <meta> tags — social crawlers (Twitter/X, etc.) need an absolute image
// URL, and Next.js throws a build error on a relative path here without
// this set. Falls back to the Vercel-provided preview/deploy URL so preview
// deployments still get correct absolute OG URLs.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://streakblink.vercel.app");

const HOME_TITLE = "StreakBlink — next-event streaks via Solana Blinks";
const HOME_DESCRIPTION =
  "Predict the next match event straight from your social feed. Tap a Blink, sign on devnet, grow your on-chain streak. World Cup hackathon demo on a synthetic TxLINE-shaped fixture.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/og/home.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/og/home.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#060907",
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
      <body className="min-h-full">
        <div className="pitch-bg flex min-h-screen flex-col">
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
