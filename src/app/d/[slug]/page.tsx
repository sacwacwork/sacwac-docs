import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";
import DocCheckoutClient from "@/components/DocCheckoutClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Sacwac Docs";

  if (!process.env.MONGODB_URI) {
    return { title: siteName };
  }

  try {
    await connectDB();
    const doc = await DocModel.findOne({
      slug: slug.toLowerCase(),
      isActive: true,
    })
      .select("title description priceInr coverImageUrl")
      .lean();

    if (!doc) {
      return { title: `Not Found | ${siteName}` };
    }

    return {
      title: `${doc.title} — ₹${doc.priceInr} | ${siteName}`,
      description: doc.description,
      openGraph: {
        title: `${doc.title} (₹${doc.priceInr})`,
        description: doc.description,
        images: doc.coverImageUrl ? [doc.coverImageUrl] : [],
      },
    };
  } catch {
    return { title: siteName };
  }
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "Sacwac Docs";
  const handle = process.env.NEXT_PUBLIC_BRAND_HANDLE || "@sacwac";

  if (!process.env.MONGODB_URI) {
    notFound();
  }

  await connectDB();
  const doc = await DocModel.findOne({
    slug: slug.toLowerCase(),
    isActive: true,
  })
    .select(
      "title slug description highlights priceInr fileName fileSize fileFormat coverImageUrl reelUrl"
    )
    .lean();

  if (!doc) {
    notFound();
  }

  return (
    <DocCheckoutClient
      doc={{
        _id: String(doc._id),
        title: doc.title,
        slug: doc.slug,
        description: doc.description,
        highlights: doc.highlights ?? [],
        priceInr: doc.priceInr,
        fileName: doc.fileName,
        fileSize: doc.fileSize,
        fileFormat: doc.fileFormat,
        coverImageUrl: doc.coverImageUrl || "",
        reelUrl: doc.reelUrl || "",
      }}
      siteName={siteName}
      handle={handle}
    />
  );
}
