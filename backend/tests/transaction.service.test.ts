import { categoryRepository } from '../src/repositories/category.repository';
import { periodRepository } from '../src/repositories/period.repository';
import { transactionRepository } from '../src/repositories/transaction.repository';
import { transactionService } from '../src/services/transaction.service';

jest.mock('../src/repositories/category.repository');
jest.mock('../src/repositories/period.repository');
jest.mock('../src/repositories/transaction.repository');

const categories = jest.mocked(categoryRepository);
const periods = jest.mocked(periodRepository);
const transactions = jest.mocked(transactionRepository);

const CAT = '507f1f77bcf86cd799439011';

const period = {
    key: 'main',
    openingBalanceKop: 300000,
    savingsKop: 20000,
    periodStart: '2026-12-01',
    nextIncomeDate: '2026-12-23',
};

const expense = {
    type: 'expense',
    amountKop: 15000,
    txDate: '2026-12-13',
    categoryId: CAT,
    comment: 'Обід',
};

beforeEach(() => {
    jest.resetAllMocks();
    periods.get.mockResolvedValue(period as never);
    categories.findById.mockResolvedValue({ _id: CAT, name: 'Їжа' } as never);
    transactions.create.mockResolvedValue({ _id: { toString: () => 'tx1' } } as never);
});

describe('transactionService.add', () => {
    test('додає витрату з категорією', async () => {
        const r = await transactionService.add(expense);
        expect(r).toEqual({ id: 'tx1' });
        expect(transactions.create).toHaveBeenCalledWith(
            expect.objectContaining({ type: 'expense', amountKop: 15000, categoryId: CAT }),
        );
    });

    test('додає дохід без категорії', async () => {
        const r = await transactionService.add({
            type: 'income',
            amountKop: 100000,
            txDate: '2026-12-13',
        });
        expect(r).toEqual({ id: 'tx1' });
        expect(categories.findById).not.toHaveBeenCalled();
        expect(transactions.create).toHaveBeenCalledWith(
            expect.objectContaining({ type: 'income', categoryId: null, comment: null }),
        );
    });

    test('без заданих параметрів періоду', async () => {
        periods.get.mockResolvedValue(null as never);
        await expect(transactionService.add(expense)).rejects.toHaveProperty('code', 'NO_SETTINGS');
    });

    test('некоректний тип операції', async () => {
        await expect(transactionService.add({ ...expense, type: 'other' })).rejects.toHaveProperty(
            'code',
            'INVALID_TYPE',
        );
    });

    test('нульова сума', async () => {
        await expect(transactionService.add({ ...expense, amountKop: 0 })).rejects.toHaveProperty(
            'code',
            'INVALID_AMOUNT',
        );
    });

    test('дата раніше за початок періоду', async () => {
        await expect(
            transactionService.add({ ...expense, txDate: '2026-11-30' }),
        ).rejects.toHaveProperty('code', 'INVALID_DATE');
        expect(transactions.create).not.toHaveBeenCalled();
    });

    test('витрата без категорії', async () => {
        await expect(
            transactionService.add({ ...expense, categoryId: undefined }),
        ).rejects.toHaveProperty('code', 'INVALID_CATEGORY');
    });

    test('категорія з некоректним ідентифікатором', async () => {
        await expect(
            transactionService.add({ ...expense, categoryId: 'bad' }),
        ).rejects.toHaveProperty('code', 'INVALID_ID');
    });

    test('категорії не існує', async () => {
        categories.findById.mockResolvedValue(null as never);
        await expect(transactionService.add(expense)).rejects.toHaveProperty(
            'code',
            'INVALID_CATEGORY',
        );
        expect(transactions.create).not.toHaveBeenCalled();
    });
});

describe('transactionService.list', () => {
    beforeEach(() => {
        transactions.findAll.mockResolvedValue([
            {
                _id: { toString: () => 't1' },
                type: 'expense',
                amountKop: 15000,
                txDate: '2026-12-13',
                categoryId: { toString: () => CAT },
                comment: null,
            },
            {
                _id: { toString: () => 't2' },
                type: 'income',
                amountKop: 50000,
                txDate: '2026-12-13',
                categoryId: null,
                comment: 'Підробіток',
            },
        ] as never);
        categories.findAll.mockResolvedValue([
            { _id: { toString: () => CAT }, name: 'Їжа' },
        ] as never);
    });

    test('підставляє назви категорій', async () => {
        const r = await transactionService.list();
        expect(r).toHaveLength(2);
        expect(r[0]).toMatchObject({ id: 't1', category: 'Їжа', comment: null });
        expect(r[1]).toMatchObject({ id: 't2', category: null, comment: 'Підробіток' });
    });

    test('передає дату у репозиторій', async () => {
        await transactionService.list('2026-12-13');
        expect(transactions.findAll).toHaveBeenCalledWith('2026-12-13');
    });

    test('без дати передає undefined', async () => {
        await transactionService.list();
        expect(transactions.findAll).toHaveBeenCalledWith(undefined);
    });

    test('некоректна дата', async () => {
        await expect(transactionService.list('abc')).rejects.toHaveProperty('code', 'INVALID_DATE');
    });
});