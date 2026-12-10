import type { Metadata } from "next";
import {
  Urbanist,
  JetBrains_Mono,
  Cormorant_Garamond,
} from "next/font/google";
import "./globals.css";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-urbanist",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "beli·digicam — Katalog & Galeri Kamera Digital Klasik",
  description:
    "Telusuri kategori merek, rincian kelengkapan unit, spesifikasi teknis, dan arsip hasil foto asli tiap kamera digital klasik.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${urbanist.variable} ${jetbrainsMono.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen bg-[var(--obsidian)] font-sans text-[var(--highlight)] antialiased selection:bg-[var(--mist)] selection:text-[var(--obsidian)]">
        {children}
      </body>
    </html>
  );
}
