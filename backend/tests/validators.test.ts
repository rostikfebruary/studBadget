import { MAX_AMOUNT_KOP } from '../src/core/validation';
import { amount, asBody, date, objectId, text } from '../src/utils/validators';

describe('asBody', () => {
    test('повертає об\'єкт як є', () => {
        expect(asBody({ a: 1 })).toEqual({ a: 1 });
    });

    test('null і не-об\'єкти дають порожній об\'єкт', () => {
        expect(asBody(null)).toEqual({});
        expect(asBody('text')).toEqual({});
        expect(asBody(undefined)).toEqual({});
    });
});

describe('amount', () => {
    test('коректна сума', () => {
        expect(amount(15000, 'сума')).toBe(15000);
    });

    test('нуль дозволено за min = 0', () => {
        expect(amount(0, 'сума')).toBe(0);
    });

    test('нуль не дозволено за min = 1', () => {
        expect(() => amount(0, 'сума', 1)).toThrow();
    });

    test('від\'ємна сума', () => {
        expect(() => amount(-1, 'сума')).toThrow();
    });

    test('дробова сума', () => {
        expect(() => amount(1.5, 'сума')).toThrow();
    });

    test('рядок замість числа', () => {
        expect(() => amount('100', 'сума')).toThrow();
    });

    test('верхня межа дозволена, а наступне значення ні', () => {
        expect(amount(MAX_AMOUNT_KOP, 'сума')).toBe(MAX_AMOUNT_KOP);
        expect(() => amount(MAX_AMOUNT_KOP + 1, 'сума')).toThrow();
    });
});

describe('date', () => {
    test('коректна дата', () => {
        expect(date('2026-12-13', 'дата')).toBe('2026-12-13');
    });

    test('некоректна дата', () => {
        expect(() => date('2026-02-30', 'дата')).toThrow();
    });
});

describe('text', () => {
    test('обрізає пробіли', () => {
        expect(text('  Їжа  ', 'назва', 50, true)).toBe('Їжа');
    });

    test('обов\'язковий порожній текст', () => {
        expect(() => text('   ', 'назва', 50, true)).toThrow();
    });

    test('необов\'язковий порожній текст дає null', () => {
        expect(text('', 'коментар', 50, false)).toBeNull();
        expect(text(undefined, 'коментар', 50, false)).toBeNull();
    });

    test('задовгий текст', () => {
        expect(() => text('a'.repeat(51), 'назва', 50, true)).toThrow();
    });

    test('текст рівно максимальної довжини', () => {
        expect(text('a'.repeat(50), 'назва', 50, true)).toHaveLength(50);
    });
});

describe('objectId', () => {
    test('коректний ідентифікатор', () => {
        expect(objectId('507f1f77bcf86cd799439011', 'id')).toBe('507f1f77bcf86cd799439011');
    });

    test('некоректний ідентифікатор', () => {
        expect(() => objectId('abc', 'id')).toThrow();
        expect(() => objectId(123, 'id')).toThrow();
    });
});