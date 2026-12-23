import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, ShieldCheck, Sparkles, Zap } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "About Us | Sacwac Docs",
  description:
    "Learn more about Sacwac Docs — practical step-by-step digital guides, AI workflows, and creator resources.",
};

export default function AboutPage() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Sacwac Docs";
  const handle = process.env.NEXT_PUBLIC_BRAND_HANDLE || "@sacwac";

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <SiteHeader siteName={siteName} handle={handle} />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          About {siteName}
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
          Actionable Digital Guides, Built for Creators &amp; Builders
        </h1>

        <p className="text-zinc-300 text-base leading-relaxed mb-8">
          {siteName} (part of{" "}
          <a
            href="https://sacwac.in"
            target="_blank"
            rel="noreferrer"
            className="text-emerald-400 hover:underline"
          >
            sacwac.in
          </a>
          ) is our official digital resource hub for the tutorials, AI
          workflows, coding setups, and step-by-step playbooks shared on{" "}
          <span className="text-white font-medium">{handle}</span> Instagram
          Reels.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <FileText className="w-5 h-5 text-emerald-400 mb-3" />
            <h2 className="font-semibold text-white text-sm mb-1">
              Clear &amp; Practical
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Every guide is structured step-by-step with exact prompts,
              commands, and checklists so you can implement fast.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <Zap className="w-5 h-5 text-emerald-400 mb-3" />
            <h2 className="font-semibold text-white text-sm mb-1">
              Instant Delivery
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              No waiting for manual emails. Your document unlocks immediately on
              the same page right after payment.
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <ShieldCheck className="w-5 h-5 text-emerald-400 mb-3" />
            <h2 className="font-semibold text-white text-sm mb-1">
              Secure Checkout
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              All payments are processed securely via Razorpay supporting UPI,
              debit/credit cards, and netbanking.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-white mb-1">
              Have a question or need support?
            </h3>
            <p className="text-xs text-zinc-400">
              Reach out anytime if you faced an issue downloading a guide.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="px-4 py-2 rounded-xl border border-zinc-700 hover:border-zinc-500 text-xs font-semibold text-white transition"
            >
              Contact Us
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition"
            >
              Browse Docs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter siteName={siteName} />
    </div>
  );
}
