import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";
import { OrderModel } from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay credentials are not configured." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const slug = typeof body?.slug === "string" ? body.slug.toLowerCase().trim() : "";

    if (!slug) {
      return NextResponse.json({ error: "Doc slug is required." }, { status: 400 });
    }

    await connectDB();
    const doc = await DocModel.findOne({ slug, isActive: true }).lean();

    if (!doc) {
      return NextResponse.json(
        { error: "Document not found or unavailable." },
        { status: 404 }
      );
    }

    const amountPaise = Math.round(doc.priceInr * 100);
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const receipt = `doc_${String(doc._id).slice(-8)}_${Date.now().toString(36)}`;
    const rpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        docId: String(doc._id),
        docSlug: doc.slug,
      },
    });

    await OrderModel.create({
      docId: doc._id,
      docSlug: doc.slug,
      docTitle: doc.title,
      razorpayOrderId: rpOrder.id,
      amountPaise,
      currency: "INR",
      status: "created",
    });

    return NextResponse.json({
      orderId: rpOrder.id,
      amount: rpOrder.amount,
      currency: rpOrder.currency,
      keyId,
      docTitle: doc.title,
      docSlug: doc.slug,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create order" },
      { status: 500 }
    );
  }
}
