import Link from "next/link";
import {
  FileText,
  ArrowRight,
  Sparkles,
  Zap,
  ShieldCheck,
  Download,
} from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import DocCatalogClient, {
  PublicDocItem,
} from "@/components/DocCatalogClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let docs: PublicDocItem[] = [];
  let dbMissing = false;

  if (!process.env.MONGODB_URI) {
    dbMissing = true;
  } else {
    try {
      await connectDB();
      const rawDocs = await DocModel.find({ isActive: true })
        .select(
          "title slug description priceInr fileFormat fileSize coverImageUrl"
        )
        .sort({ createdAt: -1 })
        .lean();
      docs = rawDocs.map((d) => ({
        _id: String(d._id),
        title: d.title,
        slug: d.slug,
        description: d.description,
        priceInr: d.priceInr,
        fileFormat: d.fileFormat,
        fileSize: d.fileSize,
        coverImageUrl: d.coverImageUrl,
      }));
    } catch {
      dbMissing = true;
    }
  }

  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Sacwac Docs";

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader siteName={siteName} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="mb-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-emerald-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-semibold mb-5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            Instant Digital Guides &amp; Playbooks
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 leading-[1.15]">
            <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-indigo-400 bg-clip-text text-transparent">
              Resources
            </span>
          </h1>

          <p className="text-zinc-300 text-base sm:text-lg max-w-2xl mb-6">
            Step-by-step guides, AI prompts, and downloadable docs. Pay once via
            UPI or Card and download immediately.
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-zinc-300">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              Instant Unlock
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              UPI / GPay / Cards
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              Direct PDF Download
            </span>
          </div>
        </div>

        {dbMissing ? (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 text-amber-200">
            <h2 className="font-semibold text-base mb-1">
              Database Setup Pending
            </h2>
            <p className="text-sm text-amber-200/80 mb-3">
              Add your{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/30">
                MONGODB_URI
              </code>{" "}
              in{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/30">
                .env.local
              </code>{" "}
              and restart the server, then upload your first doc from{" "}
              <code className="px-1.5 py-0.5 rounded bg-black/30">/admin</code>.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-400 text-zinc-950 px-3.5 py-2 rounded-lg hover:bg-amber-300 transition"
            >
              Open Admin Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : docs.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur p-12 text-center">
            <FileText className="w-11 h-11 text-cyan-400 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-white mb-1">
              No resources published yet
            </h2>
            <p className="text-sm text-zinc-400">
              Check back soon for new guides and playbooks.
            </p>
          </div>
        ) : (
          <DocCatalogClient docs={docs} />
        )}
      </main>

      <SiteFooter siteName={siteName} />
    </div>
  );
}
