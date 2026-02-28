import { Schema, model, Document, Types } from "mongoose";

export interface IUserForm extends Document {
    name: string;
    email: string;
    contact: string;
    companyName: string;
    website: string;
    serviceRequired: Types.ObjectId;
    serviceProvided: string;
    message: string;
    consentToContact: boolean;
    show: boolean;
    role: string;
}

const userFormSchema = new Schema<IUserForm>(
    {
        name: { type: String, required: true },
        email: {
            type: String,
            required: true,
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                "Please fill a valid email address",
            ],
        },
        serviceProvided: { type: String, default: null },
        contact: { type: String, required: true },
        companyName: { type: String, default: null },
        website: { type: String, default: null },
        serviceRequired: {
            type: Schema.Types.ObjectId,
            ref: "ServiceOption",
        },
        message: { type: String, required: true },
        consentToContact: { type: Boolean, default: false },
        role: { type: String, default: "USER", required: true },
        show: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export const UserForm = model<IUserForm>("UserForm", userFormSchema);

