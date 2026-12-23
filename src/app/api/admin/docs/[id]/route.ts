import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DocModel } from "@/models/Doc";
import { isAdminAuthenticated } from "@/lib/auth";
import { cloudinary } from "@/lib/cloudinary";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const { id } = await context.params;
    const body = await req.json();

    const updates: Record<string, unknown> = {};
    if (typeof body.isActive === "boolean") updates.isActive = body.isActive;
    if (typeof body.title === "string" && body.title.trim()) {
      updates.title = body.title.trim();
    }
    if (typeof body.description === "string" && body.description.trim()) {
      updates.description = body.description.trim();
    }
    if (typeof body.priceInr === "number" && body.priceInr >= 1) {
      updates.priceInr = Math.round(body.priceInr);
    }
    if (typeof body.reelUrl === "string") {
      updates.reelUrl = body.reelUrl.trim();
    }

    const updated = await DocModel.findByIdAndUpdate(id, updates, {
      new: true,
    }).lean();

    if (!updated) {
      return NextResponse.json({ error: "Doc not found" }, { status: 404 });
    }

    return NextResponse.json({ doc: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const { id } = await context.params;
    const doc = await DocModel.findByIdAndDelete(id).lean();

    if (!doc) {
      return NextResponse.json({ error: "Doc not found" }, { status: 404 });
    }

    if (doc.cloudinaryPublicId) {
      try {
        await cloudinary.uploader.destroy(doc.cloudinaryPublicId, {
          resource_type: doc.cloudinaryResourceType || "raw",
        });
      } catch {
        // Ignore Cloudinary cleanup error if already removed
      }
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed" },
      { status: 500 }
    );
  }
}
