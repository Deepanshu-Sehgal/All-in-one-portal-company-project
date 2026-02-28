import { Schema, model, Document } from "mongoose";

export interface IServiceOption extends Document {
    name: string;
    isActive: boolean;
}

const serviceOptionSchema = new Schema<IServiceOption>(
    {
        name: {
            type: String,
            required: [true, "Service name is required"],
            unique: true,
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

export const ServiceOption = model<IServiceOption>("ServiceOption", serviceOptionSchema);
