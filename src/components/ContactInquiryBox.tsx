"use client";

import { useState } from "react";
import { MessageCircle, Mail, Copy, Check } from "lucide-react";

interface ContactInquiryBoxProps {
  preselectedModel?: string;
}

export function ContactInquiryBox({
  preselectedModel,
}: ContactInquiryBoxProps) {
  const defaultMessage = preselectedModel
    ? `Halo beli·digicam, saya ingin menanyakan ketersediaan dan detail kondisi unit "${preselectedModel}".`
    : "Halo beli·digicam, saya ingin berkonsultasi mengenai ketersediaan unit kamera digital klasik.";

  const [message, setMessage] = useState(defaultMessage);
  const [copied, setCopied] = useState(false);

  const whatsappUrl = `https://wa.me/6285139515167?text=${encodeURIComponent(
    message
  )}`;
  const mailtoUrl = `mailto:beli.digicam@gmail.com?subject=${encodeURIComponent(
    preselectedModel
      ? `Pertanyaan Unit: ${preselectedModel}`
      : "Pertanyaan Katalog beli·digicam"
  )}&body=${encodeURIComponent(message)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="glass-light rounded-[18px] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[26px] font-semibold tracking-[-0.015em] text-[var(--obsidian)]">
          Kirim Pesan Pertanyaan
        </h2>
        {preselectedModel && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#151618]/15 bg-white/75 px-3 py-1 font-mono text-[11px] font-medium text-[var(--obsidian)]">
            <span
              className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
              aria-hidden="true"
            />
            <span className="max-w-[180px] truncate">{preselectedModel}</span>
          </span>
        )}
      </div>

      <p className="mt-1.5 text-[14px] text-[var(--charcoal)]">
        {preselectedModel
          ? `Pesan telah diisi otomatis untuk unit ${preselectedModel}. Sesuaikan bila perlu sebelum mengirim.`
          : "Tulis model kamera yang ingin Anda tanyakan atau konsultasikan dengan kurator kami."}
      </p>

      <div className="mt-4">
        <label
          htmlFor="contact-message"
          className="block text-[13px] font-medium text-[var(--obsidian)]"
        >
          Catatan Pertanyaan
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-[12px] border border-[#151618]/15 bg-white/75 px-3.5 py-3 text-[14px] leading-relaxed text-[var(--obsidian)] focus:border-[var(--obsidian)] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-metal inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13px] font-semibold"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={1.7} />
          <span>Kirim via WhatsApp</span>
        </a>

        <a
          href={mailtoUrl}
          className="btn-ghost-light inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13px] font-medium"
        >
          <Mail className="h-4 w-4" strokeWidth={1.7} />
          <span>Kirim Email</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="btn-ghost-light inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium"
        >
          {copied ? (
            <>
              <Check
                className="h-4 w-4 text-[var(--success-light)]"
                strokeWidth={1.8}
              />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" strokeWidth={1.6} />
              <span>Salin Teks</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
