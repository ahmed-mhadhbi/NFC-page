import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import brand from "@/config/brand.json";
import "./globals.css";

const sans = localFont({
  src: "../assets/fonts/manrope-latin.woff2",
  variable: "--font-studio",
  weight: "400 800",
  display: "swap",
});
const serif = localFont({
  src: "../assets/fonts/instrument-serif-italic.woff2",
  variable: "--font-editorial",
  style: "italic",
  display: "swap",
});
const mono = localFont({
  src: "../assets/fonts/ibm-plex-mono.woff2",
  variable: "--font-label",
  display: "swap",
});

const title = `${brand.name} — Creative Production Studio`;

export const metadata: Metadata = {
  metadataBase: new URL(brand.qrDestination),
  title,
  description: brand.metaDescription,
  alternates: { canonical: brand.qrDestination },
  openGraph: {
    title,
    description: brand.metaDescription,
    url: brand.qrDestination,
    siteName: brand.name,
    type: "website",
    images: [{ url: brand.media.socialImagePath, width: 1200, height: 630, alt: "DODO PROD · Imagination in motion" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: brand.metaDescription,
    images: [brand.media.socialImagePath],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: brand.theme.background,
};

const theme = {
  "--paper": brand.theme.background,
  "--ink": brand.theme.foreground,
  "--muted": brand.theme.muted,
  "--accent": brand.theme.accent,
  "--surface": brand.theme.surface,
} as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`} style={theme}>
      <body>
        {children}
      </body>
    </html>
  );
}
