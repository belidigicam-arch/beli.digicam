import Link from "next/link";
import { NameplateLogo } from "./NameplateLogo";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[var(--obsidian)] text-[var(--mist)]">
      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Col 1: Logo + Curator Note */}
          <div className="md:col-span-5">
            <NameplateLogo size="sm" />
            <p className="mt-4 max-w-[360px] text-[13px] leading-relaxed text-[var(--mist)]">
              Katalog referensi kamera digital klasik dengan uji fungsi
              menyeluruh, catatan kondisi transparan, dan arsip hasil foto asli
              dari tiap unit.
            </p>
          </div>

          {/* Col 2: Navigasi Cepat */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--concrete)]">
              Navigasi Cepat
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px]">
              <li>
                <Link
                  href="/"
                  className="text-[var(--mist)] transition-colors hover:text-[var(--highlight)]"
                >
                  Katalog
                </Link>
              </li>
              <li>
                <Link
                  href="/gallery"
                  className="text-[var(--mist)] transition-colors hover:text-[var(--highlight)]"
                >
                  Galeri
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="text-[var(--mist)] transition-colors hover:text-[var(--highlight)]"
                >
                  Pencarian
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-[var(--mist)] transition-colors hover:text-[var(--highlight)]"
                >
                  Kontak
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Kontak & Sosial */}
          <div className="md:col-span-4">
            <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--concrete)]">
              Kontak &amp; Sosial
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-[13px]">
              <li>
                <a
                  href="https://www.instagram.com/beli.digicam/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--mist)] transition-colors hover:text-[var(--highlight)]"
                >
                  Instagram @beli.digicam
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/6285139515167"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--mist)] transition-colors hover:text-[var(--highlight)]"
                >
                  WhatsApp 085139515167
                </a>
              </li>
              <li>
                <a
                  href="mailto:beli.digicam@gmail.com"
                  className="text-[var(--mist)] transition-colors hover:text-[var(--highlight)]"
                >
                  beli.digicam@gmail.com
                </a>
              </li>
              <li className="font-mono text-[12px] text-[var(--concrete)]">
                Senin – Sabtu · 10:00 – 19:00 WIB
              </li>
            </ul>
          </div>
        </div>

        {/* Hairline Bottom Bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-[12px] text-[var(--concrete)] sm:flex-row sm:items-center">
          <p>beli·digicam — Katalog Kamera Digital Klasik</p>
          <p>Referensi spesifikasi, kelengkapan, dan arsip foto asli.</p>
        </div>
      </div>
    </footer>
  );
}
