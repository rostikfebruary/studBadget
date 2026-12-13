import { ValidationError } from '../core/types';
import { periodRepository } from '../repositories/period.repository';
import { todayStr } from '../utils/dates';
import { amount, asBody, date } from '../utils/validators';

function toDto(p: {
    openingBalanceKop: number;
    savingsKop: number;
    periodStart: string;
    nextIncomeDate: string;
}) {
    return {
        openingBalanceKop: p.openingBalanceKop,
        savingsKop: p.savingsKop,
        periodStart: p.periodStart,
        nextIncomeDate: p.nextIncomeDate,
    };
}

export const periodService = {
    async get() {
        const p = await periodRepository.get();
        return p ? toDto(p) : null;
    },

    /** Повертає параметри періоду або кидає помилку, якщо їх ще не задано. */
    async require() {
        const p = await periodRepository.get();
        if (!p) throw new ValidationError('NO_SETTINGS', 'Спочатку задайте параметри періоду.');
        return toDto(p);
    },

    async set(body: unknown, today: string = todayStr()) {
        const b = asBody(body);
        const openingBalanceKop = amount(b.openingBalanceKop, 'початковий залишок');
        const savingsKop = amount(b.savingsKop, 'заощадження');
        const periodStart = date(b.periodStart, 'початок періоду');
        const nextIncomeDate = date(b.nextIncomeDate, 'наступний дохід');

        if (periodStart > today) {
            throw new ValidationError('INVALID_DATE', 'Початок періоду не може бути пізнішим за сьогодні.');
        }
        if (nextIncomeDate <= today) {
            throw new ValidationError('INVALID_DATE', 'Дата наступного доходу має бути пізнішою за поточну.');
        }
        const saved = await periodRepository.save({ openingBalanceKop, savingsKop, periodStart, nextIncomeDate });
        return toDto(saved!);
    },
};