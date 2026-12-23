import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";

export async function GET() {
  const hasMongoUri = Boolean(process.env.MONGODB_URI);
  const hasCloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
  const hasRazorpay = Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );

  let dbConnected = false;
  let dbError = "";

  if (hasMongoUri) {
    try {
      await connectDB();
      dbConnected = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Database connection failed";
    }
  }

  return NextResponse.json({
    ok: hasMongoUri && dbConnected && hasCloudinary && hasRazorpay,
    hasMongoUri,
    dbConnected,
    dbError: dbError || undefined,
    hasCloudinary,
    hasRazorpay,
  });
}
