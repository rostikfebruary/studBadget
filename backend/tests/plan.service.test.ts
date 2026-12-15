import { paymentRepository } from '../src/repositories/payment.repository';
import { periodRepository } from '../src/repositories/period.repository';
import { transactionRepository } from '../src/repositories/transaction.repository';
import { planService } from '../src/services/plan.service';

jest.mock('../src/repositories/payment.repository');
jest.mock('../src/repositories/period.repository');
jest.mock('../src/repositories/transaction.repository');

const periods = jest.mocked(periodRepository);
const transactions = jest.mocked(transactionRepository);
const payments = jest.mocked(paymentRepository);

const period = {
    key: 'main',
    openingBalanceKop: 300000,
    savingsKop: 20000,
    periodStart: '2026-12-13',
    nextIncomeDate: '2026-12-23',
};

beforeEach(() => {
    jest.resetAllMocks();
    periods.get.mockResolvedValue(period as never);
    transactions.sums.mockResolvedValue({ income: 0, expense: 15000, spentToday: 15000 });
    payments.sumPaid.mockResolvedValue(0);
    payments.sumUnpaidDueBefore.mockResolvedValue(80000);
});

describe('planService.getPlan', () => {
    test('звичайний день (таблиця 3 з ЛР2)', async () => {
        const r = await planService.getPlan('2026-12-13');
        expect(r.daysLeft).toBe(10);
        expect(r.balanceStartOfDay).toBe(300000);
        expect(r.payments).toBe(80000);
        expect(r.free).toBe(200000);
        expect(r.dailyLimit).toBe(20000);
        expect(r.available).toBe(5000);
        expect(r.status).toBe('WITHIN_LIMIT');
    });

    test('вчорашня витрата зменшує ліміт наступного дня', async () => {
        transactions.sums.mockResolvedValue({ income: 0, expense: 15000, spentToday: 0 });
        const r = await planService.getPlan('2026-12-14');
        expect(r.daysLeft).toBe(9);
        expect(r.balanceStartOfDay).toBe(285000);
        expect(r.free).toBe(185000);
        expect(r.dailyLimit).toBe(20555);
    });

    test('оплата платежу не змінює вільних коштів', async () => {
        payments.sumPaid.mockResolvedValue(80000);
        payments.sumUnpaidDueBefore.mockResolvedValue(0);
        const r = await planService.getPlan('2026-12-13');
        expect(r.balanceStartOfDay).toBe(220000);
        expect(r.free).toBe(200000);
    });

    test('перевитрата', async () => {
        transactions.sums.mockResolvedValue({ income: 0, expense: 30000, spentToday: 30000 });
        const r = await planService.getPlan('2026-12-13');
        expect(r.available).toBe(-10000);
        expect(r.status).toBe('LIMIT_EXCEEDED');
    });

    test('нестача коштів', async () => {
        payments.sumUnpaidDueBefore.mockResolvedValue(400000);
        const r = await planService.getPlan('2026-12-13');
        expect(r.status).toBe('INSUFFICIENT_FUNDS');
        expect(r.dailyLimit).toBe(0);
    });

    test('без параметрів періоду', async () => {
        periods.get.mockResolvedValue(null as never);
        await expect(planService.getPlan('2026-12-13')).rejects.toHaveProperty('code', 'NO_SETTINGS');
    });

    test('дата доходу вже настала', async () => {
        await expect(planService.getPlan('2026-12-23')).rejects.toHaveProperty('code', 'INVALID_DAYS');
    });
});