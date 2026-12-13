import { Schema, Types, model } from 'mongoose';

export interface ITransaction {
    type: 'income' | 'expense';
    amountKop: number;
    txDate: string;
    categoryId: Types.ObjectId | null;
    comment: string | null;
}

const transactionSchema = new Schema<ITransaction>(
    {
        type: { type: String, enum: ['income', 'expense'], required: true },
        amountKop: { type: Number, required: true, min: 1 },
        txDate: { type: String, required: true, index: true },
        categoryId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
        comment: { type: String, maxlength: 200, default: null },
    },
    { versionKey: false },
);

export const TransactionModel = model<ITransaction>('Transaction', transactionSchema);