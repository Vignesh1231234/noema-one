import type { Metadata, Viewport } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import type { ReactNode } from "react";
import ChapterNav from "@/components/chrome/ChapterNav";
import StickyOrderBar from "@/components/chrome/StickyOrderBar";
import TopChrome from "@/components/chrome/TopChrome";
import Preloader from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
import AudioEngine from "@/components/system/AudioEngine";
import Cursor from "@/components/system/Cursor";
import KonamiListener from "@/components/system/KonamiListener";
import MarqueeBand from "@/components/system/MarqueeBand";
import StudioSceneLazy from "@/components/studio/StudioSceneLazy";
import "./globals.css";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const title = "NOEMA ONE — Every detail is a decision.";
const description =
  "A flagship considered down to the millimetre. Explore NOEMA ONE through one continuous journey — from the studio to the silicon.";

export const metadata: Metadata = {
  metadataBase: new URL("https://noema.example"),
  title,
  description,
  applicationName: "NOEMA ONE",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NOEMA",
  },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "NOEMA",
    title,
    description,
    url: "/",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "NOEMA ONE — Every detail is a decision.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#060608",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="bg-ink font-sans text-paper antialiased">
        <a
          href="#chapter-00"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-sm focus:bg-champagne focus:px-3 focus:py-2 focus:text-[11px] focus:uppercase focus:tracking-widest focus:text-ink"
        >
          Skip to content
        </a>

        <Preloader />
        <SmoothScroll />
        <AudioEngine />
        <KonamiListener />
        <Cursor />
        <MarqueeBand />
        <StudioSceneLazy />
        <TopChrome />

        <main id="main-content">{children}</main>

        <ChapterNav />
        <StickyOrderBar />
      </body>
    </html>
  );
}
