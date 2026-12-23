import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await context.params;
    const doc = await DocModel.findOne({ slug: slug.toLowerCase(), isActive: true })
      .select(
        "title slug description highlights priceInr fileName fileSize fileFormat coverImageUrl reelUrl salesCount createdAt"
      )
      .lean();

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    return NextResponse.json({ doc });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch doc" },
      { status: 500 }
    );
  }
}
