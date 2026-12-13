import { Schema, model } from 'mongoose';

export interface ICategory {
    name: string;
}

const categorySchema = new Schema<ICategory>(
    { name: { type: String, required: true, unique: true, maxlength: 50 } },
    { versionKey: false },
);

export const CategoryModel = model<ICategory>('Category', categorySchema);