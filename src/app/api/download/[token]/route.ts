import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";
import { OrderModel } from "@/models/Order";
import { verifyDownloadToken } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const verified = verifyDownloadToken(token);

    if (!verified) {
      return NextResponse.json(
        { error: "Invalid or expired download link." },
        { status: 403 }
      );
    }

    await connectDB();

    const order = await OrderModel.findOne({
      razorpayOrderId: verified.orderId,
      status: "paid",
    }).lean();

    if (!order) {
      return NextResponse.json(
        { error: "Payment not verified for this order." },
        { status: 403 }
      );
    }

    const doc = await DocModel.findById(verified.docId).lean();
    if (!doc || !doc.cloudinaryUrl) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    const upstream = await fetch(doc.cloudinaryUrl);
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: "Failed to retrieve file from storage." },
        { status: 502 }
      );
    }

    const safeFileName = doc.fileName.replace(/["\\]/g, "_");
    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Download failed" },
      { status: 500 }
    );
  }
}
