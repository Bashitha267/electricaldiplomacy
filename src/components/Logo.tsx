import Link from "next/link";
import { siteName } from "@/lib/categories";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`} aria-label={siteName}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.svg" alt="" width={36} height={36} className="h-9 w-9" />
      <span className="leading-none">
        <span className="block text-[15px] font-semibold tracking-tight">
          electronic <span className="text-accent">diplomacy</span>
        </span>
        <span className="mt-0.5 block text-[10px] tracking-[0.2em] text-muted uppercase">Connecting Possibilities</span>
      </span>
    </Link>
  );
}
