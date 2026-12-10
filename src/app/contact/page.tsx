import { MessageCircle, Mail, Clock, ExternalLink } from "lucide-react";
import { verifyAdminSession } from "@/lib/security/validation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FolderBreadcrumb } from "@/components/FolderBreadcrumb";
import { ContactInquiryBox } from "@/components/ContactInquiryBox";

export const dynamic = "force-dynamic";

interface ContactPageProps {
  searchParams: Promise<{ model?: string }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams;
  const preselectedModel =
    typeof params?.model === "string" && params.model.trim()
      ? params.model.trim().slice(0, 120)
      : undefined;

  const auth = await verifyAdminSession();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--obsidian)]">
      <Navbar initialUser={auth.user} />

      <main className="flex-1">
        {/* Dark Concrete Header Strip */}
        <section className="hero-dark-surface relative overflow-hidden border-b border-white/10">
          <div
            className="noise pointer-events-none absolute inset-0"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-[1200px] px-5 pt-6 pb-10 sm:px-6 lg:px-8 lg:pb-12">
            <FolderBreadcrumb
              tone="dark"
              segments={[
                { label: "Beranda", href: "/" },
                { label: "Kontak", active: true },
              ]}
            />

            <h1 className="mt-6 font-display text-[42px] font-medium leading-[1.06] tracking-[-0.02em] text-[var(--highlight)] sm:text-[52px]">
              Hubungi Kami
            </h1>
            <p className="mt-2.5 max-w-[560px] text-[15px] leading-[1.6] text-[var(--mist)]">
              Konsultasikan ketersediaan unit, permintaan foto detail bodi, atau
              pertanyaan seputar kamera digital klasik bersama kurator{" "}
              <span className="font-medium text-[var(--highlight)]">
                beli·digicam
              </span>
              .
            </p>
          </div>
        </section>

        {/* Contact Channels + Pre-filled Inquiry Box on Morning Mist */}
        <section className="band-mist py-10 sm:py-12">
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <a
                href="https://wa.me/6285139515167"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-light group flex flex-col justify-between rounded-[16px] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white"
              >
                <div className="flex items-center justify-between">
                  <MessageCircle
                    className="h-5 w-5 text-[var(--obsidian)]"
                    strokeWidth={1.6}
                  />
                  <ExternalLink className="h-4 w-4 text-[var(--charcoal)] transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--charcoal)]">
                    WhatsApp
                  </p>
                  <p className="mt-1 text-[17px] font-semibold text-[var(--obsidian)]">
                    085139515167
                  </p>
                  <p className="mt-1 text-[12px] text-[var(--charcoal)]">
                    Respons cepat untuk cek stok &amp; video kondisi unit
                  </p>
                </div>
              </a>

              <a
                href="https://www.instagram.com/beli.digicam/"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-light group flex flex-col justify-between rounded-[16px] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white"
              >
                <div className="flex items-center justify-between">
                  <svg
                    className="h-5 w-5 text-[var(--obsidian)]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <ExternalLink className="h-4 w-4 text-[var(--charcoal)] transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--charcoal)]">
                    Instagram
                  </p>
                  <p className="mt-1 text-[17px] font-semibold text-[var(--obsidian)]">
                    @beli.digicam
                  </p>
                  <p className="mt-1 text-[12px] text-[var(--charcoal)]">
                    Arsip rilisan unit &amp; hasil foto kamera harian
                  </p>
                </div>
              </a>

              <a
                href="mailto:beli.digicam@gmail.com"
                className="glass-light group flex flex-col justify-between rounded-[16px] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white"
              >
                <div className="flex items-center justify-between">
                  <Mail
                    className="h-5 w-5 text-[var(--obsidian)]"
                    strokeWidth={1.6}
                  />
                  <ExternalLink className="h-4 w-4 text-[var(--charcoal)] transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--charcoal)]">
                    Email
                  </p>
                  <p className="mt-1 text-[17px] font-semibold text-[var(--obsidian)]">
                    beli.digicam@gmail.com
                  </p>
                  <p className="mt-1 text-[12px] text-[var(--charcoal)]">
                    Untuk pertanyaan katalog &amp; kolaborasi arsip
                  </p>
                </div>
              </a>

              <div className="glass-light flex flex-col justify-between rounded-[16px] p-5">
                <Clock
                  className="h-5 w-5 text-[var(--obsidian)]"
                  strokeWidth={1.6}
                />
                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--charcoal)]">
                    Jam Operasional
                  </p>
                  <p className="mt-1 text-[17px] font-semibold text-[var(--obsidian)]">
                    Senin – Sabtu
                  </p>
                  <p className="mt-1 font-mono text-[12px] text-[var(--charcoal)]">
                    10:00 – 19:00 WIB
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ContactInquiryBox preselectedModel={preselectedModel} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
