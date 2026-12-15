import request from 'supertest';
import { createApp } from '../src/app';
import { paymentService } from '../src/services/payment.service';
import { periodService } from '../src/services/period.service';
import { transactionService } from '../src/services/transaction.service';
import {categoryService} from "../src/services/category.service";

jest.mock('../src/services/category.service');
jest.mock('../src/services/payment.service');
jest.mock('../src/services/period.service');
jest.mock('../src/services/transaction.service');

const categories = jest.mocked(categoryService);
const payments = jest.mocked(paymentService);
const periods = jest.mocked(periodService);
const transactions = jest.mocked(transactionService);

beforeEach(() => jest.resetAllMocks());

describe('REST API: маршрути', () => {
    test('GET /api/period', async () => {
        periods.get.mockResolvedValue({ savingsKop: 1 } as never);
        const res = await request(createApp()).get('/api/period');
        expect(res.status).toBe(200);
        expect(res.body.savingsKop).toBe(1);
    });

    test('PUT /api/period передає тіло запиту в сервіс', async () => {
        periods.set.mockResolvedValue({ ok: true } as never);
        const body = { openingBalanceKop: 100 };
        const res = await request(createApp()).put('/api/period').send(body);
        expect(res.status).toBe(200);
        expect(periods.set).toHaveBeenCalledWith(body);
    });

    test('GET /api/categories', async () => {
        categories.list.mockResolvedValue([{ id: 'c1', name: 'Їжа' }] as never);
        const res = await request(createApp()).get('/api/categories');
        expect(res.status).toBe(200);
        expect(res.body).toEqual([{ id: 'c1', name: 'Їжа' }]);
    });

    test('GET /api/transactions з датою', async () => {
        transactions.list.mockResolvedValue([] as never);
        const res = await request(createApp()).get('/api/transactions?date=2026-12-13');
        expect(res.status).toBe(200);
        expect(transactions.list).toHaveBeenCalledWith('2026-12-13');
    });

    test('GET /api/transactions без дати', async () => {
        transactions.list.mockResolvedValue([] as never);
        await request(createApp()).get('/api/transactions');
        expect(transactions.list).toHaveBeenCalledWith(undefined);
    });

    test('GET /api/payments', async () => {
        payments.list.mockResolvedValue([] as never);
        const res = await request(createApp()).get('/api/payments');
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    test('POST /api/payments повертає 201', async () => {
        payments.add.mockResolvedValue({ id: 'p1' } as never);
        const res = await request(createApp())
            .post('/api/payments')
            .send({ title: 'Інтернет', amountKop: 10000, dueDate: '2026-12-15' });
        expect(res.status).toBe(201);
        expect(res.body).toEqual({ id: 'p1' });
    });

    test('PATCH /api/payments/:id/pay передає id', async () => {
        payments.pay.mockResolvedValue({ id: 'p1', paidDate: '2026-12-13' } as never);
        const res = await request(createApp()).patch('/api/payments/p1/pay');
        expect(res.status).toBe(200);
        expect(payments.pay).toHaveBeenCalledWith('p1');
    });
});