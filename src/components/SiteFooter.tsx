import Link from "next/link";
import { Lock } from "lucide-react";

export default function SiteFooter({
  siteName = "Sacwac Docs",
}: {
  siteName?: string;
}) {
  return (
    <footer className="border-t border-zinc-900 py-6 px-4 text-xs text-zinc-500">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-emerald-500" />
          <span>Secured by Razorpay • {siteName}</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="hover:text-zinc-300 transition">
            Home
          </Link>
          <Link href="/about" className="hover:text-zinc-300 transition">
            About Us
          </Link>
          <Link href="/contact" className="hover:text-zinc-300 transition">
            Contact Us
          </Link>
        </div>
      </div>
    </footer>
  );
}
