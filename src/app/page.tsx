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

export const dynamic = "force-dynamic";

interface PublicDocItem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  priceInr: number;
  fileFormat: string;
  fileSize: number;
  coverImageUrl?: string;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "Digital File";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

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
  const handle = process.env.NEXT_PUBLIC_BRAND_HANDLE || "@sacwac";

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader siteName={siteName} handle={handle} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="mb-12 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-emerald-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-semibold mb-5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            Instant Digital Guides &amp; Playbooks
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4 leading-[1.15]">
            Resources from{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-indigo-400 bg-clip-text text-transparent">
              {handle} Reels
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
              and restart the server, then upload your first doc from the Admin
              dashboard.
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
              No docs published yet
            </h2>
            <p className="text-sm text-zinc-400 mb-6">
              Upload your first guide in the Creator Admin dashboard to get its
              shareable Auto-DM link.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-zinc-950 font-bold text-sm px-5 py-2.5 rounded-xl transition shadow-lg shadow-cyan-500/20"
            >
              Upload First Doc <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((doc) => (
              <Link
                key={doc._id}
                href={`/d/${doc.slug}`}
                className="group relative rounded-3xl border border-white/10 bg-[#0b1026]/90 hover:bg-[#0f1633] hover:border-cyan-400/50 transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-0.5"
              >
                {/* Cover / Top Visual */}
                <div>
                  <div className="relative h-40 w-full bg-gradient-to-br from-cyan-950/80 via-indigo-950/70 to-zinc-950 flex items-center justify-center overflow-hidden border-b border-white/10">
                    {doc.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={doc.coverImageUrl}
                        alt={doc.title}
                        className="w-full h-full object-contain p-3 group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                        <FileText className="w-8 h-8" />
                      </div>
                    )}

                    {/* Price badge */}
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-zinc-950 text-xs font-extrabold shadow-md">
                      ₹{doc.priceInr}
                    </span>

                    {/* Format badge */}
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur border border-white/10 text-zinc-200">
                      <FileText className="w-3 h-3 text-cyan-400" />
                      {doc.fileFormat} • {formatBytes(doc.fileSize)}
                    </span>
                  </div>

                  <div className="p-5">
                    <h2 className="text-lg font-bold text-white group-hover:text-cyan-300 transition mb-2 line-clamp-2">
                      {doc.title}
                    </h2>
                    <p className="text-sm text-zinc-400 line-clamp-2">
                      {doc.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                    <Zap className="w-3.5 h-3.5" /> Instant download
                  </span>
                  <span className="inline-flex items-center gap-1 text-white font-semibold group-hover:text-cyan-300 group-hover:translate-x-0.5 transition">
                    Get Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <SiteFooter siteName={siteName} />
    </div>
  );
}
