import type { Metadata } from "next";
import { Clock, Globe, Mail, MessageSquare } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ContactFormClient from "@/components/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact Us | Sacwac Docs",
  description:
    "Contact Sacwac Docs for support, payment queries, or download assistance.",
};

export default function ContactPage() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Sacwac Docs";
  const handle = process.env.NEXT_PUBLIC_BRAND_HANDLE || "@sacwac";

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <SiteHeader siteName={siteName} handle={handle} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-xl">
            Need help with a purchase, download link, or have a general inquiry?
            Send us a message below or reach out directly.
          </p>
        </div>

        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 flex items-start gap-3.5">
              <Mail className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-white">Email</h2>
                <a
                  href="mailto:support@sacwac.in"
                  className="text-xs text-emerald-400 hover:underline"
                >
                  support@sacwac.in
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 flex items-start gap-3.5">
              <MessageSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-white">Instagram</h2>
                <p className="text-xs text-zinc-400">DM us at {handle}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 flex items-start gap-3.5">
              <Globe className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-white">Website</h2>
                <a
                  href="https://sacwac.in"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-emerald-400 hover:underline"
                >
                  https://sacwac.in
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 flex items-start gap-3.5">
              <Clock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Response Time
                </h2>
                <p className="text-xs text-zinc-400">
                  Typically within 24 hours
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6">
            <h2 className="text-lg font-semibold text-white mb-4">
              Send a Support Message
            </h2>
            <ContactFormClient />
          </div>
        </div>
      </main>

      <SiteFooter siteName={siteName} />
    </div>
  );
}
