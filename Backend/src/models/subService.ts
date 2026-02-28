import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISubService extends Document {
    service: mongoose.Types.ObjectId;
    slug: string;

    hero: {
        title: string;
        subtitle: string;
        description: string;
        buttonText: string;
        phone: string;
    };

    whyThisMatters: {
        title: string;
        cards: { heading: string; text: string }[];
    };

    whoWeHelp: {
        title: string;
        cards: { icon?: string; title: string; description: string }[];
    };

    comparisonSection: {
        title: string;
        table: { visa: string; changesTo: string; notes: string }[];
    };

    whyChoose: {
        title: string;
        features: { icon?: string; heading: string; text: string }[];
    };

    faqs: { question: string; answer: string }[];

    ctaSection: {
        title: string;
        subtitle: string;
        buttonText: string;
        phone: string;
    };

    disclaimer: string;

    active: boolean;
}

const SubServiceSchema = new Schema<ISubService>(
    {
        service: {
            type: Schema.Types.ObjectId,
            ref: "Service",
            required: true,
        },

        slug: { type: String, required: true, unique: true },

        hero: {
            title: String,
            subtitle: String,
            description: String,
            buttonText: String,
            phone: String,
        },

        whyThisMatters: {
            title: String,
            cards: [{ heading: String, text: String }],
        },

        whoWeHelp: {
            title: String,
            cards: [{ icon: String, title: String, description: String }],
        },

        comparisonSection: {
            title: String,
            table: [{ visa: String, changesTo: String, notes: String }],
        },

        whyChoose: {
            title: String,
            features: [{ icon: String, heading: String, text: String }],
        },

        faqs: [{ question: String, answer: String }],

        ctaSection: {
            title: String,
            subtitle: String,
            buttonText: String,
            phone: String,
        },

        disclaimer: String,

        active: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export const SubService: Model<ISubService> =
    mongoose.model<ISubService>("SubService", SubServiceSchema);