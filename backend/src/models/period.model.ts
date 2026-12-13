import { Schema, model } from 'mongoose';

export interface IPeriod {
    key: string;
    openingBalanceKop: number;
    savingsKop: number;
    periodStart: string;
    nextIncomeDate: string;
}

const periodSchema = new Schema<IPeriod>(
    {
        key: { type: String, required: true, unique: true },
        openingBalanceKop: { type: Number, required: true, min: 0 },
        savingsKop: { type: Number, required: true, min: 0, default: 0 },
        periodStart: { type: String, required: true },
        nextIncomeDate: { type: String, required: true },
    },
    { versionKey: false },
);

export const PeriodModel = model<IPeriod>('Period', periodSchema);