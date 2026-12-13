import { PaymentModel } from '../models/payment.model';

export const paymentRepository = {
    create(data: { title: string; amountKop: number; dueDate: string }) {
        return PaymentModel.create(data);
    },

    findAll() {
        return PaymentModel.find().sort({ isPaid: 1, dueDate: 1, _id: 1 }).lean();
    },

    markPaid(id: string, paidDate: string) {
        return PaymentModel.findOneAndUpdate(
            { _id: id, isPaid: false },
            { $set: { isPaid: true, paidDate } },
            { new: true },
        ).lean();
    },

    async sumPaid(): Promise<number> {
        const r = await PaymentModel.aggregate<{ total: number }>([
            { $match: { isPaid: true } },
            { $group: { _id: null, total: { $sum: '$amountKop' } } },
        ]);
        return r[0]?.total ?? 0;
    },

    async sumUnpaidDueBefore(date: string): Promise<number> {
        const r = await PaymentModel.aggregate<{ total: number }>([
            { $match: { isPaid: false, dueDate: { $lt: date } } },
            { $group: { _id: null, total: { $sum: '$amountKop' } } },
        ]);
        return r[0]?.total ?? 0;
    },
};