import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_SITE_NAME || "Sacwac Docs",
  description:
    "Instant digital guides, templates, and resources by Sacwac. Unlock and download in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#050816] text-zinc-100 selection:bg-cyan-400/30 selection:text-cyan-200 relative overflow-x-hidden">
        {/* Ambient colorful mesh background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-emerald-500/20 blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-[420px] h-[360px] rounded-full bg-fuchsia-500/10 blur-[120px]" />
        </div>
        {children}
      </body>
    </html>
  );
}
