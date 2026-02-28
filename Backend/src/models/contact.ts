import { Schema, model, Document } from "mongoose";

export interface IContact extends Document {
    fname: string;
    lname: string;
    email: string;
    phone: string;
    message: string;
    createdAt: Date;
}

const contactSchema = new Schema<IContact>({
    fname: { type: String, required: true, default: null },
    lname: { type: String, required: true, default: null },
    email: {
        type: String,
        required: true,
        default: null,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            "Please fill a valid email address",
        ],
    },
    phone: {
        type: String, required: true, default: null
    },
    message: { type: String, required: true, default: null },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export const Contact = model<IContact>("Contact", contactSchema);
