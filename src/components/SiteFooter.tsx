import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function SiteFooter({
  siteName = "Sacwac Docs",
}: {
  siteName?: string;
}) {
  return (
    <footer className="border-t border-white/10 bg-[#050816]/60 backdrop-blur py-6 px-4 text-xs text-zinc-400">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Secured by Razorpay • {siteName}</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/" className="hover:text-cyan-300 transition">
            Home
          </Link>
          <Link href="/about" className="hover:text-cyan-300 transition">
            About Us
          </Link>
          <Link href="/contact" className="hover:text-cyan-300 transition">
            Contact Us
          </Link>
        </div>
      </div>
    </footer>
  );
}
