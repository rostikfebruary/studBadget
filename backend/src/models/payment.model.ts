import { Schema, model } from 'mongoose';

export interface IPayment {
    title: string;
    amountKop: number;
    dueDate: string;
    isPaid: boolean;
    paidDate: string | null;
}

const paymentSchema = new Schema<IPayment>(
    {
        title: { type: String, required: true, maxlength: 100 },
        amountKop: { type: Number, required: true, min: 1 },
        dueDate: { type: String, required: true },
        isPaid: { type: Boolean, default: false },
        paidDate: { type: String, default: null },
    },
    { versionKey: false },
);

export const PaymentModel = model<IPayment>('MandatoryPayment', paymentSchema);