import { BudgetStatus } from './types';

/** Копійки → рядок "1234,50". */
export function formatMoney(kop: number): string {
    const sign = kop < 0 ? '-' : '';
    const abs = Math.abs(kop);
    const hryvnias = Math.floor(abs / 100);
    const cents = String(abs % 100).padStart(2, '0');
    return `${sign}${hryvnias},${cents}`;
}

export function buildExplanation(
    status: BudgetStatus,
    free: number,
    dailyLimit: number,
    available: number,
    daysLeft: number,
): string {
    switch (status) {
        case 'INSUFFICIENT_FUNDS':
            if (free === 0) {
                return 'Вільних коштів немає: залишок покриває лише обов\'язкові платежі та заощадження.';
            }
            return `Коштів не вистачає на обов'язкові платежі й заощадження: бракує ${formatMoney(-free)} грн.`;
        case 'LIMIT_EXCEEDED':
            return `Ліміт на сьогодні ${formatMoney(dailyLimit)} грн перевищено на ${formatMoney(-available)} грн. Завтра ліміт буде нижчим.`;
        default:
            return `До доходу ${daysLeft} дн., вільних коштів ${formatMoney(free)} грн, ліміт на сьогодні ${formatMoney(dailyLimit)} грн, залишилось ${formatMoney(available)} грн.`;
    }
}