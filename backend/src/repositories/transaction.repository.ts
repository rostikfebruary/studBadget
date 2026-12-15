import { Types } from 'mongoose';
import { TransactionModel } from '../models/transaction.model';

export interface NewTransaction {
    type: 'income' | 'expense';
    amountKop: number;
    txDate: string;
    categoryId: string | null;
    comment: string | null;
}

export interface TransactionSums {
    income: number;
    expense: number;
    spentToday: number;
}

export const transactionRepository = {
    create(data: NewTransaction) {
        return TransactionModel.create({
            ...data,
            categoryId: data.categoryId ? new Types.ObjectId(data.categoryId) : null,
        });
    },

    findAll(day?: string) {
        return TransactionModel.find(day ? { txDate: day } : {})
            .sort({ txDate: -1, _id: -1 })
            .limit(100)
            .lean();
    },

    /** Суми доходів, витрат і витрат за день today в межах [start, today]. */
    async sums(start: string, today: string): Promise<TransactionSums> {
        const rows = await TransactionModel.aggregate<TransactionSums>([
            { $match: { txDate: { $gte: start, $lte: today } } },
            {
                $group: {
                    _id: null,
                    income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amountKop', 0] } },
                    expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amountKop', 0] } },
                    spentToday: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$type', 'expense'] }, { $eq: ['$txDate', today] }] },
                                '$amountKop',
                                0,
                            ],
                        },
                    },
                },
            },
        ]);
        if (!rows[0]) return { income: 0, expense: 0, spentToday: 0 };
        const { income, expense, spentToday } = rows[0];
        return { income, expense, spentToday };
    },
};