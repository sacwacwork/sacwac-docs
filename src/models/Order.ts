import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOrder extends Document {
  docId: mongoose.Types.ObjectId;
  docSlug: string;
  docTitle: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amountPaise: number;
  currency: string;
  status: "created" | "paid" | "failed";
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    docId: { type: Schema.Types.ObjectId, ref: "Doc", required: true },
    docSlug: { type: String, required: true, index: true },
    docTitle: { type: String, required: true },
    razorpayOrderId: { type: String, required: true, unique: true, index: true },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["created", "paid", "failed"],
      default: "created",
      index: true,
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

export const OrderModel: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);
