import { daysBetween, isValidDate, todayStr } from '../src/utils/dates';

describe('todayStr', () => {
    test('форматує дату як РРРР-ММ-ДД', () => {
        expect(todayStr(new Date(2026, 11, 13))).toBe('2026-12-13');
    });

    test('додає нулі до місяця й дня', () => {
        expect(todayStr(new Date(2026, 0, 5))).toBe('2026-01-05');
    });
});

describe('daysBetween', () => {
    test('9 днів у межах місяця', () => {
        expect(daysBetween('2026-12-13', '2026-12-22')).toBe(9);
    });

    test('через межу року', () => {
        expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    });

    test('та сама дата: 0', () => {
        expect(daysBetween('2026-12-13', '2026-12-13')).toBe(0);
    });

    test('від\'ємне значення, якщо дата в минулому', () => {
        expect(daysBetween('2026-12-13', '2026-12-10')).toBe(-3);
    });
});

describe('isValidDate', () => {
    test('коректна дата', () => {
        expect(isValidDate('2026-12-13')).toBe(true);
    });

    test('29 лютого у високосному році', () => {
        expect(isValidDate('2028-02-29')).toBe(true);
    });

    test('29 лютого у невисокосному році', () => {
        expect(isValidDate('2027-02-29')).toBe(false);
    });

    test('неіснуюча дата', () => {
        expect(isValidDate('2026-02-30')).toBe(false);
    });

    test('неіснуючий місяць', () => {
        expect(isValidDate('2026-13-01')).toBe(false);
    });

    test('неправильний формат', () => {
        expect(isValidDate('13.12.2026')).toBe(false);
    });

    test('не рядок', () => {
        expect(isValidDate(20261213)).toBe(false);
    });
});