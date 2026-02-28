import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { Company } from './company';

export interface IManager extends Document {
    name: string;
    email: string;
    password: string;
    company: Types.ObjectId;
    leadsAssigned: string[];
    active: boolean;
    role: string;
    security_code: string;
    assignedServices: Types.ObjectId[];
}

const ManagerSchema: Schema<IManager> = new Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, unique: true, lowercase: true },
        password: { type: String, required: true, trim: true },
        active: { type: Boolean, default: true },
        company: {
            type: Schema.Types.ObjectId,
            ref: "Company",
            required: [true, "Company is required"],
            validate: {
                validator: async (value) => {
                    const company = await Company.findOne({ _id: value, active: true });
                    return !!company;
                },
                message: () => `Selected company is not valid or active`,
            },
        },//mongo db query to check if company is active or not
        leadsAssigned: { type: [String], default: [] },
        assignedServices: [{ type: Schema.Types.ObjectId, ref: "ServiceOption" }], // ✅ new field
        role: { type: String, default: 'MANAGER' },
        security_code: { type: String, default: null },
    },
    { timestamps: true }
);

export const Manager: Model<IManager> = mongoose.model<IManager>('Manager', ManagerSchema);
