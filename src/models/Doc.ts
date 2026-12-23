import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDoc extends Document {
  title: string;
  slug: string;
  description: string;
  highlights: string[];
  priceInr: number;
  fileName: string;
  fileSize: number;
  fileFormat: string;
  cloudinaryPublicId: string;
  cloudinaryResourceType: string;
  cloudinaryUrl: string;
  coverImageUrl?: string;
  reelUrl?: string;
  isActive: boolean;
  salesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const DocSchema = new Schema<IDoc>(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: { type: String, required: true, trim: true },
    highlights: { type: [String], default: [] },
    priceInr: { type: Number, required: true, default: 10, min: 1 },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true, default: 0 },
    fileFormat: { type: String, required: true, default: "PDF" },
    cloudinaryPublicId: { type: String, required: true },
    cloudinaryResourceType: { type: String, required: true, default: "raw" },
    cloudinaryUrl: { type: String, required: true },
    coverImageUrl: { type: String, default: "" },
    reelUrl: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    salesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const DocModel: Model<IDoc> =
  mongoose.models.Doc || mongoose.model<IDoc>("Doc", DocSchema);
