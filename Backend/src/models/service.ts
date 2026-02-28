import mongoose, { Schema, Document, Model } from "mongoose";

export interface IService extends Document {
  category: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  subServices: mongoose.Types.ObjectId[];
  active: boolean;
}

const ServiceSchema = new Schema<IService>(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    name: { type: String, required: true, trim: true },

    slug: { type: String, required: true, unique: true },

    subServices: [
      { type: Schema.Types.ObjectId, ref: "SubService" }
    ],

    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Service: Model<IService> =
  mongoose.model<IService>("Service", ServiceSchema);