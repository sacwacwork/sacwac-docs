"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  IndianRupee,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Power,
  Trash2,
  TrendingUp,
  Upload,
  AlertTriangle,
} from "lucide-react";

interface AdminDoc {
  _id: string;
  title: string;
  slug: string;
  description: string;
  priceInr: number;
  fileName: string;
  fileFormat: string;
  fileSize: number;
  isActive: boolean;
  salesCount: number;
  reelUrl?: string;
  createdAt: string;
}

interface AdminOrder {
  _id: string;
  docTitle: string;
  docSlug: string;
  razorpayPaymentId?: string;
  amountPaise: number;
  paidAt?: string;
}

interface AdminStats {
  totalDocs: number;
  activeDocs: number;
  totalSales: number;
  totalRevenueInr: number;
}

interface HealthStatus {
  ok: boolean;
  hasMongoUri: boolean;
  dbConnected: boolean;
  dbError?: string;
}

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminDashboardClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [docs, setDocs] = useState<AdminDoc[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalDocs: 0,
    activeDocs: 0,
    totalSales: 0,
    totalRevenueInr: 0,
  });
  const [loadingData, setLoadingData] = useState(false);

  // Upload form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [priceInr, setPriceInr] = useState("10");
  const [description, setDescription] = useState("");
  const [highlights, setHighlights] = useState("");
  const [reelUrl, setReelUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setHealth(data);
    } catch {
      // ignore
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/docs");
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setDocs(data.docs || []);
        setOrders(data.recentOrders || []);
        setStats(
          data.stats || {
            totalDocs: 0,
            activeDocs: 0,
            totalSales: 0,
            totalRevenueInr: 0,
          }
        );
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
    if (authenticated) {
      loadDashboard();
    }
  }, [authenticated, loadDashboard, loadHealth]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid password");
        return;
      }
      setAuthenticated(true);
      setPassword("");
    } catch {
      setAuthError("Login failed. Try again.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthenticated(false);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadMsg(null);
    if (!file) {
      setUploadMsg({ type: "error", text: "Please select a document file." });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (cover) formData.append("cover", cover);
      formData.append("title", title);
      formData.append("slug", slug || slugify(title));
      formData.append("priceInr", priceInr || "10");
      formData.append("description", description);
      formData.append("highlights", highlights);
      formData.append("reelUrl", reelUrl);

      const res = await fetch("/api/admin/docs", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadMsg({
        type: "success",
        text: `Published! Auto-DM link ready: ${window.location.origin}/d/${data.doc.slug}`,
      });
      setTitle("");
      setSlug("");
      setSlugEdited(false);
      setPriceInr("10");
      setDescription("");
      setHighlights("");
      setReelUrl("");
      setFile(null);
      setCover(null);
      await loadDashboard();
    } catch (err) {
      setUploadMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed",
      });
    } finally {
      setUploading(false);
    }
  };

  const copyLink = async (docSlug: string, id: string) => {
    const url = `${window.location.origin}/d/${docSlug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleActive = async (doc: AdminDoc) => {
    const res = await fetch(`/api/admin/docs/${doc._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !doc.isActive }),
    });
    if (res.ok) {
      await loadDashboard();
    }
  };

  const deleteDoc = async (doc: AdminDoc) => {
    if (!confirm(`Delete "${doc.title}"? This removes it permanently.`)) return;
    const res = await fetch(`/api/admin/docs/${doc._id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await loadDashboard();
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="max-w-sm w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 p-7 shadow-2xl">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-white mb-1">Creator Admin</h1>
          <p className="text-xs text-zinc-400 mb-5">
            Enter your <code className="text-zinc-300">ADMIN_PASSWORD</code>{" "}
            from <code className="text-zinc-300">.env.local</code> to manage docs
            &amp; Auto-DM links.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              required
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            {authError && (
              <p className="text-xs text-red-400">{authError}</p>
            )}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition cursor-pointer disabled:opacity-60"
            >
              {authLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-semibold text-white hover:text-emerald-400 transition"
            >
              Sacwac Docs
            </Link>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs text-zinc-400 hover:text-white transition"
            >
              View Storefront
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg border border-zinc-800 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {health && !health.dbConnected && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-amber-200 text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">MongoDB Not Connected</p>
              <p className="text-xs text-amber-200/80 mt-0.5">
                {health.hasMongoUri
                  ? health.dbError || "Check your MONGODB_URI in .env.local."
                  : "Set MONGODB_URI in .env.local and restart the server to upload docs and track Razorpay orders."}
              </p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
              <span>Total Revenue</span>
              <IndianRupee className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-white">
              ₹{stats.totalRevenueInr}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
              <span>Total Paid Unlocks</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.totalSales}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
              <span>Published Docs</span>
              <FileText className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold text-white">
              {stats.activeDocs}{" "}
              <span className="text-xs font-normal text-zinc-400">
                / {stats.totalDocs} total
              </span>
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Upload Form */}
          <section className="lg:col-span-5 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 h-fit">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
              <Plus className="w-5 h-5 text-emerald-400" />
              Upload New Reel Doc
            </h2>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Document File (PDF, MD, ZIP, DOCX) *
                </label>
                <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 bg-zinc-950/60 px-4 py-4 text-xs text-zinc-400 hover:border-emerald-500/60 cursor-pointer transition">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  <span className="truncate">
                    {file ? file.name : "Click to select document file"}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    if (!slugEdited) setSlug(slugify(val));
                  }}
                  placeholder="e.g. CrazyGames AI Game Step-by-Step Guide"
                  required
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Auto-DM Page Slug *
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="crazygames-ai-guide"
                    required
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={priceInr}
                    onChange={(e) => setPriceInr(e.target.value)}
                    required
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what's inside this guide..."
                  required
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Bullet Highlights (one per line, optional)
                </label>
                <textarea
                  rows={3}
                  value={highlights}
                  onChange={(e) => setHighlights(e.target.value)}
                  placeholder={"Complete prompt pack\nStep-by-step setup\nDeployment checklist"}
                  className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Cover Image (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCover(e.target.files?.[0] || null)}
                    className="w-full text-xs text-zinc-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Reel URL (optional)
                  </label>
                  <input
                    type="url"
                    value={reelUrl}
                    onChange={(e) => setReelUrl(e.target.value)}
                    placeholder="https://instagram.com/reel/..."
                    className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {uploadMsg && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs ${
                    uploadMsg.type === "success"
                      ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                      : "bg-red-500/15 border border-red-500/30 text-red-300"
                  }`}
                >
                  {uploadMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading to Cloudinary...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Publish Doc &amp; Generate Link
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Docs List + Recent Orders */}
          <section className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">
                  Your Docs &amp; Auto-DM Links
                </h2>
                {loadingData && (
                  <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                )}
              </div>

              {docs.length === 0 ? (
                <p className="text-sm text-zinc-500 py-8 text-center">
                  No docs uploaded yet. Publish your first doc on the left.
                </p>
              ) : (
                <div className="space-y-3">
                  {docs.map((doc) => (
                    <div
                      key={doc._id}
                      className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              doc.isActive ? "bg-emerald-400" : "bg-zinc-600"
                            }`}
                          />
                          <h3 className="font-semibold text-white truncate">
                            {doc.title}
                          </h3>
                        </div>
                        <p className="text-xs text-zinc-400 truncate">
                          /d/{doc.slug} • ₹{doc.priceInr} • {doc.salesCount}{" "}
                          unlocks (₹{doc.salesCount * doc.priceInr})
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => copyLink(doc.slug, doc._id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-medium cursor-pointer transition"
                        >
                          {copiedId === doc._id ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy DM Link
                            </>
                          )}
                        </button>

                        <Link
                          href={`/d/${doc.slug}`}
                          target="_blank"
                          className="p-2 rounded-lg border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white transition"
                          title="Open page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          onClick={() => toggleActive(doc)}
                          className={`p-2 rounded-lg border transition cursor-pointer ${
                            doc.isActive
                              ? "border-zinc-800 text-emerald-400 hover:border-zinc-700"
                              : "border-zinc-800 text-zinc-500 hover:text-zinc-300"
                          }`}
                          title={doc.isActive ? "Pause doc" : "Activate doc"}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => deleteDoc(doc)}
                          className="p-2 rounded-lg border border-zinc-800 hover:border-red-500/40 text-zinc-500 hover:text-red-400 transition cursor-pointer"
                          title="Delete doc"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {orders.length > 0 && (
              <div className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6">
                <h2 className="text-base font-semibold text-white mb-4">
                  Recent Paid Unlocks
                </h2>
                <div className="space-y-2">
                  {orders.slice(0, 8).map((o) => (
                    <div
                      key={o._id}
                      className="flex items-center justify-between text-xs py-2 border-b border-zinc-800/70 last:border-0"
                    >
                      <div>
                        <p className="text-zinc-200 font-medium">{o.docTitle}</p>
                        <p className="text-zinc-500">
                          {o.razorpayPaymentId || "Paid"}
                        </p>
                      </div>
                      <span className="font-semibold text-emerald-400">
                        +₹{Math.round(o.amountPaise / 100)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
