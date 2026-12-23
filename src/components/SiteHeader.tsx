import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function SiteHeader({
  siteName = "Sacwac Docs",
}: {
  siteName?: string;
  handle?: string;
}) {
  return (
    <header className="border-b border-white/10 bg-[#050816]/75 backdrop-blur-xl sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-emerald-400 to-indigo-500 p-[1px] shadow-lg shadow-cyan-500/20">
            <div className="w-full h-full rounded-[11px] bg-[#070b1d] flex items-center justify-center text-cyan-300 group-hover:text-white transition">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <span className="font-bold tracking-tight text-white text-base">
            {siteName}
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4 text-xs font-medium">
          <Link
            href="/"
            className="text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition"
          >
            Resources
          </Link>
          <Link
            href="/about"
            className="text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition"
          >
            Contact
          </Link>
        </nav>
      </div>
    </header>
  );
}
