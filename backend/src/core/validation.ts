import { PlanInput, ValidationError } from './types';

export const MAX_AMOUNT_KOP = 100_000_000; // 1 000 000 грн
export const MAX_DAYS = 366;

export function validatePlanInput(input: PlanInput): void {
    const amounts: Array<[string, number]> = [
        ['залишок', input.balanceStartOfDay],
        ['платежі', input.payments],
        ['заощадження', input.savings],
        ['витрати за день', input.spentToday],
    ];

    for (const [name, value] of amounts) {
        if (!Number.isInteger(value) || value < 0 || value > MAX_AMOUNT_KOP) {
            throw new ValidationError(
                'INVALID_AMOUNT',
                `Некоректна сума: ${name}. Допустимо від 0 до 1 000 000 грн.`,
            );
        }
    }

    const d = input.daysLeft;
    if (!Number.isInteger(d) || d < 1 || d > MAX_DAYS) {
        throw new ValidationError(
            'INVALID_DAYS',
            'Дата наступного доходу має бути пізнішою за поточну, не більше ніж через 366 днів.',
        );
    }
}