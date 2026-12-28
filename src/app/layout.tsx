import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Saira } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Nav from "@/components/Nav";
import ScrollProgress from "@/components/ScrollProgress";
import Crosshair from "@/components/Crosshair";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Saira({ variable: "--font-display", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  title: { default: "Electronic Diplomacy | Connecting Possibilities", template: "%s | Electronic Diplomacy" },
  description:
    "Electronics for defense, safety, transport, healthcare, energy, marine and water: radar, drones, gas and fire detectors, power electronics, BMS, lighting and more.",
  icons: { icon: "/logo.svg" },
  // the site is already dark, so ask night-mode tools not to repaint it
  other: { "darkreader-lock": "true" },
};

export const viewport: Viewport = {
  themeColor: "#04070d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${display.variable}`}>
      <body>
        <SmoothScroll>
          <ScrollProgress />
          <Nav />
          {children}
        </SmoothScroll>
        <Crosshair />
      </body>
    </html>
  );
}
