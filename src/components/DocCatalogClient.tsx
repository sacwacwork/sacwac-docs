"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Search,
  SlidersHorizontal,
  X,
  Zap,
} from "lucide-react";

export interface PublicDocItem {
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

export default function DocCatalogClient({ docs }: { docs: PublicDocItem[] }) {
  const [query, setQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc">(
    "newest"
  );

  const formats = useMemo(() => {
    const set = new Set<string>();
    docs.forEach((d) => {
      if (d.fileFormat) set.add(d.fileFormat.toUpperCase());
    });
    return ["ALL", ...Array.from(set)];
  }, [docs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = docs.filter((d) => {
      const matchesFormat =
        formatFilter === "ALL" ||
        d.fileFormat.toUpperCase() === formatFilter;
      const matchesQuery =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      return matchesFormat && matchesQuery;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    return list;
  }, [docs, query, formatFilter, sortBy]);

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1026]/80 backdrop-blur p-3.5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides, prompts, docs..."
            className="w-full rounded-xl bg-[#050816] border border-white/10 pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-cyan-400/60 transition"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {formats.length > 2 && (
            <div className="flex items-center gap-1.5 bg-[#050816] border border-white/10 rounded-xl p-1">
              {formats.map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setFormatFilter(fmt)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    formatFilter === fmt
                      ? "bg-gradient-to-r from-cyan-400 to-emerald-400 text-zinc-950"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {fmt === "ALL" ? "All" : fmt}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 bg-[#050816] border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-300">
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "newest" | "price_asc" | "price_desc"
                )
              }
              className="bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-[#0b1026]">
                Newest
              </option>
              <option value="price_asc" className="bg-[#0b1026]">
                Price: Low to High
              </option>
              <option value="price_desc" className="bg-[#0b1026]">
                Price: High to Low
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center">
          <p className="text-sm text-zinc-400 mb-3">
            No resources matched &ldquo;{query}&rdquo;.
          </p>
          <button
            onClick={() => {
              setQuery("");
              setFormatFilter("ALL");
            }}
            className="text-xs font-semibold text-cyan-400 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <Link
              key={doc._id}
              href={`/d/${doc.slug}`}
              className="group relative rounded-3xl border border-white/10 bg-[#0b1026]/90 hover:bg-[#0f1633] hover:border-cyan-400/50 transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-xl hover:shadow-cyan-500/10 hover:-translate-y-0.5"
            >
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

                  <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-zinc-950 text-xs font-extrabold shadow-md">
                    ₹{doc.priceInr}
                  </span>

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
    </div>
  );
}
