import Link from "next/link";
import { FileText, ArrowRight, Sparkles, Lock, Zap } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";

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
        .select("title slug description priceInr fileFormat fileSize coverImageUrl")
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
      <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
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
          <Link
            href="/admin"
            className="text-xs font-medium text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 transition"
          >
            Creator Admin
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10">
        <div className="mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Instant Digital Guides & Resources
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-3">
            Resources from {handle} Reels
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base max-w-xl">
            Step-by-step guides, prompts, and downloadable docs. Pay once via UPI
            or Card and download immediately.
          </p>
        </div>

        {dbMissing ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-amber-200">
            <h2 className="font-semibold text-base mb-1">
              Database Setup Pending
            </h2>
            <p className="text-sm text-amber-200/80 mb-3">
              Add your <code className="px-1.5 py-0.5 rounded bg-black/30">MONGODB_URI</code>{" "}
              in <code className="px-1.5 py-0.5 rounded bg-black/30">.env.local</code>{" "}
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
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-10 text-center">
            <FileText className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-white mb-1">
              No docs published yet
            </h2>
            <p className="text-sm text-zinc-400 mb-5">
              Upload your first guide in the Creator Admin dashboard to get its
              shareable Auto-DM link.
            </p>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm px-4 py-2.5 rounded-xl transition"
            >
              Upload First Doc <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {docs.map((doc) => (
              <Link
                key={doc._id}
                href={`/d/${doc.slug}`}
                className="group rounded-2xl border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 hover:border-emerald-500/40 p-5 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-300">
                      <FileText className="w-3 h-3 text-emerald-400" />
                      {doc.fileFormat} • {formatBytes(doc.fileSize)}
                    </span>
                    <span className="text-sm font-bold text-emerald-400">
                      ₹{doc.priceInr}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-white group-hover:text-emerald-300 transition mb-1.5 line-clamp-2">
                    {doc.title}
                  </h2>
                  <p className="text-sm text-zinc-400 line-clamp-2 mb-4">
                    {doc.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-emerald-400" /> Instant
                    download
                  </span>
                  <span className="inline-flex items-center gap-1 text-white font-medium group-hover:translate-x-0.5 transition">
                    Get Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-900 py-6 text-center text-xs text-zinc-500">
        <div className="flex items-center justify-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-emerald-500" />
          <span>Secured by Razorpay • {siteName}</span>
        </div>
      </footer>
    </div>
  );
}
