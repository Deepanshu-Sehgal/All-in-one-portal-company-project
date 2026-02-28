import mongoose, { Schema, Document, Types, Model } from "mongoose";

export interface ICategory extends Document {
  title: string;
  slug: string;
  active: boolean;
  categoryDesc: string;
  fullServiceHeading: string;
  fullServiceSubHeading: string;
  mainDescription: string;
  faqs: {
    question: string;
    answer: string;
  }[];
  pages: Types.ObjectId[];
}

const CategorySchema = new Schema<ICategory>(
  {
    title: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true },
    active: { type: Boolean, default: true },
    categoryDesc: { type: String, required: true },
    fullServiceHeading: { type: String },
    fullServiceSubHeading: { type: String },
    mainDescription: { type: String },
    
    faqs: [
      {
        question: { type: String },
        answer: { type: String },
      },
    ],
    pages: [{ type: Schema.Types.ObjectId, ref: "Service" }],
  },
  { timestamps: true }
);

export const Category: Model<ICategory> = mongoose.model<ICategory>("Category", CategorySchema);
