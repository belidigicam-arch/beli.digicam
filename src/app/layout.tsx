import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="id">
      <body className="min-h-screen bg-[var(--obsidian)] font-sans text-[var(--highlight)] antialiased selection:bg-[var(--mist)] selection:text-[var(--obsidian)]">
        {children}
      </body>
    </html>
  );
}
