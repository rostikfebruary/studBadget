import { IPeriod, PeriodModel } from '../models/period.model';

export type PeriodData = Omit<IPeriod, 'key'>;

export const periodRepository = {
    get() {
        return PeriodModel.findOne({ key: 'main' }).lean();
    },

    save(data: PeriodData) {
        return PeriodModel.findOneAndUpdate(
            { key: 'main' },
            {
                $set: data,
                $setOnInsert: { key: 'main' },
            },
            {
                returnDocument: 'after',
                upsert: true,
            },
        ).lean();
    },
};