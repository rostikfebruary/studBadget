import { paymentRepository } from '../src/repositories/payment.repository';
import { periodRepository } from '../src/repositories/period.repository';
import { transactionRepository } from '../src/repositories/transaction.repository';
import { paymentService } from '../src/services/payment.service';
import { periodService } from '../src/services/period.service';
import { planService } from '../src/services/plan.service';
import { todayStr } from '../src/utils/dates';

jest.mock('../src/repositories/payment.repository');
jest.mock('../src/repositories/period.repository');
jest.mock('../src/repositories/transaction.repository');

const periods = jest.mocked(periodRepository);
const payments = jest.mocked(paymentRepository);
const transactions = jest.mocked(transactionRepository);

function addDays(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return todayStr(d);
}

beforeEach(() => jest.resetAllMocks());

describe('поточна дата за замовчуванням', () => {
    test('todayStr() без аргументів повертає РРРР-ММ-ДД', () => {
        expect(todayStr()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    test('periodService.set без дати використовує сьогодні', async () => {
        const data = {
            openingBalanceKop: 300000,
            savingsKop: 20000,
            periodStart: todayStr(),
            nextIncomeDate: addDays(10),
        };
        periods.save.mockResolvedValue({ key: 'main', ...data } as never);
        await expect(periodService.set(data)).resolves.toEqual(data);
    });

    test('paymentService.pay без дати використовує сьогодні', async () => {
        payments.markPaid.mockResolvedValue({ _id: 'x' } as never);
        const r = await paymentService.pay('507f1f77bcf86cd799439011');
        expect(r.paidDate).toBe(todayStr());
    });

    test('planService.getPlan без дати використовує сьогодні', async () => {
        periods.get.mockResolvedValue({
            key: 'main',
            openingBalanceKop: 300000,
            savingsKop: 20000,
            periodStart: todayStr(),
            nextIncomeDate: addDays(10),
        } as never);
        transactions.sums.mockResolvedValue({ income: 0, expense: 0, spentToday: 0 });
        payments.sumPaid.mockResolvedValue(0);
        payments.sumUnpaidDueBefore.mockResolvedValue(80000);

        const r = await planService.getPlan();
        expect(r.date).toBe(todayStr());
        expect(r.daysLeft).toBe(10);
        expect(r.dailyLimit).toBe(20000);
    });
});