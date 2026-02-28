import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICompany extends Document {
    name: string;
    active: boolean;
}

const CompanySchema: Schema<ICompany> = new Schema(
    {
        name: { type: String, required: true, unique: true, trim: true },
        active: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export const Company: Model<ICompany> = mongoose.model<ICompany>('Company', CompanySchema);
 