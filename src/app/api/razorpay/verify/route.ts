import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";
import { OrderModel } from "@/models/Order";
import { createDownloadToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: "Razorpay secret not configured." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const razorpay_order_id = String(body?.razorpay_order_id ?? "");
    const razorpay_payment_id = String(body?.razorpay_payment_id ?? "");
    const razorpay_signature = String(body?.razorpay_signature ?? "");

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing payment verification fields." },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(razorpay_signature, "utf8");
    const expectedBuf = Buffer.from(expectedSignature, "utf8");

    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await OrderModel.findOne({ razorpayOrderId: razorpay_order_id });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.status !== "paid") {
      order.status = "paid";
      order.razorpayPaymentId = razorpay_payment_id;
      order.razorpaySignature = razorpay_signature;
      order.paidAt = new Date();
      await order.save();

      await DocModel.findByIdAndUpdate(order.docId, {
        $inc: { salesCount: 1 },
      });
    }

    const doc = await DocModel.findById(order.docId)
      .select("fileName fileFormat")
      .lean();

    const downloadToken = createDownloadToken(
      order.razorpayOrderId,
      String(order.docId)
    );

    return NextResponse.json({
      verified: true,
      downloadToken,
      fileName: doc?.fileName || `${order.docSlug}.pdf`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed" },
      { status: 500 }
    );
  }
}
