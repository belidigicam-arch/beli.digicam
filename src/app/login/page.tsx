import Link from "next/link";
import { NameplateLogo } from "@/components/NameplateLogo";
import { LoginForm } from "@/components/LoginForm";

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawRedirect =
    typeof params?.redirect === "string" ? params.redirect : undefined;
  const redirectTo =
    rawRedirect &&
    rawRedirect.startsWith("/") &&
    !rawRedirect.startsWith("//") &&
    !rawRedirect.startsWith("/\\") &&
    !rawRedirect.includes("://")
      ? rawRedirect
      : undefined;

  return (
    <div className="hero-dark-surface relative flex min-h-screen flex-col overflow-hidden">
      <div
        className="noise pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <header className="glass-nav relative z-10">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
          <NameplateLogo />
          <Link
            href="/"
            className="btn-ghost inline-flex h-10 items-center rounded-full px-5 text-[13px] font-medium"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12">
        <LoginForm redirectTo={redirectTo} />
      </main>
    </div>
  );
}
