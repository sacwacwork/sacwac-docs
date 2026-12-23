import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";

export async function GET() {
  try {
    await connectDB();
    const docs = await DocModel.find({ isActive: true })
      .select(
        "title slug description highlights priceInr fileName fileSize fileFormat coverImageUrl reelUrl salesCount createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ docs });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch docs" },
      { status: 500 }
    );
  }
}
