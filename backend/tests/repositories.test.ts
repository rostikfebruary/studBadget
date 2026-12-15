import 'dotenv/config';
import mongoose from 'mongoose';
import { PeriodModel } from '../src/models/period.model';
import { categoryRepository } from '../src/repositories/category.repository';
import { paymentRepository } from '../src/repositories/payment.repository';
import { periodRepository } from '../src/repositories/period.repository';
import { transactionRepository } from '../src/repositories/transaction.repository';

const TEST_URI = process.env.TEST_MONGO_URI;
if (!TEST_URI) {
    throw new Error('Не задано TEST_MONGO_URI у backend/.env');
}

beforeAll(async () => {
    await mongoose.connect(TEST_URI, { serverSelectionTimeoutMS: 10_000 });
    // Захист: тести стирають дані, тому працюють лише з базою, назва якої закінчується на _test
    if (!mongoose.connection.name.endsWith('_test')) {
        throw new Error(`Небезпечно: база "${mongoose.connection.name}" не тестова.`);
    }
}, 30_000);

afterEach(async () => {
    const cols = mongoose.connection.collections;
    for (const name of Object.keys(cols)) {
        await cols[name].deleteMany({});
    }
});

afterAll(async () => {
    await mongoose.disconnect();
});
const period = {
    openingBalanceKop: 300000,
    savingsKop: 20000,
    periodStart: '2026-12-01',
    nextIncomeDate: '2026-12-23',
};

describe('periodRepository', () => {
    test('get повертає null, якщо запису немає', async () => {
        expect(await periodRepository.get()).toBeNull();
    });

    test('save створює запис, а get його повертає', async () => {
        await periodRepository.save(period);
        const p = await periodRepository.get();
        expect(p).toMatchObject(period);
    });

    test('повторний save оновлює єдиний запис', async () => {
        await periodRepository.save(period);
        await periodRepository.save({ ...period, savingsKop: 5000 });
        expect(await PeriodModel.countDocuments()).toBe(1);
        expect((await periodRepository.get())?.savingsKop).toBe(5000);
    });
});

describe('categoryRepository', () => {
    test('count, insertMany і findAll', async () => {
        expect(await categoryRepository.count()).toBe(0);
        await categoryRepository.insertMany(['Їжа', 'Транспорт']);
        expect(await categoryRepository.count()).toBe(2);
        const all = await categoryRepository.findAll();
        expect(all.map((c) => c.name)).toEqual(['Їжа', 'Транспорт']);
    });

    test('findById знаходить категорію або повертає null', async () => {
        await categoryRepository.insertMany(['Їжа']);
        const [cat] = await categoryRepository.findAll();
        expect((await categoryRepository.findById(cat._id.toString()))?.name).toBe('Їжа');
        expect(await categoryRepository.findById('507f1f77bcf86cd799439011')).toBeNull();
    });
});

describe('transactionRepository', () => {
    const base = { categoryId: null, comment: null };

    test('create зберігає операцію з категорією', async () => {
        await categoryRepository.insertMany(['Їжа']);
        const [cat] = await categoryRepository.findAll();
        await transactionRepository.create({
            type: 'expense',
            amountKop: 15000,
            txDate: '2026-12-13',
            categoryId: cat._id.toString(),
            comment: 'Обід',
        });
        const all = await transactionRepository.findAll();
        expect(all).toHaveLength(1);
        expect(all[0].categoryId?.toString()).toBe(cat._id.toString());
    });

    test('findAll фільтрує за датою', async () => {
        await transactionRepository.create({ ...base, type: 'income', amountKop: 100, txDate: '2026-12-12' });
        await transactionRepository.create({ ...base, type: 'income', amountKop: 200, txDate: '2026-12-13' });
        const day = await transactionRepository.findAll('2026-12-13');
        expect(day).toHaveLength(1);
        expect(day[0].amountKop).toBe(200);
        expect(await transactionRepository.findAll()).toHaveLength(2);
    });

    test('sums рахує доходи, витрати та витрати за сьогодні в межах періоду', async () => {
        const add = (type: 'income' | 'expense', amountKop: number, txDate: string) =>
            transactionRepository.create({ ...base, type, amountKop, txDate });

        await add('income', 100000, '2026-12-10');
        await add('expense', 30000, '2026-12-10');
        await add('expense', 20000, '2026-12-13');
        await add('expense', 99999, '2026-11-30'); // до початку періоду
        await add('expense', 88888, '2026-12-14'); // після сьогодні

        const s = await transactionRepository.sums('2026-12-01', '2026-12-13');
        expect(s).toEqual({ income: 100000, expense: 50000, spentToday: 20000 });
    });

    test('sums без операцій дає нулі', async () => {
        expect(await transactionRepository.sums('2026-12-01', '2026-12-13')).toEqual({
            income: 0,
            expense: 0,
            spentToday: 0,
        });
    });
});

describe('paymentRepository', () => {
    test('findAll: спершу неоплачені за датою, потім оплачені', async () => {
        const a = await paymentRepository.create({ title: 'A', amountKop: 100, dueDate: '2026-12-20' });
        await paymentRepository.create({ title: 'B', amountKop: 200, dueDate: '2026-12-10' });
        const c = await paymentRepository.create({ title: 'C', amountKop: 300, dueDate: '2026-12-05' });
        await paymentRepository.markPaid(c._id.toString(), '2026-12-05');

        const all = await paymentRepository.findAll();
        expect(all.map((p) => p.title)).toEqual(['B', 'A', 'C']);
        expect(a.isPaid).toBe(false);
    });

    test('markPaid позначає платіж, а другий виклик повертає null', async () => {
        const p = await paymentRepository.create({ title: 'A', amountKop: 100, dueDate: '2026-12-20' });
        const id = p._id.toString();
        const first = await paymentRepository.markPaid(id, '2026-12-13');
        expect(first?.isPaid).toBe(true);
        expect(first?.paidDate).toBe('2026-12-13');
        expect(await paymentRepository.markPaid(id, '2026-12-14')).toBeNull();
    });

    test('sumPaid і sumUnpaidDueBefore', async () => {
        const a = await paymentRepository.create({ title: 'A', amountKop: 1000, dueDate: '2026-12-10' });
        await paymentRepository.create({ title: 'B', amountKop: 2000, dueDate: '2026-12-15' });
        await paymentRepository.create({ title: 'C', amountKop: 4000, dueDate: '2026-12-30' });
        await paymentRepository.markPaid(a._id.toString(), '2026-12-10');

        expect(await paymentRepository.sumPaid()).toBe(1000);
        expect(await paymentRepository.sumUnpaidDueBefore('2026-12-23')).toBe(2000);
    });

    test('суми без платежів дорівнюють нулю', async () => {
        expect(await paymentRepository.sumPaid()).toBe(0);
        expect(await paymentRepository.sumUnpaidDueBefore('2026-12-23')).toBe(0);
    });
});