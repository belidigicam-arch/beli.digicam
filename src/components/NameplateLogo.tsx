import Link from "next/link";

interface NameplateLogoProps {
  href?: string;
  size?: "sm" | "md";
}

export function NameplateLogo({ href = "/", size = "md" }: NameplateLogoProps) {
  const sizeClasses =
    size === "sm"
      ? "px-3.5 py-1.5 text-[15px]"
      : "px-4 py-1.5 text-[17px]";

  return (
    <Link
      href={href}
      className={`nameplate-pill inline-flex items-center gap-[3px] rounded-full font-semibold tracking-[-0.02em] text-[#141414] transition-transform duration-150 hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] ${sizeClasses}`}
      aria-label="beli dot digicam beranda"
    >
      <span>beli</span>
      <span
        className="inline-block h-[5px] w-[5px] rounded-full bg-[#E10600] translate-y-[0.5px]"
        aria-hidden="true"
      />
      <span>digicam</span>
    </Link>
  );
}
