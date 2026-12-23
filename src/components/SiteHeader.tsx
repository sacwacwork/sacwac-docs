import Link from "next/link";
import { FileText } from "lucide-react";

export default function SiteHeader({
  siteName = "Sacwac Docs",
  handle = "@sacwac",
}: {
  siteName?: string;
  handle?: string;
}) {
  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="font-semibold tracking-tight text-white block leading-none">
              {siteName}
            </span>
            <span className="text-xs text-zinc-400">{handle}</span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5 text-xs font-medium">
          <Link
            href="/about"
            className="text-zinc-400 hover:text-white transition"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="text-zinc-400 hover:text-white transition"
          >
            Contact
          </Link>
          <Link
            href="/admin"
            className="text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 transition"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
