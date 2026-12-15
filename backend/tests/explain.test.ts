import { buildExplanation, formatMoney } from '../src/core/explain';

describe('formatMoney', () => {
    test('копійки в гривні', () => {
        expect(formatMoney(18888)).toBe('188,88');
    });

    test('від\'ємна сума', () => {
        expect(formatMoney(-10000)).toBe('-100,00');
    });

    test('менше гривні', () => {
        expect(formatMoney(5)).toBe('0,05');
    });

    test('нуль', () => {
        expect(formatMoney(0)).toBe('0,00');
    });
});

describe('buildExplanation', () => {
    test('у межах ліміту', () => {
        const t = buildExplanation('WITHIN_LIMIT', 200000, 20000, 5000, 10);
        expect(t).toContain('До доходу 10 дн.');
        expect(t).toContain('2000,00');
        expect(t).toContain('50,00');
    });

    test('ліміт перевищено', () => {
        const t = buildExplanation('LIMIT_EXCEEDED', 200000, 20000, -10000, 10);
        expect(t).toContain('перевищено на 100,00 грн');
    });

    test('коштів немає взагалі', () => {
        const t = buildExplanation('INSUFFICIENT_FUNDS', 0, 0, 0, 10);
        expect(t).toContain('Вільних коштів немає');
    });

    test('коштів бракує', () => {
        const t = buildExplanation('INSUFFICIENT_FUNDS', -10000, 0, 0, 10);
        expect(t).toContain('бракує 100,00 грн');
    });
});