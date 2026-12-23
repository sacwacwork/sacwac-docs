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
        const parsed = JSON.parse(saved) as { token?: string; savedAt?: number };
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
          color: "#10b981",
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
        <div className="flex items-center justify-between mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {siteName} • {handle}
            </span>
          </div>
          {doc.reelUrl && (
            <a
              href={doc.reelUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-white transition"
            >
              Watch Reel <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Main Card */}
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 shadow-2xl overflow-hidden">
          {doc.coverImageUrl ? (
            <div className="relative h-48 w-full bg-zinc-950 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={doc.coverImageUrl}
                alt={doc.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent" />
            </div>
          ) : (
            <div className="px-6 pt-6 pb-2 flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200">
                  {doc.fileFormat}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-lg bg-zinc-800/70 text-zinc-400">
                  {formatBytes(doc.fileSize)}
                </span>
              </div>
            </div>
          )}

          <div className="p-6">
            <h1 className="text-2xl font-bold tracking-tight text-white mb-2.5">
              {doc.title}
            </h1>
            <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line mb-5">
              {doc.description}
            </p>

            {doc.highlights && doc.highlights.length > 0 && (
              <div className="rounded-2xl bg-zinc-950/70 border border-zinc-800/80 p-4 mb-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
                  What you&apos;ll get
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
              <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
                {error}
              </div>
            )}

            {verifying ? (
              <div className="w-full py-4 px-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center gap-2.5 text-emerald-300 font-medium text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying payment & preparing download...
              </div>
            ) : downloadToken ? (
              <div className="space-y-3">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3 flex items-center gap-2.5 text-emerald-300 text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Payment successful! Your document is unlocked and ready.
                  </span>
                </div>
                <button
                  onClick={() => triggerDownload(downloadToken)}
                  className="w-full py-4 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-zinc-950 font-bold text-base flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                  Download {doc.fileFormat} Now
                </button>
                <p className="text-[11px] text-center text-zinc-500">
                  File: {doc.fileName}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={handleUnlock}
                  disabled={loading}
                  className="w-full py-4 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 active:scale-[0.99] text-zinc-950 font-bold text-base flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Opening Checkout...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Unlock & Download for ₹{doc.priceInr}
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-4 text-[11px] text-zinc-400 pt-1">
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    UPI / Cards / Netbanking
                  </span>
                  <span>•</span>
                  <span>Instant Download</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="max-w-lg w-full mx-auto pt-8 text-center text-[11px] text-zinc-500 space-y-2">
        <p>Powered by Razorpay • {siteName}</p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/about" className="hover:text-zinc-300 transition">
            About Us
          </Link>
          <span>•</span>
          <Link href="/contact" className="hover:text-zinc-300 transition">
            Contact Us
          </Link>
        </div>
      </footer>
    </div>
  );
}
