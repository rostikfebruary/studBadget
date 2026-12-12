import { calculatePlan } from '../src/core/calculate';
import { ValidationError } from '../src/core/types';

const base = {
    balanceStartOfDay: 300000,
    payments: 80000,
    savings: 20000,
    spentToday: 15000,
    daysLeft: 10,
};

describe('calculatePlan: приклади з таблиці 3 (ЛР2)', () => {
    test('звичайний день', () => {
        const r = calculatePlan(base);
        expect(r.free).toBe(200000);
        expect(r.dailyLimit).toBe(20000);
        expect(r.available).toBe(5000);
        expect(r.status).toBe('WITHIN_LIMIT');
    });

    test('перевитрата', () => {
        const r = calculatePlan({ ...base, spentToday: 30000 });
        expect(r.available).toBe(-10000);
        expect(r.status).toBe('LIMIT_EXCEEDED');
    });

    test('день після перевитрати', () => {
        const r = calculatePlan({ ...base, balanceStartOfDay: 270000, spentToday: 0, daysLeft: 9 });
        expect(r.dailyLimit).toBe(18888);
        expect(r.available).toBe(18888);
        expect(r.status).toBe('WITHIN_LIMIT');
    });

    test('нестача коштів', () => {
        const r = calculatePlan({ ...base, balanceStartOfDay: 90000, spentToday: 0 });
        expect(r.free).toBe(-10000);
        expect(r.dailyLimit).toBe(0);
        expect(r.status).toBe('INSUFFICIENT_FUNDS');
    });
});

describe('calculatePlan: межові випадки', () => {
    test('витрати точно дорівнюють ліміту: у межах', () => {
        const r = calculatePlan({ ...base, spentToday: 20000 });
        expect(r.available).toBe(0);
        expect(r.status).toBe('WITHIN_LIMIT');
    });

    test('вільні кошти точно нуль: нестача', () => {
        const r = calculatePlan({ ...base, balanceStartOfDay: 100000, spentToday: 0 });
        expect(r.free).toBe(0);
        expect(r.status).toBe('INSUFFICIENT_FUNDS');
    });
});

describe('calculatePlan: некоректні дані', () => {
    test('від\'ємна сума', () => {
        expect(() => calculatePlan({ ...base, payments: -1 })).toThrow(ValidationError);
    });

    test('сума не ціла', () => {
        expect(() => calculatePlan({ ...base, savings: 10.5 })).toThrow(ValidationError);
    });

    test('сума понад межу', () => {
        expect(() => calculatePlan({ ...base, balanceStartOfDay: 100_000_001 })).toThrow(ValidationError);
    });

    test('0 днів', () => {
        expect(() => calculatePlan({ ...base, daysLeft: 0 })).toThrow(ValidationError);
    });

    test('понад 366 днів', () => {
        expect(() => calculatePlan({ ...base, daysLeft: 367 })).toThrow(ValidationError);
    });
});