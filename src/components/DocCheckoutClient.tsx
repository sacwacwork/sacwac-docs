"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  Loader2,
  ExternalLink,
  Zap,
} from "lucide-react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: unknown) => void) => void;
    };
  }
}

export interface PublicDoc {
  _id: string;
  title: string;
  slug: string;
  description: string;
  highlights: string[];
  priceInr: number;
  fileName: string;
  fileSize: number;
  fileFormat: string;
  coverImageUrl?: string;
  reelUrl?: string;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "Digital File";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function DocCheckoutClient({
  doc,
  siteName,
  handle,
}: {
  doc: PublicDoc;
  siteName: string;
  handle: string;
}) {
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [downloadToken, setDownloadToken] = useState<string | null>(null);

  const storageKey = `sacwac_unlocked_${doc.slug}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          token?: string;
          savedAt?: number;
        };
        if (
          parsed?.token &&
          parsed?.savedAt &&
          Date.now() - parsed.savedAt < 1000 * 60 * 60 * 23
        ) {
          setDownloadToken(parsed.token);
        }
      }
    } catch {
      // Ignore storage errors in restricted in-app browsers
    }
  }, [storageKey]);

  const triggerDownload = (token: string) => {
    window.location.href = `/api/download/${encodeURIComponent(token)}`;
  };

  const handleUnlock = async () => {
    setError("");
    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          "Could not load Razorpay checkout. Please check your internet connection."
        );
      }

      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: doc.slug }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData?.error || "Failed to initiate payment.");
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: siteName,
        description: doc.title,
        order_id: orderData.orderId,
        theme: {
          color: "#22d3ee",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setVerifying(true);
          setError("");
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.downloadToken) {
              throw new Error(
                verifyData?.error || "Payment verification failed."
              );
            }

            setDownloadToken(verifyData.downloadToken);
            try {
              localStorage.setItem(
                storageKey,
                JSON.stringify({
                  token: verifyData.downloadToken,
                  savedAt: Date.now(),
                })
              );
            } catch {
              // Ignore storage errors
            }
            triggerDownload(verifyData.downloadToken);
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Verification failed. Contact support."
            );
          } finally {
            setVerifying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => {
        setError("Payment was cancelled or failed. Please try again.");
        setLoading(false);
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-6 sm:py-10">
      <div className="max-w-lg w-full mx-auto">
        {/* Top brand pill */}
        <div className="flex items-center justify-between mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-cyan-400/40 text-xs font-medium text-zinc-200 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {siteName} • <span className="text-cyan-300">{handle}</span>
            </span>
          </Link>
          {doc.reelUrl && (
            <a
              href={doc.reelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-fuchsia-500/10 border border-fuchsia-400/30 text-xs font-medium text-fuchsia-300 hover:bg-fuchsia-500/20 transition"
            >
              Watch Reel <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Glowing Gradient Wrapper */}
        <div className="rounded-[28px] p-[1px] bg-gradient-to-br from-cyan-400/50 via-indigo-500/30 to-emerald-400/50 shadow-2xl shadow-cyan-500/10">
          <div className="rounded-[27px] bg-[#0a0f24] overflow-hidden">
            {/* Cover / Header */}
            {doc.coverImageUrl ? (
              <div className="relative h-52 w-full bg-gradient-to-b from-[#050816] to-[#0a0f24] flex items-center justify-center border-b border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={doc.coverImageUrl}
                  alt={doc.title}
                  className="w-full h-full object-contain p-4"
                />
                <div className="absolute bottom-3 left-4 flex items-center gap-2">
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur border border-white/10 text-cyan-300">
                    {doc.fileFormat}
                  </span>
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur border border-white/10 text-zinc-300">
                    {formatBytes(doc.fileSize)}
                  </span>
                </div>
                <span className="absolute top-3 right-4 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-zinc-950 text-xs font-extrabold shadow-lg">
                  ₹{doc.priceInr} Only
                </span>
              </div>
            ) : (
              <div className="px-6 pt-6 pb-3 flex items-center justify-between border-b border-white/5 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-emerald-500/10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/10 text-cyan-300">
                      {doc.fileFormat}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-lg bg-white/5 text-zinc-300">
                      {formatBytes(doc.fileSize)}
                    </span>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-zinc-950 text-xs font-extrabold">
                  ₹{doc.priceInr}
                </span>
              </div>
            )}

            <div className="p-6">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 mb-2">
                <Zap className="w-3.5 h-3.5" />
                Instant Digital Access
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2.5">
                {doc.title}
              </h1>
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line mb-5">
                {doc.description}
              </p>

              {doc.highlights && doc.highlights.length > 0 && (
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 mb-6">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 mb-3">
                    What&apos;s included
                  </p>
                  <ul className="space-y-2.5">
                    {doc.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-zinc-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {error && (
                <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/15 px-4 py-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              {verifying ? (
                <div className="w-full py-4 px-5 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center gap-2.5 text-cyan-200 font-semibold text-sm">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying payment &amp; preparing download...
                </div>
              ) : downloadToken ? (
                <div className="space-y-3">
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-4 py-3 flex items-center gap-2.5 text-emerald-300 text-xs font-medium">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Payment successful! Your document is unlocked and ready.
                    </span>
                  </div>
                  <button
                    onClick={() => triggerDownload(downloadToken)}
                    className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-300 hover:from-cyan-300 hover:to-emerald-300 active:scale-[0.99] text-zinc-950 font-extrabold text-base flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-500/25 cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    Download {doc.fileFormat} Now
                  </button>
                  <p className="text-[11px] text-center text-zinc-400">
                    File: {doc.fileName}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={handleUnlock}
                    disabled={loading}
                    className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-cyan-400 via-emerald-400 to-teal-300 hover:from-cyan-300 hover:to-emerald-300 disabled:opacity-60 active:scale-[0.99] text-zinc-950 font-extrabold text-base flex items-center justify-center gap-2 transition shadow-lg shadow-cyan-500/25 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Opening Checkout...
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        Unlock &amp; Download • ₹{doc.priceInr}
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-3 text-[11px] text-zinc-400 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      UPI / GPay / Cards
                    </span>
                    <span>•</span>
                    <span>Instant Download</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <footer className="max-w-lg w-full mx-auto pt-8 text-center text-[11px] text-zinc-500 space-y-2">
        <p>Powered by Razorpay • {siteName}</p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/" className="hover:text-cyan-300 transition">
            All Docs
          </Link>
          <span>•</span>
          <Link href="/about" className="hover:text-cyan-300 transition">
            About Us
          </Link>
          <span>•</span>
          <Link href="/contact" className="hover:text-cyan-300 transition">
            Contact Us
          </Link>
        </div>
      </footer>
    </div>
  );
}
