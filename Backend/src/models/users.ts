import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IUsers extends Document {
  name: string;
  email: string;
  password: string;
  user_forms: Types.ObjectId[];
  role: 'USER' | 'AGENCY';
  companyName: string;
  website: string;
  security_code: string;
}

const UserSchema: Schema<IUsers> = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, unique: true, lowercase: true },
    password: { type: String, required: true, trim: true },
    user_forms: [{ type: Schema.Types.ObjectId, ref: 'UserForm', default: [] }],
    companyName: { type: String,default: null },
    website: { type: String, default: null },
    role: { type: String, enum: ['USER', 'AGENCY'], default: 'USER', required: true },
    security_code: { type: String, default: null },
  },
  { timestamps: true }
);

export const User: Model<IUsers> = mongoose.model<IUsers>('User', UserSchema);
