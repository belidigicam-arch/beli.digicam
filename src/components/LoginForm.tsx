"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";

interface LoginFormProps {
  redirectTo?: string;
}

function getSafeInternalRedirect(target?: string): string | undefined {
  if (
    target &&
    target.startsWith("/") &&
    !target.startsWith("//") &&
    !target.startsWith("/\\") &&
    !target.includes("://")
  ) {
    return target;
  }
  return undefined;
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          password,
          name: isRegister ? name.trim() : undefined,
          mode: isRegister ? "register" : "login",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          data?.error ||
            "Email atau kata sandi tidak valid. Silakan periksa kembali."
        );
        return;
      }

      const safeRedirect = getSafeInternalRedirect(redirectTo);
      const role = data?.user?.role;
      if (role === "admin") {
        router.push(
          safeRedirect && safeRedirect.startsWith("/admin")
            ? safeRedirect
            : "/admin"
        );
      } else {
        router.push(
          safeRedirect && !safeRedirect.startsWith("/admin")
            ? safeRedirect
            : "/"
        );
      }
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-dark w-full max-w-[440px] rounded-[20px] p-7 sm:p-8">
      <h1 className="font-display text-[36px] font-medium leading-tight tracking-[-0.02em] text-[var(--highlight)]">
        {isRegister ? "Daftar Akun" : "Masuk"}
      </h1>
      <p className="mt-1.5 text-[14px] text-[var(--mist)]">
        {isRegister
          ? "Buat akun katalog beli·digicam untuk menyimpan preferensi Anda."
          : "Gunakan email dan kata sandi akun beli·digicam Anda."}
      </p>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-[#E5484D]/40 bg-[#E5484D]/12 px-3.5 py-3 text-[13px] text-[var(--danger-dark)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {isRegister && (
          <div>
            <label
              htmlFor="login-name"
              className="block text-[13px] font-medium text-[var(--highlight)]"
            >
              Nama Lengkap
            </label>
            <input
              id="login-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nadia Putri"
              className="mt-1.5 h-11 w-full rounded-[12px] border border-white/15 bg-white/[0.05] px-3.5 text-[14px] text-[var(--highlight)] placeholder:text-[#CED3D6]/75 focus:border-[var(--mist)] focus:bg-white/[0.08] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="login-email"
            className="block text-[13px] font-medium text-[var(--highlight)]"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nadia.putri@email.id"
            required
            className="mt-1.5 h-11 w-full rounded-[12px] border border-white/15 bg-white/[0.05] px-3.5 text-[14px] text-[var(--highlight)] placeholder:text-[#CED3D6]/75 focus:border-[var(--mist)] focus:bg-white/[0.08] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-[13px] font-medium text-[var(--highlight)]"
          >
            Kata Sandi
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••"
            required
            className="mt-1.5 h-11 w-full rounded-[12px] border border-white/15 bg-white/[0.05] px-3.5 text-[14px] text-[var(--highlight)] placeholder:text-[#CED3D6]/75 focus:border-[var(--mist)] focus:bg-white/[0.08] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-metal mt-2 inline-flex h-11 w-full items-center justify-center rounded-full px-6 text-[14px] font-semibold disabled:opacity-60"
        >
          {loading
            ? "Memproses..."
            : isRegister
            ? "Daftar Sekarang"
            : "Masuk"}
        </button>
      </form>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={() => {
            setIsRegister((prev) => !prev);
            setError(null);
          }}
          className="text-[13px] font-medium text-[var(--mist)] transition-colors hover:text-[var(--highlight)]"
        >
          {isRegister
            ? "Sudah punya akun? Masuk"
            : "Belum punya akun? Daftar"}
        </button>
      </div>
    </div>
  );
}
