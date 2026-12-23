import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";
import { OrderModel } from "@/models/Order";
import { isAdminAuthenticated } from "@/lib/auth";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const [docs, recentOrders, paidStats] = await Promise.all([
      DocModel.find().sort({ createdAt: -1 }).lean(),
      OrderModel.find({ status: "paid" })
        .sort({ paidAt: -1 })
        .limit(20)
        .lean(),
      OrderModel.aggregate([
        { $match: { status: "paid" } },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalRevenuePaise: { $sum: "$amountPaise" },
          },
        },
      ]),
    ]);

    const stats = paidStats[0] ?? { totalOrders: 0, totalRevenuePaise: 0 };

    return NextResponse.json({
      docs,
      recentOrders,
      stats: {
        totalDocs: docs.length,
        activeDocs: docs.filter((d) => d.isActive).length,
        totalSales: stats.totalOrders,
        totalRevenueInr: Math.round(stats.totalRevenuePaise / 100),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load docs" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const formData = await req.formData();

    const file = formData.get("file");
    const cover = formData.get("cover");
    const title = String(formData.get("title") ?? "").trim();
    const rawSlug = String(formData.get("slug") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const highlightsRaw = String(formData.get("highlights") ?? "").trim();
    const reelUrl = String(formData.get("reelUrl") ?? "").trim();
    const priceInr = Number(formData.get("priceInr") ?? 10);

    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required." },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please attach a document file." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(priceInr) || priceInr < 1) {
      return NextResponse.json(
        { error: "Price must be at least ₹1." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(rawSlug || title);
    if (!baseSlug) {
      return NextResponse.json(
        { error: "Could not generate a valid slug." },
        { status: 400 }
      );
    }

    const existing = await DocModel.findOne({ slug: baseSlug }).lean();
    const finalSlug = existing
      ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
      : baseSlug;

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split(".").pop()?.toUpperCase() || "PDF";

    const uploadedDoc = await uploadBufferToCloudinary(fileBuffer, {
      folder: "sacwac-docs/files",
      resourceType: "raw",
    });

    let coverImageUrl = "";
    if (cover instanceof File && cover.size > 0) {
      const coverBuffer = Buffer.from(await cover.arrayBuffer());
      const uploadedCover = await uploadBufferToCloudinary(coverBuffer, {
        folder: "sacwac-docs/covers",
        resourceType: "image",
      });
      coverImageUrl = uploadedCover.secure_url;
    }

    const highlights = highlightsRaw
      ? highlightsRaw
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
      : [];

    const created = await DocModel.create({
      title,
      slug: finalSlug,
      description,
      highlights,
      priceInr: Math.round(priceInr),
      fileName: file.name,
      fileSize: file.size,
      fileFormat: ext,
      cloudinaryPublicId: uploadedDoc.public_id,
      cloudinaryResourceType: uploadedDoc.resource_type || "raw",
      cloudinaryUrl: uploadedDoc.secure_url,
      coverImageUrl,
      reelUrl,
      isActive: true,
    });

    return NextResponse.json({ doc: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
