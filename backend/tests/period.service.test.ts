import { periodRepository } from '../src/repositories/period.repository';
import { periodService } from '../src/services/period.service';

jest.mock('../src/repositories/period.repository');
const repo = jest.mocked(periodRepository);

const valid = {
    openingBalanceKop: 300000,
    savingsKop: 20000,
    periodStart: '2026-12-13',
    nextIncomeDate: '2026-12-23',
};

beforeEach(() => jest.resetAllMocks());

describe('periodService.set', () => {
    test('зберігає коректні параметри', async () => {
        repo.save.mockResolvedValue({ key: 'main', ...valid } as never);
        const r = await periodService.set(valid, '2026-12-13');
        expect(r).toEqual(valid);
        expect(repo.save).toHaveBeenCalledWith(valid);
    });

    test('початок періоду пізніший за сьогодні', async () => {
        await expect(
            periodService.set({ ...valid, periodStart: '2026-12-20' }, '2026-12-13'),
        ).rejects.toHaveProperty('code', 'INVALID_DATE');
        expect(repo.save).not.toHaveBeenCalled();
    });

    test('дата доходу не пізніша за поточну', async () => {
        await expect(
            periodService.set({ ...valid, nextIncomeDate: '2026-12-13' }, '2026-12-13'),
        ).rejects.toHaveProperty('code', 'INVALID_DATE');
        expect(repo.save).not.toHaveBeenCalled();
    });

    test('від\'ємний залишок', async () => {
        await expect(
            periodService.set({ ...valid, openingBalanceKop: -5 }, '2026-12-13'),
        ).rejects.toHaveProperty('code', 'INVALID_AMOUNT');
    });

    test('некоректна дата початку', async () => {
        await expect(
            periodService.set({ ...valid, periodStart: 'abc' }, '2026-12-13'),
        ).rejects.toHaveProperty('code', 'INVALID_DATE');
    });

    test('тіло запиту не є об\'єктом', async () => {
        await expect(periodService.set(null, '2026-12-13')).rejects.toHaveProperty(
            'code',
            'INVALID_AMOUNT',
        );
    });
});

describe('periodService.get', () => {
    test('повертає null, якщо параметрів немає', async () => {
        repo.get.mockResolvedValue(null as never);
        expect(await periodService.get()).toBeNull();
    });

    test('повертає параметри без службового поля', async () => {
        repo.get.mockResolvedValue({ key: 'main', ...valid } as never);
        expect(await periodService.get()).toEqual(valid);
    });
});

describe('periodService.require', () => {
    test('кидає помилку, якщо параметрів немає', async () => {
        repo.get.mockResolvedValue(null as never);
        await expect(periodService.require()).rejects.toHaveProperty('code', 'NO_SETTINGS');
    });

    test('повертає параметри, якщо вони є', async () => {
        repo.get.mockResolvedValue({ key: 'main', ...valid } as never);
        expect(await periodService.require()).toEqual(valid);
    });
});